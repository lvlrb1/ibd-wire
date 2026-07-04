export interface Article {
  id: number
  guid: string
  title: string
  url: string
  source: string
  excerpt: string
  category: string
  image_url: string
  published_at: number
  fetched_at: number
  score: number
}

export interface NewArticle {
  guid: string
  title: string
  url: string
  source: string
  excerpt?: string
  category?: string
  image_url?: string
  published_at: number
  score?: number
}

export interface CrawlRun {
  started_at: number
  ended_at: number | null
  added: number
  total_seen: number
  ok: number
}

// The shared async data-access contract. Both the SQLite (local dev) and
// Postgres (production) drivers implement this identically.
export interface DbDriver {
  upsertArticles(items: NewArticle[]): Promise<number>
  getLatest(limit?: number, offset?: number): Promise<Article[]>
  getByCategory(category: string, limit?: number, offset?: number): Promise<Article[]>
  getFeatured(limit?: number): Promise<Article[]>
  getLatestWithImage(limit?: number): Promise<Article[]>
  getArticlesNeedingImage(limit?: number): Promise<Article[]>
  searchByTerms(terms: string[], limit?: number): Promise<Article[]>
  setImage(id: number, url: string): Promise<void>
  countByCategory(): Promise<Record<string, number>>
  totalCount(): Promise<number>
  newestTimestamp(): Promise<number>
  pruneOlderThan(days?: number): Promise<number>
  startCrawlRun(startedAt: number): Promise<number>
  finishCrawlRun(id: number, data: { added: number; totalSeen: number; note: string }): Promise<void>
  getLastCrawl(): Promise<CrawlRun | null>
}
