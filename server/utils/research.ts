import type { Finding, Project, UpdateStatus } from '../../shared/research'

// Research content is plain JSON under /content, bundled into the server build
// as Nitro server assets (see nitro.serverAssets in nuxt.config). No database:
// the scheduled update task edits these files and a deploy publishes them.
const storage = () => useStorage('assets:research')

function parse<T>(raw: unknown): T | null {
  if (!raw) return null
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw) as T
    } catch {
      return null
    }
  }
  return raw as T
}

async function readDir<T>(dir: string): Promise<T[]> {
  const keys = (await storage().getKeys(dir)).filter((k) => k.endsWith('.json'))
  const items = await Promise.all(keys.map(async (k) => parse<T>(await storage().getItem(k))))
  return items.filter((x): x is Awaited<T> & {} => !!x) as T[]
}

// Content only changes with a deploy, so cache for the life of the process in
// production. In dev, re-read every time so edits show up on refresh.
let cache: { findings: Finding[]; projects: Project[]; status: UpdateStatus } | null = null

export async function loadResearch() {
  if (cache && !import.meta.dev) return cache
  const [findings, projects, status] = await Promise.all([
    readDir<Finding>('findings'),
    readDir<Project>('projects'),
    storage().getItem('status.json'),
  ])
  findings.sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
  projects.sort((a, b) => a.order - b.order)
  cache = {
    findings,
    projects,
    status: parse<UpdateStatus>(status) ?? { lastChecked: '', note: '' },
  }
  return cache
}
