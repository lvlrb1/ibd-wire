import type { Finding, UpdateStatus } from '~~/shared/research'

export interface ResearchIndex {
  status: UpdateStatus
  findings: Finding[]
}

/** The research tracker's index (every finding + update status), shared across pages. */
export function useResearch() {
  return useFetch<ResearchIndex>('/api/research', { key: 'research-index' })
}
