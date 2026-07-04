import { topicBySlug } from '../../../shared/topics'
import { searchByTerms } from '../../db/articles'

// GET /api/topic/:slug — headlines matching a topic/entity's terms.
export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug') || ''
  const topic = topicBySlug(slug)
  if (!topic) throw createError({ statusCode: 404, statusMessage: 'Topic not found' })

  const items = await searchByTerms(topic.terms, 60)
  return { slug: topic.slug, label: topic.label, count: items.length, items }
})
