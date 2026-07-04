import { getByCategory, getLatest } from '../db/articles'
import { CATEGORY_SLUGS } from '../../shared/categories'

// GET /api/articles?category=research&limit=40&offset=0
export default defineEventHandler(async (event) => {
  const q = getQuery(event)
  const limit = Math.min(Number(q.limit) || 60, 100)
  const offset = Math.max(Number(q.offset) || 0, 0)
  const category = typeof q.category === 'string' ? q.category : ''

  const items =
    category && CATEGORY_SLUGS.includes(category)
      ? await getByCategory(category, limit, offset)
      : await getLatest(limit, offset)

  return { count: items.length, items }
})
