<script setup lang="ts">
const props = defineProps<{ error: { statusCode: number; statusMessage?: string } }>()
useSeoMeta({ title: `${props.error.statusCode} — Not found` })
</script>

<template>
  <div>
    <SiteHeader />
    <main class="container">
      <div class="prose" style="text-align: center">
        <h1>{{ error.statusCode }}</h1>
        <p>{{ error.statusMessage || 'That page could not be found.' }}</p>
        <p><NuxtLink to="/">← Back to the latest headlines</NuxtLink></p>
      </div>
    </main>
    <SiteFooter />
  </div>
</template>
