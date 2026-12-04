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
    <p><em>Last updated: {{ new Date().getFullYear() }}</em></p>

    <p>By using {{ cfg.siteName }} you agree to these terms.</p>

    <h2>Aggregated content</h2>
    <p>
      {{ cfg.siteName }} displays headlines and brief excerpts and links to third-party publishers. We
      do not own that content, and the trademarks and copyrights of linked material belong to their
      respective owners. Links do not imply endorsement. If you are a rights holder and want your
      content removed, email <a href="mailto:corrections@ibdwire.com">corrections@ibdwire.com</a>.
    </p>

    <h2>Research headlines</h2>
    <p>
      Headlines in our AI research section are written by us, with the help of AI, to describe a
      linked study or announcement. They are not the publisher’s own words and may contain mistakes.
      Research findings are often preliminary and can be revised or overturned; the linked original
      is always the authority.
    </p>

    <h2>No medical advice</h2>
    <p>
      Content on this site is for general information only and is not medical advice, diagnosis, or
      treatment. Never disregard professional medical advice because of something you read here.
      Always consult a qualified healthcare provider.
    </p>

    <h2>No warranty</h2>
    <p>
      The site is provided “as is” without warranties of any kind. We do not guarantee the accuracy,
      completeness, or timeliness of aggregated headlines.
    </p>

    <h2>Limitation of liability</h2>
    <p>
      To the fullest extent permitted by law, {{ cfg.siteName }} is not liable for any damages arising
      from your use of the site or reliance on any content.
    </p>
  </article>
</template>
