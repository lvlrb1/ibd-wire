import { loadResearch } from '../utils/research'

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

// RSS feed of research findings, newest first. Items link to our summary page,
// which in turn links to every original source.
export default defineEventHandler(async (event) => {
  const cfg = useRuntimeConfig().public
  const base = cfg.siteUrl.replace(/\/$/, '')
  const { findings } = await loadResearch()

  const body = [...findings]
    .sort((a, b) => b.added.localeCompare(a.added) || b.date.localeCompare(a.date))
    .slice(0, 50)
    .map(
      (f) => `    <item>
      <title>${esc(f.title)}</title>
      <link>${base}/findings/${f.slug}</link>
      <guid isPermaLink="true">${base}/findings/${f.slug}</guid>
      <category>${esc(f.area)}</category>
      <description>${esc(f.summary)}</description>
      <pubDate>${new Date(`${f.added}T12:00:00Z`).toUTCString()}</pubDate>
    </item>`,
    )
    .join('\n')

  setHeader(event, 'Content-Type', 'application/rss+xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(cfg.siteName)} — AI research findings in Crohn’s &amp; colitis</title>
    <link>${base}</link>
    <description>${esc(cfg.siteTagline)}</description>
    <language>en-us</language>
${body}
  </channel>
</rss>`
})
