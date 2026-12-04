#!/usr/bin/env node
// Validates every file under /content before it can be built or published.
//
//   node scripts/validate-content.mjs                 schema checks only (runs before every build)
//   node scripts/validate-content.mjs --links         also fetch every source URL
//   node scripts/validate-content.mjs --links --added=2026-12-04
//                                                     only fetch URLs of findings added on/after a date
//
// Exit code 1 on any error. Link checks treat 404/410/DNS failures as errors and
// bot-blocking responses (401/403/429/5xx, timeouts) as warnings, because many
// journals refuse automated requests for pages that are perfectly real.

import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { dirname, join, basename } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'content')
const args = process.argv.slice(2)
const checkLinks = args.includes('--links')
const addedSince = (args.find((a) => a.startsWith('--added=')) || '').split('=')[1] || ''

const errors = []
const warnings = []
const err = (file, msg) => errors.push(`${file}: ${msg}`)
const warn = (file, msg) => warnings.push(`${file}: ${msg}`)

const readJson = (path, label) => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'))
  } catch (e) {
    err(label, `not valid JSON (${e.message})`)
    return null
  }
}

const vocab = readJson(join(root, 'vocab.json'), 'vocab.json')
if (!vocab) {
  console.error(errors.join('\n'))
  process.exit(1)
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const today = new Date().toISOString().slice(0, 10)

const isDate = (s) => typeof s === 'string' && DATE.test(s) && !Number.isNaN(Date.parse(s))
const isText = (s) => typeof s === 'string' && s.trim().length > 0
const isHttps = (s) => {
  try {
    return new URL(s).protocol === 'https:'
  } catch {
    return false
  }
}

function checkKeys(file, obj, required, optional = []) {
  for (const k of required) if (!(k in obj)) err(file, `missing "${k}"`)
  const known = new Set([...required, ...optional])
  for (const k of Object.keys(obj)) if (!known.has(k)) err(file, `unknown field "${k}"`)
}

function checkText(file, obj, key, min, max) {
  const v = obj[key]
  if (!isText(v)) return err(file, `"${key}" must be non-empty text`)
  if (v.length < min) err(file, `"${key}" is too short (${v.length} < ${min} chars)`)
  if (v.length > max) err(file, `"${key}" is too long (${v.length} > ${max} chars)`)
}

function loadDir(dir) {
  const full = join(root, dir)
  if (!existsSync(full)) return []
  return readdirSync(full)
    .filter((f) => f.endsWith('.json'))
    .map((f) => ({ file: `${dir}/${f}`, slug: basename(f, '.json'), data: readJson(join(full, f), `${dir}/${f}`) }))
    .filter((x) => x.data)
}

// ---- Findings ---------------------------------------------------------------
const findings = loadDir('findings')
const urls = [] // { file, url }

for (const { file, slug, data: f } of findings) {
  checkKeys(
    file,
    f,
    ['slug', 'title', 'date', 'added', 'area', 'evidence', 'institutions', 'summary', 'aiRole', 'whyItMatters', 'caveats', 'sources'],
    ['updated', 'featured'],
  )
  if (f.slug !== slug) err(file, `"slug" (${f.slug}) must match the file name`)
  if (!SLUG.test(slug)) err(file, 'file name must be lowercase-kebab-case')
  checkText(file, f, 'title', 20, 140)
  checkText(file, f, 'summary', 120, 900)
  checkText(file, f, 'aiRole', 40, 600)
  checkText(file, f, 'whyItMatters', 40, 600)
  checkText(file, f, 'caveats', 40, 600)
  for (const k of ['date', 'added']) {
    if (!isDate(f[k])) err(file, `"${k}" must be a real date as YYYY-MM-DD`)
    else if (f[k] > today) err(file, `"${k}" (${f[k]}) is in the future`)
  }
  if ('updated' in f && !isDate(f.updated)) err(file, '"updated" must be YYYY-MM-DD')
  if (isDate(f.date) && isDate(f.added) && f.date > f.added) err(file, '"date" is later than "added"')
  if (!(f.area in vocab.areas)) err(file, `"area" must be one of: ${Object.keys(vocab.areas).join(', ')}`)
  if (!(f.evidence in vocab.evidence)) err(file, `"evidence" must be one of: ${Object.keys(vocab.evidence).join(', ')}`)
  if ('featured' in f && typeof f.featured !== 'boolean') err(file, '"featured" must be true or false')
  if (!Array.isArray(f.institutions) || !f.institutions.length || !f.institutions.every(isText))
    err(file, '"institutions" must be a non-empty list of names')

  if (!Array.isArray(f.sources) || !f.sources.length) {
    err(file, '"sources" needs at least one link')
  } else {
    f.sources.forEach((s, i) => {
      if (!s || typeof s !== 'object') return err(file, `sources[${i}] must be an object`)
      checkKeys(file, s, ['label', 'url', 'type'])
      if (!isText(s.label)) err(file, `sources[${i}].label is empty`)
      if (!isHttps(s.url)) err(file, `sources[${i}].url must be an https:// link`)
      if (!vocab.sourceTypes.includes(s.type)) err(file, `sources[${i}].type must be one of: ${vocab.sourceTypes.join(', ')}`)
      if (isHttps(s.url) && (!addedSince || (f.added || '') >= addedSince)) urls.push({ file, url: s.url })
    })
    // A claim about research needs the research itself, not only coverage of it.
    const primary = f.sources.some((s) => ['paper', 'preprint'].includes(s?.type))
    if (['peer-reviewed', 'preprint'].includes(f.evidence) && !primary)
      err(file, `evidence is "${f.evidence}" but no source has type "paper" or "preprint"`)
  }
}

// ---- Projects ---------------------------------------------------------------
const projects = loadDir('projects')
const findingSlugs = new Set(findings.map((f) => f.slug))
const orders = new Map()

for (const { file, slug, data: p } of projects) {
  checkKeys(
    file,
    p,
    ['slug', 'order', 'title', 'tagline', 'problem', 'steps', 'resources', 'skills', 'effort', 'relatedFindings', 'updated'],
    ['caution'],
  )
  if (p.slug !== slug) err(file, `"slug" (${p.slug}) must match the file name`)
  if (!SLUG.test(slug)) err(file, 'file name must be lowercase-kebab-case')
  checkText(file, p, 'title', 10, 100)
  checkText(file, p, 'tagline', 30, 220)
  checkText(file, p, 'problem', 80, 900)
  checkText(file, p, 'effort', 3, 80)
  if ('caution' in p) checkText(file, p, 'caution', 40, 600)
  if (!isDate(p.updated)) err(file, '"updated" must be YYYY-MM-DD')
  if (!Number.isInteger(p.order)) err(file, '"order" must be a whole number')
  else if (orders.has(p.order)) err(file, `"order" ${p.order} is already used by ${orders.get(p.order)}`)
  else orders.set(p.order, file)
  if (!Array.isArray(p.steps) || p.steps.length < 2 || !p.steps.every(isText)) err(file, '"steps" needs at least two steps')
  if (!Array.isArray(p.skills) || !p.skills.length || !p.skills.every(isText)) err(file, '"skills" must be a non-empty list')
  if (!Array.isArray(p.resources) || !p.resources.length) {
    err(file, '"resources" needs at least one link')
  } else {
    p.resources.forEach((r, i) => {
      if (!r || typeof r !== 'object') return err(file, `resources[${i}] must be an object`)
      checkKeys(file, r, ['label', 'url', 'note'])
      if (!isText(r.label) || !isText(r.note)) err(file, `resources[${i}] needs a label and a note`)
      if (!isHttps(r.url)) err(file, `resources[${i}].url must be an https:// link`)
      else if (!addedSince) urls.push({ file, url: r.url })
    })
  }
  if (!Array.isArray(p.relatedFindings)) err(file, '"relatedFindings" must be a list (it can be empty)')
  else for (const s of p.relatedFindings) if (!findingSlugs.has(s)) err(file, `relatedFindings: no finding named "${s}"`)
}

// ---- Status -----------------------------------------------------------------
const status = readJson(join(root, 'status.json'), 'status.json')
if (status) {
  checkKeys('status.json', status, ['lastChecked', 'note'])
  if (Number.isNaN(Date.parse(status.lastChecked))) err('status.json', '"lastChecked" must be an ISO timestamp')
  if (typeof status.note !== 'string') err('status.json', '"note" must be text')
}

// ---- Links ------------------------------------------------------------------
async function probe(url) {
  const headers = {
    'user-agent': 'Mozilla/5.0 (compatible; content-link-check)',
    accept: 'text/html,application/xhtml+xml,*/*;q=0.8',
  }
  for (const method of ['HEAD', 'GET']) {
    try {
      const res = await fetch(url, { method, headers, redirect: 'follow', signal: AbortSignal.timeout(20000) })
      if (res.ok) return { ok: true }
      if (method === 'HEAD') continue // plenty of servers reject HEAD; retry with GET
      return { ok: false, status: res.status }
    } catch (e) {
      if (method === 'GET') return { ok: false, status: 0, reason: e.cause?.code || e.name }
    }
  }
  return { ok: false, status: 0, reason: 'unknown' }
}

if (checkLinks && !errors.length) {
  const unique = [...new Map(urls.map((u) => [u.url, u])).values()]
  console.log(`Checking ${unique.length} link(s)…`)
  const queue = [...unique]
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let item = queue.shift(); item; item = queue.shift()) {
        const r = await probe(item.url)
        if (r.ok) continue
        if (r.status === 404 || r.status === 410 || r.reason === 'ENOTFOUND') {
          err(item.file, `dead link (${r.status || r.reason}): ${item.url}`)
        } else {
          warn(item.file, `could not confirm link (${r.status || r.reason}) — open it by hand: ${item.url}`)
        }
      }
    }),
  )
}

for (const w of warnings) console.warn(`warning  ${w}`)
if (errors.length) {
  for (const e of errors) console.error(`error    ${e}`)
  console.error(`\n${errors.length} content error(s). Nothing should be published until these are fixed.`)
  process.exit(1)
}
console.log(`Content OK — ${findings.length} finding(s), ${projects.length} project(s)${warnings.length ? `, ${warnings.length} warning(s)` : ''}.`)
