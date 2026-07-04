import * as cheerio from 'cheerio'
import { getArticlesNeedingImage, setImage } from '../db/articles'

const CONTACT = process.env.CRAWLER_CONTACT || 'news@ibdwire.com'
const SITE = process.env.SITE_URL || 'https://ibdwire.com'
const UA = `IBDWireBot/1.0 (+${SITE}; ${CONTACT})`

// Domains whose links are redirects or logo-only pages — not worth fetching for
// a per-article image.
const SKIP_HOSTS = ['google.com', 'news.google.com', 'ncbi.nlm.nih.gov', 'pubmed.ncbi.nlm.nih.gov']

export function isImageable(url: string): boolean {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    return !SKIP_HOSTS.some((h) => host === h || host.endsWith('.' + h) || host.includes(h))
  } catch {
    return false
  }
}

function absolutize(src: string, base: string): string {
  try {
    return new URL(src, base).toString()
  } catch {
    return ''
  }
}

/**
 * Fetch a page and pull its social-share image (og:image / twitter:image).
 * These meta tags exist precisely to be used in link previews, so displaying a
 * thumbnail that links back to the source is standard, low-risk practice.
 * Returns '' on any failure — callers must treat images as optional.
 */
export async function fetchOgImage(url: string): Promise<string> {
  try {
    const html = await $fetch<string>(url, {
      responseType: 'text',
      headers: { 'User-Agent': UA, Accept: 'text/html' },
      signal: AbortSignal.timeout(8000),
      retry: 0,
    })
    const $ = cheerio.load(html)
    const candidate =
      $('meta[property="og:image:secure_url"]').attr('content') ||
      $('meta[property="og:image"]').attr('content') ||
      $('meta[name="twitter:image"]').attr('content') ||
      $('meta[name="twitter:image:src"]').attr('content') ||
      ''
    if (!candidate) return ''
    const abs = absolutize(candidate.trim(), url)
    // Only accept real http(s) images; skip data URIs and tracking pixels.
    if (!/^https?:\/\//i.test(abs)) return ''
    return abs
  } catch {
    return ''
  }
}

// Small concurrency-limited runner (no extra dependency).
async function pool<T, R>(items: T[], size: number, worker: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = []
  let i = 0
  const runners = Array.from({ length: Math.min(size, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++
      results[idx] = await worker(items[idx]!)
    }
  })
  await Promise.all(runners)
  return results
}

/**
 * Backfill images for stored articles that don't have one yet, newest/highest
 * scoring first. Bounded per run so a crawl stays fast and polite.
 * Returns how many images were added.
 */
export async function enrichImages(max = 15): Promise<number> {
  // Over-fetch, since most items are Google News redirects we skip; take up to
  // `max` genuinely fetchable (direct-link) articles.
  const candidates = (await getArticlesNeedingImage(max * 6))
    .filter((a) => isImageable(a.url))
    .slice(0, max)
  if (!candidates.length) return 0

  let added = 0
  await pool(candidates, 4, async (a) => {
    const img = await fetchOgImage(a.url)
    if (img) {
      await setImage(a.id, img)
      added++
    } else {
      // Mark as attempted so we don't retry it forever on every crawl.
      await setImage(a.id, 'none')
    }
  })
  return added
}
