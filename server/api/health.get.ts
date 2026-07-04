import { countByCategory, driverName, getLastCrawl, newestTimestamp, totalCount } from '../db/articles'

// GET /api/health — quick status for uptime checks and debugging the crawler.
export default defineEventHandler(async () => {
  const [articles, byCategory, newest, lastCrawl] = await Promise.all([
    totalCount(),
    countByCategory(),
    newestTimestamp(),
    getLastCrawl(),
  ])

  return {
    status: 'ok',
    driver: driverName,
    articles,
    newestArticle: newest || null,
    byCategory,
    lastCrawl,
    time: Date.now(),
  }
})
