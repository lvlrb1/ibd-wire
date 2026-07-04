import { CATEGORIES } from '../../shared/categories'

/** Terms that must appear for an item to be on-topic. Keeps noise out of the feed. */
const RELEVANCE_TERMS = [
  'crohn',
  'ulcerative colitis',
  'colitis',
  'inflammatory bowel',
  ' ibd',
  'ibd ',
  'gut inflammation',
]

export function isRelevant(title: string, excerpt = ''): boolean {
  const hay = ` ${(title + ' ' + excerpt).toLowerCase()} `
  return RELEVANCE_TERMS.some((t) => hay.includes(t))
}

/** Pick the best-matching category by counting keyword hits. Falls back to "general". */
export function classify(title: string, excerpt = ''): string {
  const hay = (title + ' ' + excerpt).toLowerCase()
  let best = 'general'
  let bestHits = 0
  for (const cat of CATEGORIES) {
    if (cat.slug === 'general') continue
    let hits = 0
    for (const kw of cat.keywords) {
      if (hay.includes(kw)) hits++
    }
    if (hits > bestHits) {
      bestHits = hits
      best = cat.slug
    }
  }
  return best
}

/**
 * Score an item for ranking on the front page. Higher = more prominent.
 * Combines source trust (boost), recency, and "impact" keywords.
 */
export function score(title: string, excerpt: string, publishedAt: number, boost = 0): number {
  const hay = (title + ' ' + excerpt).toLowerCase()
  let s = boost * 10

  // Recency: up to +40 for something from the last few hours, decaying over 3 days.
  const ageHours = (Date.now() - publishedAt) / (1000 * 60 * 60)
  s += Math.max(0, 40 - ageHours * 0.55)

  // High-impact signals get a lift toward the splash area.
  const impact = ['fda', 'approval', 'approved', 'breakthrough', 'first', 'cure', 'phase 3', 'recall', 'warning']
  for (const w of impact) if (hay.includes(w)) s += 6

  return Math.round(s)
}

/** Normalize a URL to a stable dedupe key: strip tracking params + trailing slash. */
export function normalizeUrl(raw: string): string {
  try {
    const u = new URL(raw)
    const drop = [...u.searchParams.keys()].filter(
      (k) => k.startsWith('utm_') || ['fbclid', 'gclid', 'oc', 'ref', 'ref_src'].includes(k),
    )
    for (const k of drop) u.searchParams.delete(k)
    u.hash = ''
    let s = u.toString()
    if (s.endsWith('/')) s = s.slice(0, -1)
    return s
  } catch {
    return raw
  }
}
