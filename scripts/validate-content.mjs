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

// ---- Findings (headline + link only) -------------------------------------------
const findings = loadDir('findings')
const urls = [] // { file, url }
const seenUrls = new Map()

for (const { file, slug, data: f } of findings) {
  // Deliberately no summary or excerpt fields: the site shows our own headline
  // and links out. Text taken from a paper or press release has nowhere to go.
  checkKeys(file, f, ['slug', 'title', 'date', 'added', 'evidence', 'source', 'url', 'site'])
  if (f.slug !== slug) err(file, `"slug" (${f.slug}) must match the file name`)
  if (!SLUG.test(slug)) err(file, 'file name must be lowercase-kebab-case')
  checkText(file, f, 'title', 20, 140)
  checkText(file, f, 'source', 2, 80)
  for (const k of ['date', 'added']) {
    if (!isDate(f[k])) err(file, `"${k}" must be a real date as YYYY-MM-DD`)
    else if (f[k] > today) err(file, `"${k}" (${f[k]}) is in the future`)
  }
  if (isDate(f.date) && isDate(f.added) && f.date > f.added) err(file, '"date" is later than "added"')
  if (!(f.evidence in vocab.evidence)) err(file, `"evidence" must be one of: ${Object.keys(vocab.evidence).join(', ')}`)
  for (const k of ['url', 'site']) if (!isHttps(f[k])) err(file, `"${k}" must be an https:// link`)
  if (isHttps(f.url)) {
    if (seenUrls.has(f.url)) err(file, `"url" is already used by ${seenUrls.get(f.url)}`)
    else seenUrls.set(f.url, file)
  }
  if (!addedSince || (f.added || '') >= addedSince) {
    if (isHttps(f.url)) urls.push({ file, url: f.url })
    if (isHttps(f.site)) urls.push({ file, url: f.site })
  }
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
console.log(`Content OK — ${findings.length} finding(s)${warnings.length ? `, ${warnings.length} warning(s)` : ''}.`)
