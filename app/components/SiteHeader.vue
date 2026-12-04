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
  </header>
</template>
