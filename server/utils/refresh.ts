import type { H3Event } from 'h3'
import { runCrawl } from './aggregator'

/**
 * Shared handler for the crawl trigger, used by both POST /api/refresh (manual)
 * and GET /api/refresh (platform cron — Vercel Cron sends GET).
 *
 * Auth: an `Authorization: Bearer <token>` header must match either REFRESH_TOKEN
 * (your manual secret) or CRON_SECRET (which Vercel Cron injects automatically
 * when that env var is set).
 */
export async function runProtectedRefresh(event: H3Event) {
  const config = useRuntimeConfig()
  const auth = getHeader(event, 'authorization') || ''
  const token = auth.replace(/^Bearer\s+/i, '').trim()

  const valid = new Set([config.refreshToken, process.env.CRON_SECRET].filter(Boolean) as string[])
  if (!token || !valid.has(token)) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  const result = await runCrawl()
  return { ok: true, ...result }
}
