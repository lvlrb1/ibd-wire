<script setup lang="ts">
import type { Finding } from '~~/shared/research'
import { areaLabel, evidenceLabel } from '~~/shared/research'
import { contentDate } from '~/utils/format'

const route = useRoute()
const { public: cfg } = useRuntimeConfig()
const slug = computed(() => String(route.params.slug))

const { data, error } = await useFetch<{
  finding: Finding
  relatedProjects: { slug: string; title: string; tagline: string }[]
}>(() => `/api/research/findings/${slug.value}`)

if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Finding not found', fatal: true })
}

const f = computed(() => data.value!.finding)
const related = computed(() => data.value!.relatedProjects)
const canonical = computed(() => `${cfg.siteUrl}/findings/${slug.value}`)

const sourceKind: Record<string, string> = {
  paper: 'Published paper',
  preprint: 'Preprint',
  press: 'Press release',
  news: 'News coverage',
  dataset: 'Dataset',
  code: 'Code',
  docs: 'Documentation',
}

useSeoMeta({
  title: () => f.value.title,
  description: () => f.value.summary,
  ogTitle: () => f.value.title,
  ogDescription: () => f.value.summary,
  ogUrl: canonical,
  ogType: 'article',
  articlePublishedTime: () => f.value.date,
})
useHead(() => ({
  link: [{ rel: 'canonical', href: canonical.value }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: f.value.title,
        description: f.value.summary,
        datePublished: f.value.added,
        dateModified: f.value.updated ?? f.value.added,
        mainEntityOfPage: canonical.value,
        publisher: { '@type': 'Organization', name: cfg.siteName, url: cfg.siteUrl },
        citation: f.value.sources.map((s) => s.url),
      }),
    },
  ],
}))
</script>

<template>
  <article class="page detail">
    <p class="crumbs"><NuxtLink to="/">Home</NuxtLink> › <NuxtLink to="/findings">Findings</NuxtLink></p>

    <p class="finding__meta">
      <span class="badge" :class="`badge--${f.evidence}`">{{ evidenceLabel(f.evidence) }}</span>
      <NuxtLink :to="{ path: '/findings', query: { area: f.area } }" class="finding__area">{{ areaLabel(f.area) }}</NuxtLink>
      <time :datetime="f.date">{{ contentDate(f.date, { month: 'long' }) }}</time>
    </p>
    <h1 class="page__title">{{ f.title }}</h1>
    <p class="finding__who">{{ f.institutions.join(' · ') }}</p>

    <h2>What they found</h2>
    <p>{{ f.summary }}</p>

    <h2>How AI was used</h2>
    <p>{{ f.aiRole }}</p>

    <h2>Why it matters</h2>
    <p>{{ f.whyItMatters }}</p>

    <h2>What to keep in mind</h2>
    <p class="detail__caveat">{{ f.caveats }}</p>

    <h2>Sources</h2>
    <ul class="detail__sources">
      <li v-for="s in f.sources" :key="s.url">
        <a :href="s.url" target="_blank" rel="noopener">{{ s.label }} ↗</a>
        <span>{{ sourceKind[s.type] ?? s.type }}</span>
      </li>
    </ul>

    <template v-if="related.length">
      <h2>Build on this</h2>
      <ul class="detail__related">
        <li v-for="p in related" :key="p.slug">
          <NuxtLink :to="`/projects/${p.slug}`">{{ p.title }}</NuxtLink> — {{ p.tagline }}
        </li>
      </ul>
    </template>

    <p class="detail__foot">
      Added {{ contentDate(f.added) }}<template v-if="f.updated">, updated {{ contentDate(f.updated) }}</template>.
      This is a summary of research, not medical advice. Spotted an error?
      <a href="mailto:corrections@ibdwire.com">corrections@ibdwire.com</a>
    </p>
  </article>
</template>
