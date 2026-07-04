import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Article, CrawlRun, DbDriver, NewArticle } from './types'

// Production driver using the Supabase Data API (PostgREST over HTTPS). Ideal for
// serverless: stateless, no connection pooling to manage. Uses the SERVICE (secret)
// key server-side only, which bypasses RLS — never expose it to the client.
//
// Requires the schema in server/db/schema.sql (run once in the Supabase SQL editor).

let _client: SupabaseClient | null = null
function client(): SupabaseClient {
  if (_client) return _client
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SECRET_KEY
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set')
  _client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })
  return _client
}

function orThrow<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(`Supabase: ${res.error.message}`)
  return res.data as T
}

export const supabaseDriver: DbDriver = {
  async upsertArticles(items: NewArticle[]): Promise<number> {
    if (!items.length) return 0
    const now = Date.now()
    const rows = items.map((r) => ({
      guid: r.guid,
      title: r.title,
      url: r.url,
      source: r.source,
      excerpt: r.excerpt ?? '',
      category: r.category ?? 'general',
      image_url: r.image_url ?? '',
      published_at: r.published_at,
      fetched_at: now,
      score: r.score ?? 0,
    }))
    // ignoreDuplicates → INSERT ... ON CONFLICT (guid) DO NOTHING; select returns only new rows.
    const data = orThrow(
      await client().from('articles').upsert(rows, { onConflict: 'guid', ignoreDuplicates: true }).select('guid'),
    )
    return data.length
  },

  async getLatest(limit = 60, offset = 0): Promise<Article[]> {
    return orThrow(
      await client()
        .from('articles')
        .select('*')
        .order('published_at', { ascending: false })
        .range(offset, offset + limit - 1),
    ) as Article[]
  },

  async getByCategory(category: string, limit = 40, offset = 0): Promise<Article[]> {
    return orThrow(
      await client()
        .from('articles')
        .select('*')
        .eq('category', category)
        .order('published_at', { ascending: false })
        .range(offset, offset + limit - 1),
    ) as Article[]
  },

  async getFeatured(limit = 5): Promise<Article[]> {
    const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 7
    return orThrow(
      await client()
        .from('articles')
        .select('*')
        .gt('published_at', cutoff)
        .order('score', { ascending: false })
        .order('published_at', { ascending: false })
        .limit(limit),
    ) as Article[]
  },

  async getLatestWithImage(limit = 6): Promise<Article[]> {
    const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 10
    return orThrow(
      await client()
        .from('articles')
        .select('*')
        .like('image_url', 'http%')
        .gt('published_at', cutoff)
        .order('score', { ascending: false })
        .order('published_at', { ascending: false })
        .limit(limit),
    ) as Article[]
  },

  async getArticlesNeedingImage(limit = 15): Promise<Article[]> {
    const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 14
    return orThrow(
      await client()
        .from('articles')
        .select('*')
        .or('image_url.is.null,image_url.eq.')
        .gt('published_at', cutoff)
        .order('score', { ascending: false })
        .order('published_at', { ascending: false })
        .limit(limit),
    ) as Article[]
  },

  async searchByTerms(terms: string[], limit = 50): Promise<Article[]> {
    if (!terms.length) return []
    // PostgREST `or` filter: ilike uses * as the wildcard.
    const orStr = terms.flatMap((t) => [`title.ilike.*${t}*`, `excerpt.ilike.*${t}*`]).join(',')
    return orThrow(
      await client()
        .from('articles')
        .select('*')
        .or(orStr)
        .order('published_at', { ascending: false })
        .limit(limit),
    ) as Article[]
  },

  async setImage(id: number, url: string): Promise<void> {
    const { error } = await client().from('articles').update({ image_url: url }).eq('id', id)
    if (error) throw new Error(`Supabase: ${error.message}`)
  },

  async countByCategory(): Promise<Record<string, number>> {
    // PostgREST has no GROUP BY; the table is small (pruned to 45 days), so tally client-side.
    const rows = orThrow(await client().from('articles').select('category')) as { category: string }[]
    const out: Record<string, number> = {}
    for (const r of rows) out[r.category] = (out[r.category] ?? 0) + 1
    return out
  },

  async totalCount(): Promise<number> {
    const { count, error } = await client().from('articles').select('*', { count: 'exact', head: true })
    if (error) throw new Error(`Supabase: ${error.message}`)
    return count ?? 0
  },

  async newestTimestamp(): Promise<number> {
    const data = orThrow(
      await client().from('articles').select('published_at').order('published_at', { ascending: false }).limit(1),
    ) as { published_at: number }[]
    return data[0]?.published_at ?? 0
  },

  async pruneOlderThan(days = 45): Promise<number> {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
    const data = orThrow(
      await client().from('articles').delete().lt('published_at', cutoff).select('id'),
    ) as { id: number }[]
    return data.length
  },

  async startCrawlRun(startedAt: number): Promise<number> {
    const data = orThrow(
      await client().from('crawl_runs').insert({ started_at: startedAt }).select('id').single(),
    ) as { id: number }
    return data.id
  },

  async finishCrawlRun(id: number, d): Promise<void> {
    const { error } = await client()
      .from('crawl_runs')
      .update({ ended_at: Date.now(), added: d.added, total_seen: d.totalSeen, ok: 1, note: d.note.slice(0, 2000) })
      .eq('id', id)
    if (error) throw new Error(`Supabase: ${error.message}`)
  },

  async getLastCrawl(): Promise<CrawlRun | null> {
    const data = orThrow(
      await client()
        .from('crawl_runs')
        .select('started_at, ended_at, added, total_seen, ok')
        .order('id', { ascending: false })
        .limit(1),
    ) as CrawlRun[]
    return data[0] ?? null
  },
}
