import type { Article } from '../db/types'
import type { Finding } from '../../shared/research'

export interface SiteLink {
  name: string
  url: string
}

// Home pages of the feeds we read directly. Publishers that reach us through
// Google News are added from the articles themselves (see buildSiteList).
const FEED_SITES: SiteLink[] = [
  { name: 'EurekAlert!', url: 'https://www.eurekalert.org/' },
  { name: 'Google News', url: 'https://news.google.com/' },
  { name: 'Medical Xpress', url: 'https://medicalxpress.com/' },
  { name: 'News-Medical', url: 'https://www.news-medical.net/' },
  { name: 'PubMed', url: 'https://pubmed.ncbi.nlm.nih.gov/' },
  { name: 'ScienceDaily', url: 'https://www.sciencedaily.com/' },
]

const key = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, '')
const DOMAIN = /^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i

/**
 * Every site whose work appears on the wire, A–Z, Drudge-style: the feeds we
 * read, the journals behind the AI-research headlines, and each publisher of a
 * current story. We don't store a publisher's home page, so a publisher that
 * came through Google News links to its most recent story here instead (which
 * lands on that publisher's own site).
 */
export function buildSiteList(articles: Article[], findings: Finding[]): SiteLink[] {
  const sites = new Map<string, SiteLink>()
  const add = (name: string, url: string) => {
    const k = key(name)
    if (k && !sites.has(k) && /^https?:\/\//i.test(url)) sites.set(k, { name: name.trim(), url })
  }

  for (const s of FEED_SITES) add(s.name, s.url)
  for (const f of findings) add(f.source, f.site)

  // Articles arrive newest first, so the first one seen per publisher is its latest.
  for (const a of articles) {
    if (!a.source) continue
    if (DOMAIN.test(a.source)) {
      add(a.source.replace(/^www\./i, ''), `https://${a.source.toLowerCase()}/`)
      continue
    }
    let url = a.url
    try {
      const u = new URL(a.url)
      if (u.hostname !== 'news.google.com') url = `${u.origin}/`
    } catch {
      continue
    }
    add(a.source, url)
  }

  return [...sites.values()].sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }))
}
