#!/usr/bin/env node
// Lists recent papers and preprints where AI / machine learning was applied to
// Crohn's disease, ulcerative colitis or IBD, as CANDIDATES for the tracker.
// Used by the scheduled update task (.claude/skills/update-research/SKILL.md).
//
//   node scripts/find-candidates.mjs            window = since content/status.json lastChecked, minus 2 days
//   node scripts/find-candidates.mjs --days=14  explicit look-back window
//
// Sources: PubMed (NIH E-utilities) and Europe PMC preprints — both free public
// APIs. Anything whose DOI / PMID / URL already appears in a published finding is
// left out. Output is JSON on stdout. This only finds candidates: most of them
// should NOT be published. The playbook says which ones qualify.

import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'content')
const arg = (name) => (process.argv.find((a) => a.startsWith(`--${name}=`)) || '').split('=')[1]

// ---- Look-back window --------------------------------------------------------
let days = Number(arg('days'))
if (!days) {
  try {
    const { lastChecked } = JSON.parse(readFileSync(join(root, 'status.json'), 'utf8'))
    days = Math.ceil((Date.now() - Date.parse(lastChecked)) / 86400000) + 2
  } catch {
    days = 4
  }
}
days = Math.min(Math.max(days, 2), 60)
const from = new Date(Date.now() - days * 86400000)
const ymd = (d, sep) => d.toISOString().slice(0, 10).replaceAll('-', sep)

// ---- What we have already published -------------------------------------------
const known = readdirSync(join(root, 'findings'))
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => JSON.parse(readFileSync(join(root, 'findings', f), 'utf8')).sources.map((s) => s.url.toLowerCase()))
const alreadyHave = (c) =>
  known.some(
    (u) =>
      (c.doi && u.includes(c.doi.toLowerCase())) ||
      (c.pmid && (u.includes(`pubmed.ncbi.nlm.nih.gov/${c.pmid}`) || u.endsWith(`/${c.pmid}`))) ||
      u === c.url.toLowerCase(),
  )

const DISEASE = '(crohn*[tiab] OR "ulcerative colitis"[tiab] OR "inflammatory bowel disease*"[tiab] OR "Inflammatory Bowel Diseases"[Mesh])'
const AI =
  '("artificial intelligence"[tiab] OR "machine learning"[tiab] OR "deep learning"[tiab] OR "large language model*"[tiab] OR "neural network*"[tiab] OR "foundation model*"[tiab] OR "computer vision"[tiab] OR "natural language processing"[tiab] OR "generative AI"[tiab] OR "Artificial Intelligence"[Mesh])'

async function getJson(url) {
  const res = await fetch(url, { headers: { 'user-agent': 'ibd-research-tracker/1.0' }, signal: AbortSignal.timeout(30000) })
  if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`)
  return res.json()
}

async function pubmed() {
  const eutils = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils'
  const q = new URLSearchParams({
    db: 'pubmed',
    term: `${DISEASE} AND ${AI}`,
    datetype: 'edat',
    mindate: ymd(from, '/'),
    maxdate: ymd(new Date(), '/'),
    retmax: '80',
    retmode: 'json',
    sort: 'pub_date',
    tool: 'ibd-research-tracker',
  })
  const ids = (await getJson(`${eutils}/esearch.fcgi?${q}`)).esearchresult?.idlist ?? []
  if (!ids.length) return []
  const sum = await getJson(`${eutils}/esummary.fcgi?db=pubmed&retmode=json&tool=ibd-research-tracker&id=${ids.join(',')}`)
  return ids
    .map((id) => sum.result?.[id])
    .filter(Boolean)
    .map((r) => ({
      origin: 'pubmed',
      kind: (r.pubtype || []).some((t) => /review|editorial|comment|letter/i.test(t)) ? 'review-or-comment' : 'paper',
      title: r.title,
      journal: r.fulljournalname || r.source,
      date: r.sortpubdate?.slice(0, 10).replaceAll('/', '-') || r.pubdate,
      pmid: r.uid,
      doi: (r.articleids || []).find((a) => a.idtype === 'doi')?.value || '',
      url: `https://pubmed.ncbi.nlm.nih.gov/${r.uid}/`,
    }))
}

async function preprints() {
  const query =
    `(TITLE_ABS:"Crohn" OR TITLE_ABS:"ulcerative colitis" OR TITLE_ABS:"inflammatory bowel disease") AND ` +
    `(TITLE_ABS:"machine learning" OR TITLE_ABS:"deep learning" OR TITLE_ABS:"artificial intelligence" OR TITLE_ABS:"large language model" OR TITLE_ABS:"foundation model") AND ` +
    `SRC:PPR AND FIRST_PDATE:[${ymd(from, '-')} TO ${ymd(new Date(), '-')}]`
  const q = new URLSearchParams({ query, format: 'json', pageSize: '60', resultType: 'lite' })
  const out = await getJson(`https://www.ebi.ac.uk/europepmc/webservices/rest/search?${q}`)
  return (out.resultList?.result ?? []).map((r) => ({
    origin: 'europepmc',
    kind: 'preprint',
    title: r.title,
    journal: r.bookOrReportDetails?.publisher || r.source || 'Preprint',
    date: r.firstPublicationDate,
    pmid: '',
    doi: r.doi || '',
    url: r.doi ? `https://doi.org/${r.doi}` : `https://europepmc.org/article/PPR/${r.id}`,
  }))
}

const results = await Promise.allSettled([pubmed(), preprints()])
const failures = results.filter((r) => r.status === 'rejected').map((r) => String(r.reason?.message || r.reason))
const all = results.flatMap((r) => (r.status === 'fulfilled' ? r.value : []))

const seen = new Set()
const candidates = all.filter((c) => {
  const key = (c.doi || c.url).toLowerCase()
  if (seen.has(key) || alreadyHave(c)) return false
  seen.add(key)
  return true
})

console.log(JSON.stringify({ windowDays: days, since: ymd(from, '-'), count: candidates.length, failures, candidates }, null, 2))
if (failures.length === results.length) process.exit(1)
