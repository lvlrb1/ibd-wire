<script setup lang="ts">
const { public: cfg } = useRuntimeConfig()
useSeoMeta({
  title: 'Advertise',
  description: `Reach people following Crohn’s disease and ulcerative colitis research and news on ${cfg.siteName}.`,
})
</script>

<template>
  <article class="prose">
    <h1>Advertise with {{ cfg.siteName }}</h1>
    <p>
      {{ cfg.siteName }} is read by people living with Crohn’s disease and ulcerative colitis, their
      families, and clinicians and researchers who follow the field. They come for two things: a
      sourced tracker of how AI is being used in IBD research, and a daily wire of IBD news. If you
      run a patient program, telehealth service, nutrition company, clinical trial, or a research
      tool or dataset, this is a focused place to reach them.
    </p>

    <h2>Placements</h2>
    <ul>
      <li><strong>Leaderboard</strong> — on the home page and the news wire.</li>
      <li><strong>In-feed units</strong> — inside the news wire’s headline columns.</li>
      <li>
        <strong>News section sponsorships</strong> — a section of the news wire such as Treatments or
        Clinical Trials.
      </li>
    </ul>

    <h2>What advertising can’t buy</h2>
    <p>
      Advertisers and sponsors have no say in which research findings we cover, how they are
      described, or what limitations we point out. We do not publish sponsored findings or paid
      research summaries. All advertising is labeled and kept separate from our research coverage and
      from news headlines.
    </p>
    <p>
      Because our readers include people making decisions about a serious illness, we do not accept
      advertising that promises a cure or makes health claims it cannot support.
    </p>

    <h2>Get in touch</h2>
    <p>
      Email <a href="mailto:ads@ibdwire.com">ads@ibdwire.com</a> and we’ll send current audience data
      and rates.
    </p>
  </article>
</template>
