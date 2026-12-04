import { loadResearch } from '../../../utils/research'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  const { findings, projects } = await loadResearch()
  const project = projects.find((p) => p.slug === slug)
  if (!project) throw createError({ statusCode: 404, statusMessage: 'Project not found' })
  const relatedFindings = findings
    .filter((f) => project.relatedFindings.includes(f.slug))
    .map(({ slug, title, date, evidence }) => ({ slug, title, date, evidence }))
  return { project, relatedFindings }
})
