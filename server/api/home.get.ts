import { getFeatured, getLatest, getLatestWithImage, hasImage, type Article } from '../db/articles'
import { loadResearch } from '../utils/research'
import { buildSiteList } from '../utils/sites'

// Composite payload for the front page. We blend two pools:
//  - the recency-ranked "top stories" pool (often fresh Google News, no image), and
//  - recent stories that actually have an image.
// The prominent splash + featured slots prefer an illustrated story so the page
// looks rich, while the columns below stay strictly latest-first.
export default defineEventHandler(async () => {
  const [topPool, imagedPool] = await Promise.all([getFeatured(14), getLatestWithImage(6)])

  // Splash: best illustrated recent story if we have one; else the top story.
  const splash: Article | null = imagedPool[0] ?? topPool[0] ?? (await getLatest(1))[0] ?? null

  // Featured cells: prefer other illustrated stories, then fill from the top pool.
  const seen = new Set<string>([splash?.guid].filter(Boolean) as string[])
  const featured: Article[] = []
  for (const a of [...imagedPool, ...topPool]) {
    if (featured.length >= 3) break
    if (seen.has(a.guid)) continue
    seen.add(a.guid)
    featured.push(a)
  }

  const shown = new Set<string>([splash?.guid, ...featured.map((a) => a.guid)].filter(Boolean) as string[])
  // One wider read feeds both the columns and the site list at the foot of the page.
  const recent = await getLatest(600)
  const latest = recent.slice(0, 90).filter((a) => !shown.has(a.guid))

  // AI-research headlines (files under /content, newest first) sit in their own
  // labelled row; each links straight to the study or announcement.
  const { findings } = await loadResearch()
  const ai = findings.slice(0, 12)
  const sites = buildSiteList(recent, findings)

  return { splash, featured, latest, ai, sites }
})
