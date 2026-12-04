<script setup lang="ts">
defineProps<{
  project: { slug: string; order: number; title: string; tagline: string; effort: string; skills: string[] }
}>()
</script>

<template>
  <article class="project">
    <span class="project__num" aria-hidden="true">{{ project.order }}</span>
    <div>
      <h3 class="project__title">
        <NuxtLink :to="`/projects/${project.slug}`">{{ project.title }}</NuxtLink>
      </h3>
      <p class="project__tagline">{{ project.tagline }}</p>
      <p class="project__meta">{{ project.skills.join(' · ') }} — {{ project.effort }}</p>
    </div>
  </article>
</template>
