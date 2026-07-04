import { runCrawl } from '../utils/aggregator'

// Nitro task. Runs on the schedule in nuxt.config (twice daily) and on demand:
//   npm run crawl      (local)
//   POST /api/refresh  (production cron)
export default defineTask({
  meta: {
    name: 'crawl',
    description: 'Aggregate the latest Crohn’s & ulcerative colitis news from RSS/APIs.',
  },
  async run() {
    const result = await runCrawl()
    console.log(
      `[crawl] +${result.added} new / ${result.totalSeen} seen, +${result.imagesAdded} images, pruned ${result.pruned}, ${result.ms}ms`,
    )
    return { result }
  },
})
