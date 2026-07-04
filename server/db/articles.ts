import type { DbDriver } from './types'
import { sqliteDriver } from './sqlite'

export type { Article, NewArticle, CrawlRun } from './types'

// Pick the driver by environment, most specific first. Drivers are imported
// lazily so an unused client (Supabase / pg / sqlite) is never loaded.
//   1. Supabase Data API  — SUPABASE_URL + SUPABASE_SECRET_KEY (production default)
//   2. raw Postgres       — DATABASE_URL (alternative host: Neon, direct Postgres…)
//   3. SQLite             — neither set (zero-config local dev)
export const driverName: 'supabase' | 'postgres' | 'sqlite' =
  process.env.SUPABASE_URL && process.env.SUPABASE_SECRET_KEY
    ? 'supabase'
    : process.env.DATABASE_URL
      ? 'postgres'
      : 'sqlite'

// True when using a remote/managed database (skip local-only behaviors like the
// startup auto-seed, which can't complete in a serverless request).
export const usingRemoteDb = driverName !== 'sqlite'

let _driver: DbDriver | null = null
async function driver(): Promise<DbDriver> {
  if (_driver) return _driver
  if (driverName === 'supabase') {
    _driver = (await import('./supabase')).supabaseDriver
  } else if (driverName === 'postgres') {
    _driver = (await import('./postgres')).postgresDriver
  } else {
    _driver = sqliteDriver
  }
  return _driver
}

// Thin async pass-throughs so callers keep importing from '../db/articles'.
export const upsertArticles = async (...a: Parameters<DbDriver['upsertArticles']>) =>
  (await driver()).upsertArticles(...a)
export const getLatest = async (...a: Parameters<DbDriver['getLatest']>) => (await driver()).getLatest(...a)
export const getByCategory = async (...a: Parameters<DbDriver['getByCategory']>) =>
  (await driver()).getByCategory(...a)
export const getFeatured = async (...a: Parameters<DbDriver['getFeatured']>) => (await driver()).getFeatured(...a)
export const getLatestWithImage = async (...a: Parameters<DbDriver['getLatestWithImage']>) =>
  (await driver()).getLatestWithImage(...a)
export const getArticlesNeedingImage = async (...a: Parameters<DbDriver['getArticlesNeedingImage']>) =>
  (await driver()).getArticlesNeedingImage(...a)
export const searchByTerms = async (...a: Parameters<DbDriver['searchByTerms']>) =>
  (await driver()).searchByTerms(...a)
export const setImage = async (...a: Parameters<DbDriver['setImage']>) => (await driver()).setImage(...a)
export const countByCategory = async () => (await driver()).countByCategory()
export const totalCount = async () => (await driver()).totalCount()
export const newestTimestamp = async () => (await driver()).newestTimestamp()
export const pruneOlderThan = async (...a: Parameters<DbDriver['pruneOlderThan']>) =>
  (await driver()).pruneOlderThan(...a)
export const startCrawlRun = async (...a: Parameters<DbDriver['startCrawlRun']>) =>
  (await driver()).startCrawlRun(...a)
export const finishCrawlRun = async (...a: Parameters<DbDriver['finishCrawlRun']>) =>
  (await driver()).finishCrawlRun(...a)
export const getLastCrawl = async () => (await driver()).getLastCrawl()

/** True when an article has a real, displayable image (not empty / not the 'none' sentinel). */
export function hasImage(url: string | null | undefined): boolean {
  return !!url && /^https?:\/\//i.test(url)
}
