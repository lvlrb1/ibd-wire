import { CATEGORIES } from '../../shared/categories'
import { TOPICS } from '../../shared/topics'
import { newestTimestamp } from '../db/articles'
import { loadResearch } from '../utils/research'

export default defineEventHandler(async (event) => {
  const base = useRuntimeConfig().public.siteUrl.replace(/\/$/, '')
  // The news database is optional now — the research pages must not depend on it.
  const newsTs = await newestTimestamp().catch(() => 0)
  const lastmod = new Date(newsTs || Date.now()).toISOString()
  const { findings, projects, status } = await loadResearch()
  const researchMod = new Date(status.lastChecked || Date.now()).toISOString()
  const day = (ymd: string) => new Date(`${ymd}T12:00:00Z`).toISOString()

  const staticPages = ['/about', '/advertise', '/privacy', '/terms', '/contact']
  const urls: { loc: string; changefreq: string; priority: string; lastmod: string }[] = [
    { loc: base, changefreq: 'daily', priority: '1.0', lastmod: researchMod },
    { loc: `${base}/findings`, changefreq: 'daily', priority: '0.9', lastmod: researchMod },
    { loc: `${base}/projects`, changefreq: 'weekly', priority: '0.8', lastmod: researchMod },
    { loc: `${base}/news`, changefreq: 'hourly', priority: '0.8', lastmod },
  ]
  for (const f of findings) {
    urls.push({ loc: `${base}/findings/${f.slug}`, changefreq: 'monthly', priority: '0.8', lastmod: day(f.updated ?? f.added) })
  }
  for (const p of projects) {
    urls.push({ loc: `${base}/projects/${p.slug}`, changefreq: 'monthly', priority: '0.7', lastmod: day(p.updated) })
  }

  for (const p of staticPages) {
    urls.push({ loc: `${base}${p}`, changefreq: 'monthly', priority: '0.4', lastmod })
  }
  for (const c of CATEGORIES) {
    urls.push({ loc: `${base}/category/${c.slug}`, changefreq: 'hourly', priority: '0.8', lastmod })
  }
  for (const t of TOPICS) {
    urls.push({ loc: `${base}/topic/${t.slug}`, changefreq: 'daily', priority: '0.7', lastmod })
  }

  const body = urls
    .map(
      (u) =>
        `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
    )
    .join('\n')

  setHeader(event, 'Content-Type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>`
})
