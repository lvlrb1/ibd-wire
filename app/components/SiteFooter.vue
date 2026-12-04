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
      <NuxtLink to="/disclaimer">Medical Disclaimer</NuxtLink>
      <NuxtLink to="/privacy">Privacy</NuxtLink>
      <NuxtLink to="/terms">Terms</NuxtLink>
      <a href="/feed.xml">RSS</a>
    </nav>
    <p>© {{ year }} {{ cfg.siteName }}. All headlines link to their original publishers.</p>
    <p class="footer__disclaimer">
      {{ cfg.siteName }} is a news aggregator. We are not a medical provider and this site does not
      provide medical advice, diagnosis, or treatment. Headlines and short excerpts are attributed to
      and link to their original sources; they are gathered automatically and are not reviewed by
      medical professionals. Never start, stop, or change a treatment because of something you read
      here. Always consult a qualified healthcare professional about your condition, and call 911 or
      your local emergency number in an emergency.
      <NuxtLink to="/disclaimer">Read the full medical disclaimer</NuxtLink>.
    </p>
    <p class="footer__disclaimer">
      {{ cfg.siteName }} is not affiliated with, endorsed by, or sponsored by any pharmaceutical
      company or the makers of any medications mentioned. All trademarks and brand names are the
      property of their respective owners and are used only to identify the subjects of news coverage.
    </p>
  </footer>
</template>
