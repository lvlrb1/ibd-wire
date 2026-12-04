<script setup lang="ts">
import { AREAS } from '~~/shared/research'

const route = useRoute()
const { public: cfg } = useRuntimeConfig()
const { data } = await useResearch()

const findings = computed(() => data.value?.findings ?? [])
const area = computed(() => {
  const a = String(route.query.area || '')
  return a in AREAS ? a : ''
})
const shown = computed(() => (area.value ? findings.value.filter((f) => f.area === area.value) : findings.value))
const counts = computed(() => {
  const c: Record<string, number> = {}
  for (const f of findings.value) c[f.area] = (c[f.area] || 0) + 1
  return c
})

const description =
  'Every AI and machine-learning finding in Crohn’s disease and ulcerative colitis we have tracked, ' +
  'newest first, each labelled by evidence level and linked to its original source.'
useSeoMeta({
  title: 'All findings',
  description,
  ogTitle: `AI research findings in Crohn’s & colitis | ${cfg.siteName}`,
  ogDescription: description,
  ogUrl: `${cfg.siteUrl}/findings`,
})
useHead({ link: [{ rel: 'canonical', href: `${cfg.siteUrl}/findings` }] })
</script>

<template>
  <div class="page">
    <h1 class="page__title">AI research findings</h1>
    <p class="page__intro">
      Everything we have tracked on AI in Crohn’s disease and ulcerative colitis, newest first.
    </p>

    <nav class="filters" aria-label="Filter by research area">
      <NuxtLink to="/findings" :class="{ 'is-on': !area }">All ({{ findings.length }})</NuxtLink>
      <template v-for="(label, slug) in AREAS" :key="slug">
        <NuxtLink
          v-if="counts[slug]"
          :to="{ path: '/findings', query: { area: slug } }"
          :class="{ 'is-on': area === slug }"
          >{{ label }} ({{ counts[slug] }})</NuxtLink
        >
      </template>
    </nav>

    <p v-if="!shown.length" class="empty">Nothing in this area yet.</p>
    <FindingCard v-for="f in shown" :key="f.slug" :finding="f" />
  </div>
</template>
