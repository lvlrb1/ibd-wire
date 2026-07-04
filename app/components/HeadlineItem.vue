<script setup lang="ts">
import { timeAgo } from '~/utils/format'

interface Article {
  title: string
  url: string
  source: string
  excerpt: string
  image_url?: string
  published_at: number
}
const props = withDefaults(defineProps<{ article: Article; showExcerpt?: boolean; allowImage?: boolean }>(), {
  showExcerpt: false,
  allowImage: true,
})

const hasImage = computed(
  () => props.allowImage && !!props.article.image_url && /^https?:\/\//i.test(props.article.image_url!),
)
</script>

<template>
  <article class="item" :class="{ 'item--has-img': hasImage }">
    <a v-if="hasImage" :href="article.url" target="_blank" rel="noopener nofollow" class="item__thumb">
      <img :src="article.image_url" :alt="article.title" loading="lazy" referrerpolicy="no-referrer" />
    </a>
    <div class="item__body">
      <div class="item__title">
        <a :href="article.url" target="_blank" rel="noopener nofollow">
          {{ article.title }}<span class="item__ext"> ↗</span>
        </a>
      </div>
      <div class="item__meta">
        <span class="item__source">{{ article.source }}</span>
        · {{ timeAgo(article.published_at) }}
      </div>
      <p v-if="showExcerpt && article.excerpt" class="item__excerpt">{{ article.excerpt }}</p>
    </div>
  </article>
</template>
