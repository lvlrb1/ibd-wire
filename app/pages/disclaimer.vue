<script setup lang="ts">
const { public: cfg } = useRuntimeConfig()
useSeoMeta({
  title: 'Medical Disclaimer',
  description: `${cfg.siteName} is a news aggregator, not a healthcare provider. Nothing on this site is medical advice.`,
})
</script>

<template>
  <article class="prose">
    <h1>Medical Disclaimer</h1>
    <p><em>Last updated: December 4, 2026</em></p>

    <p>
      <strong>
        {{ cfg.siteName }} is a news aggregator. It is not a healthcare provider, and nothing on this
        site is medical advice, a diagnosis, or a treatment recommendation.
      </strong>
    </p>

    <h2>In an emergency</h2>
    <p>
      If you think you may have a medical emergency, call 911 (or your local emergency number) or go
      to the nearest emergency room. Do not use this site to decide whether you need urgent care.
    </p>

    <h2>Talk to your own clinician</h2>
    <p>
      Do not start, stop, or change any medication, diet, supplement, or other treatment because of
      something you read here. Never disregard professional medical advice or delay seeking it
      because of a headline on this site. Decisions about your care belong with a qualified
      healthcare professional who knows your medical history.
    </p>
    <p>
      Using {{ cfg.siteName }}, or emailing us, does not create a doctor–patient or any other
      professional relationship. We cannot answer questions about your own health, symptoms, or
      treatment.
    </p>

    <h2>What you are reading</h2>
    <p>
      The headlines, excerpts, and short descriptions on this site point to articles, studies, and
      announcements published by other people. Stories are gathered, sorted, and ranked
      automatically by software. No doctor or other medical professional reviews, verifies, or
      fact-checks what appears here, and a story’s position on the page says nothing about how
      reliable or important it is. Linking to a story does not mean we endorse it or vouch for its
      accuracy.
    </p>
    <p>
      A headline cannot carry the full context of a study. Content may be inaccurate, incomplete,
      out of date, or overstated by its original publisher. Always read the original source, and
      treat it as information to discuss with your clinician rather than as guidance.
    </p>

    <h2>Research, drugs, and clinical trials</h2>
    <p>
      Much of the research reported here is early or preliminary: laboratory and animal studies,
      small trials, conference abstracts, and press releases. Findings are often revised or
      overturned, and results in a study may not apply to you.
    </p>
    <p>
      A mention of a medication, therapy, diet, supplement, device, or clinical trial is news
      coverage, not a recommendation for or against it. A treatment in the news may not be approved
      where you live or for your condition. The short descriptions on our topic pages are general
      background only. They are not prescribing information and leave out dosing, risks, side
      effects, and interactions. For those, rely on the official product labeling and your doctor or
      pharmacist.
    </p>
    <p>
      {{ cfg.siteName }} is not a drug-safety alert service. We may miss, or be late to show,
      recalls, safety warnings, and label changes. Do not rely on this site to learn about them.
    </p>

    <h2>Advertising</h2>
    <p>
      Advertisements and sponsorships are paid placements. They are not endorsements or medical
      recommendations by {{ cfg.siteName }}, and we are not affiliated with the makers of any
      product mentioned or advertised here.
    </p>

    <h2>Your use of this site</h2>
    <p>
      You use this site and anything you find through it at your own risk. This disclaimer is part
      of our <NuxtLink to="/terms">Terms of Use</NuxtLink>, which also limit our liability.
    </p>
  </article>
</template>
