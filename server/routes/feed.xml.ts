import { getLatest } from '../db/articles'

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// Our own RSS feed of aggregated headlines. Each item links out to the source.
export default defineEventHandler(async (event) => {
  const cfg = useRuntimeConfig().public
  const base = cfg.siteUrl.replace(/\/$/, '')
  const items = await getLatest(50)

  const body = items
    .map(
      (a) => `    <item>
      <title>${esc(a.title)}</title>
      <link>${esc(a.url)}</link>
      <guid isPermaLink="false">${esc(a.guid)}</guid>
      <source>${esc(a.source)}</source>
      <category>${esc(a.category)}</category>
      <description>${esc(a.excerpt)}</description>
      <pubDate>${new Date(a.published_at).toUTCString()}</pubDate>
    </item>`,
    )
    .join('\n')

  setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(cfg.siteName)} — Crohn’s &amp; Colitis News</title>
    <link>${base}</link>
    <description>${esc(cfg.siteTagline)} News headlines only; not medical advice.</description>
    <language>en-us</language>
${body}
  </channel>
</rss>`
})
