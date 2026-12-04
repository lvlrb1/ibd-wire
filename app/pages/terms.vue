<script setup lang="ts">
const { public: cfg } = useRuntimeConfig()
useSeoMeta({
  title: 'Terms of Use',
  description: `Terms of use for ${cfg.siteName}.`,
})
</script>

<template>
  <article class="prose">
    <h1>Terms of Use</h1>
    <p><em>Last updated: December 4, 2026</em></p>

    <p>By using {{ cfg.siteName }} you agree to these terms.</p>

    <h2>Aggregated content</h2>
    <p>
      {{ cfg.siteName }} displays headlines and brief excerpts and links to third-party publishers. We
      do not own that content, and the trademarks and copyrights of linked material belong to their
      respective owners. Links do not imply endorsement. If you are a rights holder and want your
      content removed, email <a href="mailto:corrections@ibdwire.com">corrections@ibdwire.com</a>.
    </p>

    <h2>No medical advice</h2>
    <p>
      {{ cfg.siteName }} is a news aggregator, not a healthcare provider. Content on this site is for
      general information only and is not medical advice, diagnosis, or treatment. Using the site
      does not create a doctor–patient or other professional relationship. Do not start, stop, or
      change any treatment because of something you read here, and never disregard professional
      medical advice or delay seeking it. Always consult a qualified healthcare provider. In an
      emergency, call 911 or your local emergency number.
    </p>
    <p>
      Our full <NuxtLink to="/disclaimer">Medical Disclaimer</NuxtLink> is part of these terms.
    </p>

    <h2>No warranty</h2>
    <p>
      The site is provided “as is” without warranties of any kind. We do not guarantee the accuracy,
      completeness, or timeliness of aggregated headlines. Headlines and excerpts come from
      third-party publishers, are selected automatically, and are not reviewed or verified by medical
      professionals.
    </p>

    <h2>Limitation of liability</h2>
    <p>
      To the fullest extent permitted by law, {{ cfg.siteName }} is not liable for any damages arising
      from your use of the site or reliance on any content, including any health or treatment decision
      and any content on a site we link to.
    </p>
  </article>
</template>
