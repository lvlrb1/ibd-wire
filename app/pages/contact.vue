<script setup lang="ts">
const { public: cfg } = useRuntimeConfig()
useSeoMeta({
  title: 'Contact',
  description: `Contact ${cfg.siteName} — story tips, corrections, source suggestions, and advertising.`,
})
</script>

<template>
  <article class="prose">
    <h1>Contact Us</h1>
    <p>We’d love to hear from you.</p>
    <ul>
      <li>General &amp; story tips: <a href="mailto:news@ibdwire.com">news@ibdwire.com</a></li>
      <li>Advertising &amp; sponsorships: <a href="mailto:ads@ibdwire.com">ads@ibdwire.com</a></li>
      <li>Corrections &amp; source removal requests: <a href="mailto:corrections@ibdwire.com">corrections@ibdwire.com</a></li>
    </ul>
    <p>
      We’re a news service and can’t give medical advice or answer questions about your own health or
      treatment. Please take those to your doctor. See our
      <NuxtLink to="/disclaimer">Medical Disclaimer</NuxtLink>.
    </p>
    <p>
      Are you a publisher who would prefer we not link to your content? Email us and we’ll remove your
      source promptly.
    </p>
  </article>
</template>
