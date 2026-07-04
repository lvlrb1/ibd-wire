import { totalCount, usingRemoteDb } from '../db/articles'
import { runCrawl } from '../utils/aggregator'

// On server startup (local dev / always-on servers), if the database is empty,
// kick off one crawl in the background so a fresh install shows content.
// Skipped on serverless (Postgres) — there, background work can't outlive the
// request, so trigger the first crawl via the cron / a manual POST /api/refresh.
export default defineNitroPlugin(() => {
  if (usingRemoteDb) return
  // Fire-and-forget so startup isn't blocked by the DB check / crawl.
  ;(async () => {
    try {
      if ((await totalCount()) === 0) {
        console.log('[seed] Empty database — running initial crawl…')
        const r = await runCrawl()
        console.log(`[seed] Initial crawl added ${r.added} articles.`)
      }
    } catch (e) {
      console.error('[seed] startup check failed:', e)
    }
  })()
})
