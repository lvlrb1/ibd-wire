<script setup lang="ts">
import { categoryBySlug } from '~~/shared/categories'

interface Article {
  guid: string
  title: string
  url: string
  source: string
  excerpt: string
  category: string
  image_url?: string
  published_at: number
}

const route = useRoute()
const { public: cfg } = useRuntimeConfig()
const slug = computed(() => String(route.params.slug))
const category = computed(() => categoryBySlug(slug.value))

if (!category.value) {
  throw createError({ statusCode: 404, statusMessage: 'Category not found', fatal: true })
}

const { data } = await useFetch<{ count: number; items: Article[] }>('/api/articles', {
  query: { category: slug, limit: 60 },
})
const items = computed(() => data.value?.items ?? [])

const title = computed(() => `${category.value!.label} — Crohn’s & Colitis News`)
const canonical = computed(() => `${cfg.siteUrl}/category/${slug.value}`)

useSeoMeta({
  title: () => category.value!.label,
  description: () => category.value!.blurb,
  ogTitle: title,
  ogDescription: () => category.value!.blurb,
  ogUrl: canonical,
  ogType: 'website',
})

// ItemList structured data — helps these headline pages rank.
useHead(() => ({
  link: [{ rel: 'canonical', href: canonical.value }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        name: category.value!.label,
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
  <div v-if="category">
    <section class="splash" style="padding: 18px 0 10px">
      <h2 class="splash__headline" style="font-size: clamp(24px, 4vw, 36px)">{{ category.label }}</h2>
      <p class="splash__sub">{{ category.blurb }}</p>
    </section>

    <AdSlot slot="" label="Advertisement" :min-height="90" format="horizontal" />

    <p v-if="!items.length" class="empty">No headlines in this category yet — check back soon.</p>

    <section class="columns" v-else>
      <div class="column">
        <template v-for="(a, i) in items.filter((_, n) => n % 3 === 0)" :key="a.guid">
          <HeadlineItem :article="a" :show-excerpt="i < 6" />
        </template>
      </div>
      <div class="column">
        <template v-for="(a, i) in items.filter((_, n) => n % 3 === 1)" :key="a.guid">
          <HeadlineItem :article="a" :show-excerpt="i < 6" />
        </template>
      </div>
      <div class="column">
        <template v-for="(a, i) in items.filter((_, n) => n % 3 === 2)" :key="a.guid">
          <HeadlineItem :article="a" :show-excerpt="i < 6" />
        </template>
      </div>
    </section>

    <AdSlot slot="" label="Advertisement" :min-height="90" format="horizontal" />
  </div>
</template>
