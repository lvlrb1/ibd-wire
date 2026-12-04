import type { Finding, UpdateStatus } from '~~/shared/research'

export interface ProjectSummary {
  slug: string
  order: number
  title: string
  tagline: string
  effort: string
  skills: string[]
}

export interface ResearchIndex {
  status: UpdateStatus
  findings: Finding[]
  projects: ProjectSummary[]
}

/** The research tracker's index (all findings + project summaries), shared across pages. */
export function useResearch() {
  return useFetch<ResearchIndex>('/api/research', { key: 'research-index' })
}
