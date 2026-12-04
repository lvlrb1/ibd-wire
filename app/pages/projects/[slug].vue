<script setup lang="ts">
import type { Project } from '~~/shared/research'
import { evidenceLabel } from '~~/shared/research'
import { contentDate } from '~/utils/format'

const route = useRoute()
const { public: cfg } = useRuntimeConfig()
const slug = computed(() => String(route.params.slug))

const { data, error } = await useFetch<{
  project: Project
  relatedFindings: { slug: string; title: string; date: string; evidence: string }[]
}>(() => `/api/research/projects/${slug.value}`)

if (error.value || !data.value) {
  throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
}

const p = computed(() => data.value!.project)
const related = computed(() => data.value!.relatedFindings)
const canonical = computed(() => `${cfg.siteUrl}/projects/${slug.value}`)

useSeoMeta({
  title: () => p.value.title,
  description: () => p.value.tagline,
  ogTitle: () => p.value.title,
  ogDescription: () => p.value.tagline,
  ogUrl: canonical,
  ogType: 'article',
})
useHead(() => ({ link: [{ rel: 'canonical', href: canonical.value }] }))
</script>

<template>
  <article class="page detail">
    <p class="crumbs"><NuxtLink to="/">Home</NuxtLink> › <NuxtLink to="/projects">Research you can run</NuxtLink></p>
    <h1 class="page__title">{{ p.title }}</h1>
    <p class="page__intro">{{ p.tagline }}</p>
    <p class="project__meta">{{ p.skills.join(' · ') }} — {{ p.effort }}</p>

    <h2>The problem</h2>
    <p>{{ p.problem }}</p>

    <h2>A way in</h2>
    <ol class="detail__steps">
      <li v-for="(s, i) in p.steps" :key="i">{{ s }}</li>
    </ol>

    <template v-if="p.caution">
      <h2>Before you start</h2>
      <p class="detail__caveat">{{ p.caution }}</p>
    </template>

    <h2>Open data and tools</h2>
    <ul class="detail__resources">
      <li v-for="r in p.resources" :key="r.url">
        <a :href="r.url" target="_blank" rel="noopener">{{ r.label }} ↗</a>
        <span>{{ r.note }}</span>
      </li>
    </ul>

    <template v-if="related.length">
      <h2>Findings this builds on</h2>
      <ul class="detail__related">
        <li v-for="f in related" :key="f.slug">
          <NuxtLink :to="`/findings/${f.slug}`">{{ f.title }}</NuxtLink>
          <span class="detail__related-meta"> — {{ evidenceLabel(f.evidence) }}, {{ contentDate(f.date) }}</span>
        </li>
      </ul>
    </template>

    <p class="detail__foot">Last reviewed {{ contentDate(p.updated) }}.</p>
  </article>
</template>
