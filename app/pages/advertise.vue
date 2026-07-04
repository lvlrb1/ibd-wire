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
      {{ cfg.siteName }} reaches a highly targeted audience of IBD patients, caregivers, clinicians,
      and researchers who return daily for the latest Crohn’s and colitis news. If you’re a
      pharmaceutical brand, telehealth service, nutrition company, patient program, or clinical-trial
      sponsor, this is a focused, brand-safe place to reach them.
    </p>
    <h2>Placements</h2>
    <ul>
      <li><strong>Leaderboard</strong> — top and bottom of every page.</li>
      <li><strong>In-feed native units</strong> — inside the headline columns.</li>
      <li><strong>Category sponsorships</strong> — own a section such as Treatments or Clinical Trials.</li>
      <li><strong>Newsletter &amp; RSS</strong> — sponsor our daily headline digest.</li>
    </ul>
    <p>
      We run standard programmatic ads plus a limited number of direct, clearly-labeled sponsorships.
      All advertising is disclosed and kept separate from editorial headlines.
    </p>
    <h2>Get a media kit</h2>
    <p>
      Email <a href="mailto:ads@ibdwire.com">ads@ibdwire.com</a> and we’ll send current traffic,
      audience data, and rates.
    </p>
  </article>
</template>
