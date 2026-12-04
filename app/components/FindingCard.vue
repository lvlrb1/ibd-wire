<script setup lang="ts">
import type { Finding } from '~~/shared/research'
import { areaLabel, evidenceLabel } from '~~/shared/research'
import { contentDate } from '~/utils/format'

withDefaults(defineProps<{ finding: Finding; lead?: boolean }>(), { lead: false })
</script>

<template>
  <article class="finding" :class="{ 'finding--lead': lead }">
    <p class="finding__meta">
      <span class="badge" :class="`badge--${finding.evidence}`">{{ evidenceLabel(finding.evidence) }}</span>
      <NuxtLink :to="{ path: '/findings', query: { area: finding.area } }" class="finding__area">{{
        areaLabel(finding.area)
      }}</NuxtLink>
      <time :datetime="finding.date">{{ contentDate(finding.date) }}</time>
    </p>
    <component :is="lead ? 'h2' : 'h3'" class="finding__title">
      <NuxtLink :to="`/findings/${finding.slug}`">{{ finding.title }}</NuxtLink>
    </component>
    <p class="finding__who">{{ finding.institutions.join(' · ') }}</p>
    <p class="finding__summary">{{ finding.summary }}</p>
    <p class="finding__ai"><strong>How AI was used:</strong> {{ finding.aiRole }}</p>
    <p class="finding__sources">
      <span>Sources:</span>
      <a v-for="s in finding.sources" :key="s.url" :href="s.url" target="_blank" rel="noopener">{{ s.label }} ↗</a>
    </p>
  </article>
</template>
