import { loadResearch } from '../../../utils/research'

export default defineEventHandler(async (event) => {
  const slug = getRouterParam(event, 'slug')
  const { findings, projects } = await loadResearch()
  const finding = findings.find((f) => f.slug === slug)
  if (!finding) throw createError({ statusCode: 404, statusMessage: 'Finding not found' })
  const relatedProjects = projects
    .filter((p) => p.relatedFindings.includes(finding.slug))
    .map(({ slug, title, tagline }) => ({ slug, title, tagline }))
  return { finding, relatedProjects }
})
