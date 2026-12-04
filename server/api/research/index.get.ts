import { loadResearch } from '../../utils/research'

// Everything the home and findings index pages need in one payload.
export default defineEventHandler(async () => {
  const { findings, status } = await loadResearch()
  return { status, findings }
})
