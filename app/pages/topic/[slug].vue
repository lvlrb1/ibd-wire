<script setup lang="ts">
import { TOPICS, topicBySlug } from '~~/shared/topics'

interface Article {
  guid: string
  title: string
  url: string
  source: string
  excerpt: string
  image_url?: string
  published_at: number
}

const route = useRoute()
const { public: cfg } = useRuntimeConfig()
const slug = computed(() => String(route.params.slug))
const topic = computed(() => topicBySlug(slug.value))

if (!topic.value) {
  throw createError({ statusCode: 404, statusMessage: 'Topic not found', fatal: true })
}

const { data } = await useFetch<{ label: string; count: number; items: Article[] }>(
  () => `/api/topic/${slug.value}`,
)
const items = computed(() => data.value?.items ?? [])

// A few related topics for internal linking (helps discovery + ranking).
const related = computed(() => TOPICS.filter((t) => t.slug !== slug.value).slice(0, 8))

const canonical = computed(() => `${cfg.siteUrl}/topic/${slug.value}`)
const metaTitle = computed(() => `${topic.value!.label} — Crohn’s & Ulcerative Colitis News`)

useSeoMeta({
  title: () => `${topic.value!.label} News`,
  description: () => topic.value!.intro,
  ogTitle: metaTitle,
  ogDescription: () => topic.value!.intro,
  ogUrl: canonical,
  ogType: 'website',
})

// Breadcrumb + CollectionPage + ItemList structured data.
useHead(() => ({
  link: [{ rel: 'canonical', href: canonical.value }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: metaTitle.value,
        description: topic.value!.intro,
        url: canonical.value,
        isPartOf: { '@type': 'WebSite', name: cfg.siteName, url: cfg.siteUrl },
      }),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: cfg.siteUrl },
          { '@type': 'ListItem', position: 2, name: topic.value!.label, item: canonical.value },
        ],
      }),
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: metaTitle.value,
        itemListElement: items.value.slice(0, 20).map((a, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: a.url,
          name: a.title,
        })),
      }),
    },
  ],
}))
</script>

<template>
  <div v-if="topic">
    <nav class="crumbs">
      <NuxtLink to="/">Home</NuxtLink> <span aria-hidden="true">›</span> <span>{{ topic.label }}</span>
    </nav>

    <header class="topic-head">
      <h1 class="topic-head__title">{{ topic.label }}</h1>
      <p class="topic-head__intro">{{ topic.intro }}</p>
      <p class="topic-head__note">
        News coverage only. This page is not prescribing information and is not a recommendation for
        or against any treatment. Ask your doctor or pharmacist before making any change.
        <NuxtLink to="/disclaimer">Medical disclaimer</NuxtLink>
      </p>
    </header>

    <AdSlot slot="" label="Advertisement" :min-height="90" format="horizontal" />

    <p v-if="!items.length" class="empty">
      No recent headlines mention this topic yet — check back after the next update.
    </p>

    <section v-else class="columns">
      <div v-for="ci in [0, 1, 2]" :key="ci" class="column">
        <template v-for="(a, i) in items.filter((_, n) => n % 3 === ci)" :key="a.guid">
          <HeadlineItem :article="a" :show-excerpt="i < 5" />
        </template>
      </div>
    </section>

    <AdSlot slot="" label="Advertisement" :min-height="90" format="horizontal" />

    <section class="related">
      <h2 class="related__head">More IBD topics</h2>
      <ul class="related__list">
        <li v-for="t in related" :key="t.slug">
          <NuxtLink :to="`/topic/${t.slug}`">{{ t.label }}</NuxtLink>
        </li>
      </ul>
      <p class="related__back"><NuxtLink to="/">← Back to the latest headlines</NuxtLink></p>
    </section>
  </div>
</template>

<style scoped>
.crumbs {
  font-family: var(--sans);
  font-size: 12px;
  color: var(--muted);
  padding: 12px 0 0;
}
.crumbs a { color: var(--brand); }
.topic-head { text-align: center; padding: 12px 0 14px; border-bottom: 1px solid var(--rule); }
.topic-head__title { font-weight: 800; font-size: clamp(26px, 4vw, 40px); margin: 6px 0 8px; }
.topic-head__intro {
  font-family: var(--sans);
  font-size: 14px;
  color: #444;
  max-width: 760px;
  margin: 0 auto;
  line-height: 1.5;
}
.topic-head__note {
  font-family: var(--sans);
  font-size: 12.5px;
  color: var(--muted);
  max-width: 760px;
  margin: 8px auto 0;
  line-height: 1.5;
}
.topic-head__note a { color: var(--brand); }
.related { border-top: 3px double var(--ink); margin-top: 18px; padding-top: 14px; text-align: center; }
.related__head {
  font-family: var(--sans);
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--muted);
  margin: 0 0 10px;
}
.related__list {
  list-style: none;
  padding: 0;
  margin: 0 0 12px;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px 14px;
  font-family: var(--sans);
  font-size: 13px;
}
.related__list a { color: var(--brand); }
.related__back { font-family: var(--sans); font-size: 13px; }
</style>
