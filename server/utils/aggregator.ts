import Parser from 'rss-parser'
import { SOURCES, type Source } from './sources'
import { classify, isRelevant, normalizeUrl, score } from './classify'
import {
  upsertArticles,
  pruneOlderThan,
  startCrawlRun,
  finishCrawlRun,
  type NewArticle,
} from '../db/articles'
import { enrichImages } from './images'

const CONTACT = process.env.CRAWLER_CONTACT || 'news@ibdwire.com'
const SITE = process.env.SITE_URL || 'https://ibdwire.com'
const UA = `IBDWireBot/1.0 (+${SITE}; ${CONTACT})`

const parser = new Parser({
  timeout: 15000,
  headers: { 'User-Agent': UA, Accept: 'application/rss+xml, application/xml, text/xml' },
  customFields: {
    item: [
      ['source', 'sourceTag'],
      ['media:content', 'mediaContent'],
      ['media:thumbnail', 'mediaThumbnail'],
    ],
  },
})

// Pull an image straight out of the RSS item when the feed provides one
// (Media RSS or an enclosure) — free, no extra request.
function imageFromRssItem(item: any): string {
  const fromAttr = (v: any): string => {
    if (!v) return ''
    const node = Array.isArray(v) ? v[0] : v
    const url = node?.$?.url || node?.url || (typeof node === 'string' ? node : '')
    return typeof url === 'string' && /^https?:\/\//i.test(url) ? url : ''
  }
  return (
    fromAttr(item.mediaThumbnail) ||
    fromAttr(item.mediaContent) ||
    (item.enclosure?.type?.startsWith?.('image') ? fromAttr(item.enclosure) : '') ||
    ''
  )
}

function cleanText(input = ''): string {
  return input
    .replace(/<[^>]*>/g, ' ') // strip HTML
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim()
}

function truncate(s: string, n = 220): string {
  if (s.length <= n) return s
  return s.slice(0, n).replace(/\s+\S*$/, '') + '…'
}

// A signature that's stable across trivial punctuation/casing differences, so
// the same headline republished by several outlets collapses to one item.
function titleSignature(title: string): string {
  return title
    .toLowerCase()
    .replace(/[’'"]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .slice(0, 9) // first ~9 significant words
    .join(' ')
}

// Google News titles look like "Real headline - The Publisher". Split them out.
function splitPublisher(title: string): { title: string; publisher?: string } {
  const idx = title.lastIndexOf(' - ')
  if (idx > 20 && idx > title.length - 45) {
    return { title: title.slice(0, idx).trim(), publisher: title.slice(idx + 3).trim() }
  }
  return { title: title.trim() }
}

async function fetchRss(src: Source): Promise<NewArticle[]> {
  const feed = await parser.parseURL(src.url)
  const out: NewArticle[] = []

  for (const item of feed.items ?? []) {
    const link = item.link
    if (!link || !item.title) continue

    const { title, publisher } = splitPublisher(item.title)
    // Prefer the <source> tag (Google News), then split-out publisher, then feed name.
    const source = cleanText((item as any).sourceTag || publisher || src.name || feed.title || 'News')

    // Google News often sets the snippet to the headline (± the publisher name).
    // Drop such excerpts so we don't print the title twice.
    let excerpt = truncate(cleanText(item.contentSnippet || item.content || ''))
    const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '')
    if (excerpt && norm(excerpt).startsWith(norm(title).slice(0, 40))) excerpt = ''

    const published = item.isoDate || item.pubDate
    const publishedAt = published ? new Date(published).getTime() : Date.now()

    if (!isRelevant(title, excerpt)) continue

    out.push({
      guid: normalizeUrl(link),
      title: cleanText(title),
      url: link,
      source,
      excerpt,
      category: classify(title, excerpt),
      image_url: imageFromRssItem(item),
      published_at: publishedAt,
      score: score(title, excerpt, publishedAt, src.boost ?? 0),
    })
  }
  return out
}

// PubMed: newest indexed literature via public NIH E-utilities (JSON, no key needed).
async function fetchPubmed(src: Source): Promise<NewArticle[]> {
  const base = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils'
  const esearch = `${base}/esearch.fcgi?db=pubmed&retmode=json&retmax=25&sort=date&term=${encodeURIComponent(src.url)}`
  const search = (await $fetch<any>(esearch, { headers: { 'User-Agent': UA } })) as any
  const ids: string[] = search?.esearchresult?.idlist ?? []
  if (!ids.length) return []

  const esummary = `${base}/esummary.fcgi?db=pubmed&retmode=json&id=${ids.join(',')}`
  const summary = (await $fetch<any>(esummary, { headers: { 'User-Agent': UA } })) as any
  const result = summary?.result ?? {}

  const out: NewArticle[] = []
  for (const id of ids) {
    const r = result[id]
    if (!r?.title) continue
    const title = cleanText(r.title)
    const journal = cleanText(r.fulljournalname || r.source || '')
    const excerpt = truncate(journal ? `Published in ${journal}. ${cleanText(r.elocationid || '')}`.trim() : '')
    if (!isRelevant(title, excerpt)) continue

    const publishedAt = r.sortpubdate || r.pubdate ? new Date(r.sortpubdate || r.pubdate).getTime() : Date.now()
    const url = `https://pubmed.ncbi.nlm.nih.gov/${id}/`
    out.push({
      guid: url,
      title,
      url,
      source: 'PubMed',
      excerpt,
      category: 'research',
      published_at: publishedAt,
      score: score(title, excerpt, publishedAt, src.boost ?? 0),
    })
  }
  return out
}

export interface CrawlResult {
  added: number
  totalSeen: number
  perSource: { name: string; seen: number; error?: string }[]
  pruned: number
  imagesAdded: number
  ms: number
}

/**
 * Run one full aggregation pass over every source. Resilient: one bad feed
 * never aborts the run. Returns a summary and records it in crawl_runs.
 */
export async function runCrawl(): Promise<CrawlResult> {
  const startedAt = Date.now()
  const runId = await startCrawlRun(startedAt)

  const perSource: CrawlResult['perSource'] = []
  const all: NewArticle[] = []

  // Fetch sources with light concurrency and be polite between requests.
  const results = await Promise.allSettled(
    SOURCES.map(async (src) => {
      const items = src.type === 'pubmed' ? await fetchPubmed(src) : await fetchRss(src)
      return { src, items }
    }),
  )

  for (const res of results) {
    if (res.status === 'fulfilled') {
      const { src, items } = res.value
      perSource.push({ name: `${src.name} (${src.type})`, seen: items.length })
      all.push(...items)
    } else {
      perSource.push({ name: 'unknown', seen: 0, error: String(res.reason?.message || res.reason) })
    }
  }

  // Cross-source dedupe by normalized url (keep the highest score).
  const byGuid = new Map<string, NewArticle>()
  for (const a of all) {
    const existing = byGuid.get(a.guid)
    if (!existing || (a.score ?? 0) > (existing.score ?? 0)) byGuid.set(a.guid, a)
  }

  // Collapse near-identical headlines republished across outlets (e.g. the same
  // "Abivax shares jump 36%…" wire story from five sites). Keep the highest score;
  // prefer the copy that has an image when scores tie.
  const byTitle = new Map<string, NewArticle>()
  for (const a of byGuid.values()) {
    const key = titleSignature(a.title)
    const existing = byTitle.get(key)
    if (!existing) {
      byTitle.set(key, a)
      continue
    }
    const better =
      (a.score ?? 0) !== (existing.score ?? 0)
        ? (a.score ?? 0) > (existing.score ?? 0)
        : !!a.image_url && !existing.image_url
    if (better) byTitle.set(key, a)
  }
  const deduped = [...byTitle.values()]

  const added = await upsertArticles(deduped)
  const pruned = await pruneOlderThan(45)
  // Backfill thumbnails for a bounded number of imageless articles (og:image).
  const imagesAdded = await enrichImages(18)
  const ms = Date.now() - startedAt

  await finishCrawlRun(runId, {
    added,
    totalSeen: deduped.length,
    note: JSON.stringify(perSource),
  })

  return { added, totalSeen: deduped.length, perSource, pruned, imagesAdded, ms }
}
