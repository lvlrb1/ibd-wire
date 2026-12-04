<script setup lang="ts">
import { longDate } from '~/utils/format'

const { public: cfg } = useRuntimeConfig()
const today = longDate()
</script>

<template>
  <header>
    <div class="container masthead">
      <h1 class="masthead__logo">
        <NuxtLink to="/">IBD<span class="accent"> WIRE</span></NuxtLink>
      </h1>
      <p class="masthead__tagline">{{ cfg.siteTagline }}</p>
      <p class="masthead__date">{{ today }}</p>
    </div>
    <nav class="container nav" aria-label="Main">
      <NuxtLink to="/findings">AI findings</NuxtLink>
      <NuxtLink to="/projects">Research you can run</NuxtLink>
      <NuxtLink to="/news">News wire</NuxtLink>
      <NuxtLink to="/about">About</NuxtLink>
    </nav>
  </header>
</template>
