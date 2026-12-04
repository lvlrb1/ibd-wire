import { CATEGORIES } from '../../shared/categories'
import { TOPICS } from '../../shared/topics'
import { newestTimestamp } from '../db/articles'

export default defineEventHandler(async (event) => {
  const base = useRuntimeConfig().public.siteUrl.replace(/\/$/, '')
  const lastmod = new Date((await newestTimestamp()) || Date.now()).toISOString()

  const staticPages = ['', '/about', '/advertise', '/privacy', '/terms', '/disclaimer', '/contact']
  const urls: { loc: string; changefreq: string; priority: string; lastmod: string }[] = []

  for (const p of staticPages) {
    urls.push({
      loc: `${base}${p}`,
      changefreq: p === '' ? 'hourly' : 'monthly',
      priority: p === '' ? '1.0' : '0.4',
      lastmod,
    })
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
