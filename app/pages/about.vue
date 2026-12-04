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
      inflammatory bowel disease (IBD). We scan trusted medical publications, research feeds, and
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
    <h2>AI research headlines</h2>
    <p>
      One section of the front page follows new studies on how artificial intelligence is being used
      in Crohn’s and colitis research. An AI research assistant checks journals and preprint servers
      each day, and a study is listed only once it has been traced to the paper or announcement
      itself. For these we write our own short headline and link straight to the original; we don’t
      reproduce or summarize the study. Most of this work is early research, not an available
      treatment.
    </p>
    <h2>Sources</h2>
    <p>
      Every site whose work appears here is listed at the foot of the front page. If you publish one
      of them and would rather not be linked, <NuxtLink to="/contact">tell us</NuxtLink> and we’ll
      remove it.
    </p>
    <h2>Not medical advice</h2>
    <p>
      {{ cfg.siteName }} is a news service, not a healthcare provider. Nothing here is medical advice.
      Always talk to a qualified clinician about your diagnosis and treatment.
    </p>
    <p>
      Questions or a source you think we should include?
      <NuxtLink to="/contact">Get in touch</NuxtLink>.
    </p>
  </article>
</template>
