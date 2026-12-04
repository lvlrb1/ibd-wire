<script setup lang="ts">
const { public: cfg } = useRuntimeConfig()
useSeoMeta({
  title: 'About',
  description: `About ${cfg.siteName}, a news aggregator for Crohn’s disease and ulcerative colitis.`,
})
</script>

<template>
  <article class="prose">
    <h1>About {{ cfg.siteName }}</h1>
    <p>
      {{ cfg.siteName }} is an independent news aggregator focused entirely on
      <strong>Crohn’s disease</strong> and <strong>ulcerative colitis</strong> — the two main forms of
      inflammatory bowel disease (IBD). We scan news outlets, medical publications, research feeds, and
      science news several times a day and pull the most relevant headlines into one fast,
      no-nonsense page.
    </p>
    <h2>How it works</h2>
    <p>
      We aggregate <em>headlines and short excerpts</em> and link straight to the original publisher —
      we never republish full articles. Every story you click takes you to the source that reported
      it, so they get the traffic and the credit. Our headlines come from licensed news feeds and
      public research databases such as PubMed and ScienceDaily.
    </p>
    <h2>Not medical advice</h2>
    <p>
      {{ cfg.siteName }} is a news service, not a healthcare provider. Nothing here is medical advice.
      Headlines are gathered automatically and are not reviewed by medical professionals. Always talk
      to a qualified clinician about your diagnosis and treatment, and never change your treatment
      because of a headline. See our <NuxtLink to="/disclaimer">Medical Disclaimer</NuxtLink>.
    </p>
    <p>
      Questions or a source you think we should include?
      <NuxtLink to="/contact">Get in touch</NuxtLink>.
    </p>
  </article>
</template>
