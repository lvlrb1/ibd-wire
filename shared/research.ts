// AI-research headlines shown on the wire. Each one is a small JSON file under
// /content/findings (written by the scheduled update task and checked by
// scripts/validate-content.mjs): our own headline plus a link to the original
// study or announcement. We never store or show text from the source itself.
import vocab from '../content/vocab.json'

export const EVIDENCE = vocab.evidence as Record<string, string>

export interface Finding {
  slug: string
  /** Our own plain-language headline. */
  title: string
  /** Date the work was published or announced (YYYY-MM-DD). */
  date: string
  /** Date this entry was added to the site (YYYY-MM-DD). */
  added: string
  evidence: string
  /** Journal or institution that published it. */
  source: string
  /** Link to the paper, preprint or announcement itself. */
  url: string
  /** Home page of that journal or institution, for the site list. */
  site: string
}

export interface UpdateStatus {
  /** ISO timestamp of the last time the update task looked for new research. */
  lastChecked: string
  note: string
}

export const evidenceLabel = (slug: string) => EVIDENCE[slug] ?? slug
