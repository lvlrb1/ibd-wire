import postgres from 'postgres'
import type { Article, CrawlRun, DbDriver, NewArticle } from './types'

// Production driver. Point DATABASE_URL at a Postgres database (Supabase, Neon,
// etc.). For serverless, use the connection pooler URL (Supabase: the
// "Transaction pooler" on port 6543); we disable prepared statements to suit it.
//
// Timestamps are stored as `double precision` (epoch ms) so the driver returns
// them as JS numbers, matching the SQLite driver's behavior exactly.

let _sql: ReturnType<typeof postgres> | null = null

function sql() {
  if (_sql) return _sql
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not set')
  _sql = postgres(url, {
    ssl: 'require',
    prepare: false, // required for Supabase transaction-mode pooler
    max: 5,
    idle_timeout: 20,
  })
  return _sql
}

let _ready: Promise<void> | null = null
function ensureSchema(): Promise<void> {
  if (_ready) return _ready
  const s = sql()
  _ready = (async () => {
    await s`
      CREATE TABLE IF NOT EXISTS articles (
        id           SERIAL PRIMARY KEY,
        guid         TEXT NOT NULL UNIQUE,
        title        TEXT NOT NULL,
        url          TEXT NOT NULL,
        source       TEXT NOT NULL,
        excerpt      TEXT DEFAULT '',
        category     TEXT NOT NULL DEFAULT 'general',
        image_url    TEXT DEFAULT '',
        published_at DOUBLE PRECISION NOT NULL,
        fetched_at   DOUBLE PRECISION NOT NULL,
        score        INTEGER NOT NULL DEFAULT 0
      )`
    await s`CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(published_at DESC)`
    await s`CREATE INDEX IF NOT EXISTS idx_articles_category ON articles(category, published_at DESC)`
    await s`
      CREATE TABLE IF NOT EXISTS crawl_runs (
        id         SERIAL PRIMARY KEY,
        started_at DOUBLE PRECISION NOT NULL,
        ended_at   DOUBLE PRECISION,
        added      INTEGER NOT NULL DEFAULT 0,
        total_seen INTEGER NOT NULL DEFAULT 0,
        ok         INTEGER NOT NULL DEFAULT 1,
        note       TEXT DEFAULT ''
      )`
  })()
  return _ready
}

export const postgresDriver: DbDriver = {
  async upsertArticles(items: NewArticle[]): Promise<number> {
    if (!items.length) return 0
    await ensureSchema()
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
    const s = sql()
    const inserted = await s`
      INSERT INTO articles ${s(rows, 'guid', 'title', 'url', 'source', 'excerpt', 'category', 'image_url', 'published_at', 'fetched_at', 'score')}
      ON CONFLICT (guid) DO NOTHING
      RETURNING guid`
    return inserted.length
  },

  async getLatest(limit = 60, offset = 0): Promise<Article[]> {
    await ensureSchema()
    return sql()`SELECT * FROM articles ORDER BY published_at DESC LIMIT ${limit} OFFSET ${offset}` as unknown as Article[]
  },

  async getByCategory(category: string, limit = 40, offset = 0): Promise<Article[]> {
    await ensureSchema()
    return sql()`SELECT * FROM articles WHERE category = ${category} ORDER BY published_at DESC LIMIT ${limit} OFFSET ${offset}` as unknown as Article[]
  },

  async getFeatured(limit = 5): Promise<Article[]> {
    await ensureSchema()
    const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 7
    return sql()`SELECT * FROM articles WHERE published_at > ${cutoff} ORDER BY score DESC, published_at DESC LIMIT ${limit}` as unknown as Article[]
  },

  async getLatestWithImage(limit = 6): Promise<Article[]> {
    await ensureSchema()
    const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 10
    return sql()`SELECT * FROM articles WHERE image_url LIKE 'http%' AND published_at > ${cutoff} ORDER BY score DESC, published_at DESC LIMIT ${limit}` as unknown as Article[]
  },

  async getArticlesNeedingImage(limit = 15): Promise<Article[]> {
    await ensureSchema()
    const cutoff = Date.now() - 1000 * 60 * 60 * 24 * 14
    return sql()`SELECT * FROM articles WHERE (image_url IS NULL OR image_url = '') AND published_at > ${cutoff} ORDER BY score DESC, published_at DESC LIMIT ${limit}` as unknown as Article[]
  },

  async searchByTerms(terms: string[], limit = 50): Promise<Article[]> {
    if (!terms.length) return []
    await ensureSchema()
    const patterns = terms.map((t) => `%${t}%`)
    return sql()`SELECT * FROM articles WHERE title ILIKE ANY(${patterns}) OR excerpt ILIKE ANY(${patterns}) ORDER BY published_at DESC LIMIT ${limit}` as unknown as Article[]
  },

  async setImage(id: number, url: string): Promise<void> {
    await ensureSchema()
    await sql()`UPDATE articles SET image_url = ${url} WHERE id = ${id}`
  },

  async countByCategory(): Promise<Record<string, number>> {
    await ensureSchema()
    const rows = (await sql()`SELECT category, COUNT(*)::int AS n FROM articles GROUP BY category`) as unknown as {
      category: string
      n: number
    }[]
    return Object.fromEntries(rows.map((r) => [r.category, r.n]))
  },

  async totalCount(): Promise<number> {
    await ensureSchema()
    const rows = (await sql()`SELECT COUNT(*)::int AS n FROM articles`) as unknown as { n: number }[]
    return rows[0]?.n ?? 0
  },

  async newestTimestamp(): Promise<number> {
    await ensureSchema()
    const rows = (await sql()`SELECT MAX(published_at) AS t FROM articles`) as unknown as { t: number | null }[]
    return rows[0]?.t ?? 0
  },

  async pruneOlderThan(days = 45): Promise<number> {
    await ensureSchema()
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
    const res = await sql()`DELETE FROM articles WHERE published_at < ${cutoff}`
    return res.count
  },

  async startCrawlRun(startedAt: number): Promise<number> {
    await ensureSchema()
    const rows = (await sql()`INSERT INTO crawl_runs (started_at) VALUES (${startedAt}) RETURNING id`) as unknown as {
      id: number
    }[]
    return rows[0]!.id
  },

  async finishCrawlRun(id: number, data): Promise<void> {
    await ensureSchema()
    await sql()`UPDATE crawl_runs SET ended_at = ${Date.now()}, added = ${data.added}, total_seen = ${data.totalSeen}, ok = 1, note = ${data.note.slice(0, 2000)} WHERE id = ${id}`
  },

  async getLastCrawl(): Promise<CrawlRun | null> {
    await ensureSchema()
    const rows = (await sql()`SELECT started_at, ended_at, added, total_seen, ok FROM crawl_runs ORDER BY id DESC LIMIT 1`) as unknown as CrawlRun[]
    return rows[0] ?? null
  },
}
