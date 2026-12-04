<script setup lang="ts">
import { evidenceLabel } from '~~/shared/research'
import { contentDate } from '~/utils/format'

interface Article {
  guid: string
  title: string
  url: string
  source: string
  excerpt: string
  category: string
  image_url?: string
  published_at: number
  score: number
}

interface AiItem {
  slug: string
  title: string
  date: string
  evidence: string
  source: string
  url: string
}
interface SiteLink {
  name: string
  url: string
}

const hasImg = (a?: Article | null) => !!a?.image_url && /^https?:\/\//i.test(a.image_url)

const { public: cfg } = useRuntimeConfig()
const { data } = await useFetch<{
  splash: Article | null
  featured: Article[]
  latest: Article[]
  ai: AiItem[]
  sites: SiteLink[]
}>('/api/home')

const splash = computed(() => data.value?.splash ?? null)
const featured = computed(() => data.value?.featured ?? [])
const latest = computed(() => data.value?.latest ?? [])
const ai = computed(() => data.value?.ai ?? [])
const sites = computed(() => data.value?.sites ?? [])

// Distribute the latest feed across three Drudge-style columns (round-robin).
const columns = computed<Article[][]>(() => {
  const cols: Article[][] = [[], [], []]
  latest.value.forEach((a, i) => cols[i % 3]!.push(a))
  return cols
})

const isBreaking = computed(() => {
  const t = (splash.value?.title || '').toLowerCase()
  return ['fda', 'approval', 'approved', 'breakthrough', 'recall', 'first'].some((w) => t.includes(w))
})

// SEO
const metaDescription =
  'The latest Crohn’s disease and ulcerative colitis news — research, new treatments and biologics, ' +
  'FDA approvals, clinical trials, and diet — aggregated from trusted sources and updated twice daily.'

useSeoMeta({
  title: '', // uses site titleTemplate default
  description: metaDescription,
  ogTitle: `${cfg.siteName} — Crohn’s & Ulcerative Colitis News`,
  ogDescription: metaDescription,
  ogType: 'website',
  ogUrl: cfg.siteUrl,
  twitterCard: 'summary_large_image',
})

// ItemList structured data of the current headlines helps Google understand the page.
const itemListLd = computed(() => {
  const all = [splash.value, ...featured.value, ...latest.value].filter(Boolean) as Article[]
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${cfg.siteName} — Latest Crohn’s & Ulcerative Colitis Headlines`,
    itemListElement: all.slice(0, 25).map((a, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: a.url,
      name: a.title,
    })),
  }
})
useHead(() => ({
  link: [{ rel: 'canonical', href: cfg.siteUrl }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(itemListLd.value) }],
}))
</script>

<template>
  <div>
    <!-- Top splash -->
    <section v-if="splash" class="splash">
      <p v-if="isBreaking" class="siren">● Developing</p>
      <a v-if="hasImg(splash)" :href="splash.url" target="_blank" rel="noopener nofollow" class="splash__img">
        <img :src="splash.image_url" :alt="splash.title" referrerpolicy="no-referrer" />
      </a>
      <h2 class="splash__headline">
        <a :href="splash.url" target="_blank" rel="noopener nofollow">{{ splash.title }}</a>
      </h2>
      <p class="splash__sub">
        <span class="item__source">{{ splash.source }}</span>
        · <NuxtLink :to="`/category/${splash.category}`">{{ splash.category.replace('-', ' ') }}</NuxtLink>
      </p>
    </section>

    <!-- Secondary featured row -->
    <section v-if="featured.length" class="featured-row">
      <div v-for="a in featured.slice(0, 3)" :key="a.guid" class="cell">
        <a :href="a.url" target="_blank" rel="noopener nofollow">{{ a.title }}</a>
      </div>
    </section>

    <!-- AI research: our own headline, linked straight to the study or announcement -->
    <section v-if="ai.length" class="ai-row" aria-labelledby="ai-head">
      <h2 id="ai-head" class="col-head">AI in Crohn’s &amp; colitis research</h2>
      <div class="ai-row__grid">
        <article v-for="f in ai" :key="f.slug" class="item">
          <div class="item__title">
            <a :href="f.url" target="_blank" rel="noopener nofollow">{{ f.title }}<span class="item__ext"> ↗</span></a>
          </div>
          <div class="item__meta">
            <span class="item__source">{{ f.source }}</span>
            · {{ evidenceLabel(f.evidence) }} · {{ contentDate(f.date) }}
          </div>
        </article>
      </div>
    </section>

    <AdSlot slot="" label="Advertisement" :min-height="90" format="horizontal" />

    <!-- Empty state (fresh install, crawl still running) -->
    <p v-if="!latest.length && !splash" class="empty">
      Gathering the latest Crohn’s &amp; colitis headlines… refresh in a moment.
    </p>

    <!-- Three-column headline grid -->
    <section class="columns">
      <div v-for="(col, ci) in columns" :key="ci" class="column">
        <template v-for="(a, i) in col" :key="a.guid">
          <HeadlineItem :article="a" :show-excerpt="i < 4" />
          <!-- Drop an in-feed ad partway down the middle column -->
          <AdSlot
            v-if="ci === 1 && i === 5"
            slot=""
            label="Advertisement"
            :min-height="250"
            format="rectangle"
          />
        </template>
      </div>
    </section>

    <AdSlot slot="" label="Advertisement" :min-height="90" format="horizontal" />

    <!-- Evergreen intro: gives the front page unique, crawlable text + internal
         links to the topic hubs. Subtle by design so the Drudge look is unchanged. -->
    <!-- Every site whose work appears on the wire, Drudge-style -->
    <section v-if="sites.length" class="sites" aria-labelledby="sites-head">
      <h2 id="sites-head" class="sites__head">Sources</h2>
      <ul class="sites__list">
        <li v-for="s in sites" :key="s.name">
          <a :href="s.url" target="_blank" rel="noopener nofollow">{{ s.name }}</a>
        </li>
      </ul>
    </section>

    <section class="seo-intro">
      <p>
        <strong>{{ cfg.siteName }}</strong> is a continuously updated news roundup for
        <strong>Crohn’s disease</strong> and <strong>ulcerative colitis</strong>. We scan trusted
        medical publications, research feeds, and science news several times a day and gather the
        most relevant headlines — covering
        <NuxtLink to="/topic/biologics">biologics</NuxtLink> and
        <NuxtLink to="/topic/jak-inhibitors">JAK inhibitors</NuxtLink>, treatments like
        <NuxtLink to="/topic/rinvoq">Rinvoq</NuxtLink>,
        <NuxtLink to="/topic/skyrizi">Skyrizi</NuxtLink> and
        <NuxtLink to="/topic/entyvio">Entyvio</NuxtLink>,
        <NuxtLink to="/topic/fda-approvals">FDA approvals</NuxtLink>,
        <NuxtLink to="/topic/clinical-trials">clinical trials</NuxtLink>,
        <NuxtLink to="/topic/diet-and-nutrition">diet and nutrition</NuxtLink>, and
        <NuxtLink to="/topic/gut-microbiome">gut-microbiome research</NuxtLink>, along with new
        studies on how AI is being used in IBD research. Every headline links
        to its original publisher. This site aggregates news and does not provide medical advice.
      </p>
    </section>
  </div>
</template>
