import { loadResearch } from '../../../utils/research'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  const { findings } = await loadResearch()
  const finding = findings.find((f) => f.slug === slug)
  if (!finding) throw createError({ statusCode: 404, statusMessage: 'Finding not found' })
  return { finding }
})
