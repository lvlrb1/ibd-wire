import { mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import Database from 'better-sqlite3'
import type { Article, CrawlRun, DbDriver, NewArticle } from './types'

// Local-development driver. Zero-config: writes to ./data/news.sqlite.
// Production uses the Postgres driver instead (see postgres.ts).

let _db: Database.Database | null = null

function resolveDbPath(): string {
  const explicit = process.env.DB_PATH
  if (explicit) return explicit
  const local = join(process.cwd(), 'data', 'news.sqlite')
  try {
    mkdirSync(dirname(local), { recursive: true })
    return local
  } catch {
    return join('/tmp', 'news.sqlite')
  }
}

function db(): Database.Database {
  if (_db) return _db
  const path = resolveDbPath()
  if (!existsSync(dirname(path))) mkdirSync(dirname(path), { recursive: true })

  const d = new Database(path)
  d.pragma('journal_mode = WAL')
  d.pragma('busy_timeout = 5000')
  d.exec(`
    CREATE TABLE IF NOT EXISTS articles (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      guid         TEXT NOT NULL UNIQUE,
      title        TEXT NOT NULL,
      url          TEXT NOT NULL,
      source       TEXT NOT NULL,
      excerpt      TEXT DEFAULT '',
      category     TEXT NOT NULL DEFAULT 'general',
      image_url    TEXT DEFAULT '',
      published_at INTEGER NOT NULL,
      fetched_at   INTEGER NOT NULL,
      score        INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS idx_articles_published ON articles(published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_category  ON articles(category, published_at DESC);
    CREATE TABLE IF NOT EXISTS crawl_runs (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      started_at INTEGER NOT NULL,
      ended_at   INTEGER,
      added      INTEGER NOT NULL DEFAULT 0,
      total_seen INTEGER NOT NULL DEFAULT 0,
      ok         INTEGER NOT NULL DEFAULT 1,
      note       TEXT DEFAULT ''
    );
  `)
  _db = d
  return d
}

export const sqliteDriver: DbDriver = {
  async upsertArticles(items: NewArticle[]): Promise<number> {
    const now = Date.now()
    const stmt = db().prepare(`
      INSERT INTO articles (guid, title, url, source, excerpt, category, image_url, published_at, fetched_at, score)
      VALUES (@guid, @title, @url, @source, @excerpt, @category, @image_url, @published_at, @fetched_at, @score)
      ON CONFLICT(guid) DO NOTHING
    `)
    const insertMany = db().transaction((rows: NewArticle[]) => {
      let added = 0
      for (const r of rows) {
        const res = stmt.run({
          guid: r.guid,
          title: r.title,
          url: r.url,
          source: r.source,
          excerpt: r.excerpt ?? '',
          category: r.category ?? 'general',
          image_url: r.image_url ?? '',
          published_at: r.published_at,
          fetched_at: now,
          score: r.score ?? 0,
        })
        if (res.changes > 0) added++
      }
      return added
    })
    return insertMany(items)
  },

  async getLatest(limit = 60, offset = 0): Promise<Article[]> {
    return db()
      .prepare('SELECT * FROM articles ORDER BY published_at DESC LIMIT ? OFFSET ?')
      .all(limit, offset) as Article[]
  },

  async getByCategory(category: string, limit = 40, offset = 0): Promise<Article[]> {
    return db()
      .prepare('SELECT * FROM articles WHERE category = ? ORDER BY published_at DESC LIMIT ? OFFSET ?')
      .all(category, limit, offset) as Article[]
  },

  async getFeatured(limit = 5): Promise<Article[]> {
    return db()
      .prepare('SELECT * FROM articles WHERE published_at > ? ORDER BY score DESC, published_at DESC LIMIT ?')
      .all(Date.now() - 1000 * 60 * 60 * 24 * 7, limit) as Article[]
  },

  async getLatestWithImage(limit = 6): Promise<Article[]> {
    return db()
      .prepare(
        `SELECT * FROM articles WHERE image_url LIKE 'http%' AND published_at > ?
         ORDER BY score DESC, published_at DESC LIMIT ?`,
      )
      .all(Date.now() - 1000 * 60 * 60 * 24 * 10, limit) as Article[]
  },

  async getArticlesNeedingImage(limit = 15): Promise<Article[]> {
    return db()
      .prepare(
        `SELECT * FROM articles WHERE (image_url IS NULL OR image_url = '') AND published_at > ?
         ORDER BY score DESC, published_at DESC LIMIT ?`,
      )
      .all(Date.now() - 1000 * 60 * 60 * 24 * 14, limit) as Article[]
  },

  async searchByTerms(terms: string[], limit = 50): Promise<Article[]> {
    if (!terms.length) return []
    const cond = terms.map(() => '(lower(title) LIKE ? OR lower(excerpt) LIKE ?)').join(' OR ')
    const params = terms.flatMap((t) => {
      const p = `%${t.toLowerCase()}%`
      return [p, p]
    })
    return db()
      .prepare(`SELECT * FROM articles WHERE ${cond} ORDER BY published_at DESC LIMIT ?`)
      .all(...params, limit) as Article[]
  },

  async setImage(id: number, url: string): Promise<void> {
    db().prepare('UPDATE articles SET image_url = ? WHERE id = ?').run(url, id)
  },

  async countByCategory(): Promise<Record<string, number>> {
    const rows = db().prepare('SELECT category, COUNT(*) as n FROM articles GROUP BY category').all() as {
      category: string
      n: number
    }[]
    return Object.fromEntries(rows.map((r) => [r.category, r.n]))
  },

  async totalCount(): Promise<number> {
    return (db().prepare('SELECT COUNT(*) as n FROM articles').get() as { n: number }).n
  },

  async newestTimestamp(): Promise<number> {
    const row = db().prepare('SELECT MAX(published_at) as t FROM articles').get() as { t: number | null }
    return row.t ?? 0
  },

  async pruneOlderThan(days = 45): Promise<number> {
    const cutoff = Date.now() - days * 24 * 60 * 60 * 1000
    return db().prepare('DELETE FROM articles WHERE published_at < ?').run(cutoff).changes
  },

  async startCrawlRun(startedAt: number): Promise<number> {
    return Number(db().prepare('INSERT INTO crawl_runs (started_at) VALUES (?)').run(startedAt).lastInsertRowid)
  },

  async finishCrawlRun(id: number, data): Promise<void> {
    db()
      .prepare('UPDATE crawl_runs SET ended_at = ?, added = ?, total_seen = ?, ok = 1, note = ? WHERE id = ?')
      .run(Date.now(), data.added, data.totalSeen, data.note.slice(0, 2000), id)
  },

  async getLastCrawl(): Promise<CrawlRun | null> {
    return (db()
      .prepare('SELECT started_at, ended_at, added, total_seen, ok FROM crawl_runs ORDER BY id DESC LIMIT 1')
      .get() as CrawlRun) ?? null
  },
}
