<script setup lang="ts">
import { TOPICS } from '~~/shared/topics'
const { public: cfg } = useRuntimeConfig()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="container footer">
    <nav class="footer__topics" aria-label="Topics">
      <NuxtLink v-for="t in TOPICS" :key="t.slug" :to="`/topic/${t.slug}`">{{ t.label }}</NuxtLink>
    </nav>
    <nav>
      <NuxtLink to="/about">About</NuxtLink>
      <NuxtLink to="/advertise">Advertise</NuxtLink>
      <NuxtLink to="/contact">Contact</NuxtLink>
      <NuxtLink to="/privacy">Privacy</NuxtLink>
      <NuxtLink to="/terms">Terms</NuxtLink>
      <a href="/findings.xml">Findings RSS</a>
      <a href="/feed.xml">News RSS</a>
    </nav>
    <p>© {{ year }} {{ cfg.siteName }}. Every finding and headline links to its original source.</p>
    <p class="footer__disclaimer">
      {{ cfg.siteName }} reports on research and aggregates news. We are not a medical provider and
      this site does not provide medical advice. Research summaries are drafted with AI from the
      linked sources and may contain errors; most of what they describe is early-stage science, not
      an available treatment. Always consult a qualified healthcare professional about your condition.
    </p>
    <p class="footer__disclaimer">
      {{ cfg.siteName }} is not affiliated with, endorsed by, or sponsored by any pharmaceutical
      company or the makers of any medications mentioned. All trademarks and brand names are the
      property of their respective owners and are used only to identify the subjects of news coverage.
    </p>
  </footer>
</template>
