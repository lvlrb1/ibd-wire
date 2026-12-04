import { loadResearch } from '../../utils/research'

// Everything the home, findings and projects index pages need in one payload.
export default defineEventHandler(async () => {
  const { findings, projects, status } = await loadResearch()
  return {
    status,
    findings,
    projects: projects.map(({ slug, order, title, tagline, effort, skills }) => ({
      slug,
      order,
      title,
      tagline,
      effort,
      skills,
    })),
  }
})
