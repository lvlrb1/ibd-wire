// Types + vocabulary for the AI-research tracker. The content itself lives as
// one JSON file per entry under /content (written by the scheduled update task,
// checked by scripts/validate-content.mjs). The vocabulary is a JSON file so the
// validator, the site, and the update task all read the same allowed values.
import vocab from '../content/vocab.json'

export type AreaSlug = keyof typeof vocab.areas
export type EvidenceSlug = keyof typeof vocab.evidence

export const AREAS = vocab.areas as Record<string, string>
export const EVIDENCE = vocab.evidence as Record<string, string>

export interface SourceLink {
  label: string
  url: string
  type: string
}

export interface Finding {
  slug: string
  title: string
  /** Date the work was published or announced (YYYY-MM-DD). */
  date: string
  /** Date this entry was added to the site (YYYY-MM-DD). */
  added: string
  updated?: string
  area: AreaSlug
  evidence: EvidenceSlug
  institutions: string[]
  summary: string
  aiRole: string
  whyItMatters: string
  caveats: string
  sources: SourceLink[]
  featured?: boolean
}

export interface ProjectResource {
  label: string
  url: string
  note: string
}

export interface Project {
  slug: string
  order: number
  title: string
  tagline: string
  problem: string
  steps: string[]
  resources: ProjectResource[]
  skills: string[]
  effort: string
  caution?: string
  relatedFindings: string[]
  updated: string
}

export interface UpdateStatus {
  /** ISO timestamp of the last time the update task looked for new research. */
  lastChecked: string
  note: string
}

export const areaLabel = (slug: string) => AREAS[slug] ?? slug
export const evidenceLabel = (slug: string) => EVIDENCE[slug] ?? slug
