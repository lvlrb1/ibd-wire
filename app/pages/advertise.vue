<script setup lang="ts">
const { public: cfg } = useRuntimeConfig()
useSeoMeta({
  title: 'Advertise',
  description: `Reach an engaged Crohn’s disease and ulcerative colitis audience on ${cfg.siteName}.`,
})
</script>

<template>
  <article class="prose">
    <h1>Advertise with {{ cfg.siteName }}</h1>
    <p>
      {{ cfg.siteName }} is read by people living with Crohn’s disease and ulcerative colitis, their
      families, and clinicians and researchers who follow the field. They come for a daily wire of IBD
      news and research headlines, each linked to its original publisher. If you
      run a patient program, telehealth service, nutrition company or clinical trial, this is a
      focused place to reach them.
    </p>

    <h2>Placements</h2>
    <ul>
      <li><strong>Leaderboard</strong> — top and bottom of the front page and section pages.</li>
      <li><strong>In-feed units</strong> — inside the headline columns.</li>
      <li>
        <strong>Section sponsorships</strong> — a section such as Treatments or Clinical Trials.
      </li>
    </ul>

    <h2>What advertising can’t buy</h2>
    <p>
      Advertisers and sponsors have no say in which stories or studies we link to, or how our
      headlines describe them. We do not sell placement among the headlines. All advertising is
      labeled and kept separate from them.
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
