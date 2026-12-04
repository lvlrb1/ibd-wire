<script setup lang="ts">
import { contentDate } from '~/utils/format'

const { public: cfg } = useRuntimeConfig()
const { data } = await useResearch()

const findings = computed(() => data.value?.findings ?? [])
const projects = computed(() => data.value?.projects ?? [])

// Lead with the newest entry flagged as featured (else simply the newest).
const lead = computed(() => findings.value.find((f) => f.featured) ?? findings.value[0] ?? null)
const HOME_LIMIT = 9
const rest = computed(() => findings.value.filter((f) => f.slug !== lead.value?.slug).slice(0, HOME_LIMIT))
const more = computed(() => Math.max(0, findings.value.length - 1 - HOME_LIMIT))

const lastChecked = computed(() => {
  const iso = data.value?.status?.lastChecked
  return iso ? contentDate(iso, { month: 'long' }) : ''
})

const metaDescription =
  'A sourced, plain-language tracker of how AI and machine learning are being used to understand, ' +
  'diagnose and treat Crohn’s disease and ulcerative colitis — plus open research projects anyone ' +
  'with a laptop can work on. Checked for new research every day.'

useSeoMeta({
  title: '',
  description: metaDescription,
  ogTitle: `${cfg.siteName} — AI Research in Crohn’s & Colitis`,
  ogDescription: metaDescription,
  ogType: 'website',
  ogUrl: cfg.siteUrl,
  twitterCard: 'summary_large_image',
})

const itemListLd = computed(() => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: `${cfg.siteName} — AI research findings in Crohn’s disease & ulcerative colitis`,
  itemListElement: findings.value.slice(0, 25).map((f, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    url: `${cfg.siteUrl}/findings/${f.slug}`,
    name: f.title,
  })),
}))
useHead(() => ({
  link: [{ rel: 'canonical', href: cfg.siteUrl }],
  script: [{ type: 'application/ld+json', innerHTML: JSON.stringify(itemListLd.value) }],
}))
</script>

<template>
  <div>
    <section class="lede">
      <h2 class="lede__headline">What is AI actually finding out about Crohn’s &amp; colitis?</h2>
      <p class="lede__sub">
        A plain-language record of real results, each one linked to the study behind it, and a list of
        open problems you can work on yourself.
      </p>
      <p v-if="lastChecked" class="lede__status">
        Last checked for new research: <strong>{{ lastChecked }}</strong>
      </p>
    </section>

    <div class="tracker">
      <section class="tracker__main" aria-labelledby="findings-head">
        <h2 id="findings-head" class="col-head">Latest findings</h2>

        <p v-if="!lead" class="empty">No findings published yet.</p>
        <FindingCard v-if="lead" :finding="lead" lead />
        <FindingCard v-for="f in rest" :key="f.slug" :finding="f" />

        <p class="tracker__more">
          <NuxtLink to="/findings">
            {{ more ? `See all ${findings.length} findings` : 'Browse findings by research area' }} →
          </NuxtLink>
        </p>
      </section>

      <aside class="tracker__side">
        <section aria-labelledby="projects-head">
          <h2 id="projects-head" class="col-head">Research you can run</h2>
          <p class="side-note">
            No wet lab needed. These are computational problems where public data and a laptop are
            enough to contribute something useful.
          </p>
          <ProjectCard v-for="p in projects" :key="p.slug" :project="p" />
        </section>

        <section class="side-box" aria-labelledby="how-head">
          <h2 id="how-head" class="side-box__head">How to read this page</h2>
          <ul>
            <li><span class="badge badge--peer-reviewed">Peer-reviewed study</span> Checked by other scientists before publication.</li>
            <li><span class="badge badge--preprint">Preprint</span> Shared publicly but not yet checked. Treat as provisional.</li>
            <li><span class="badge badge--announcement">Announcement</span> A project has started. There are no results yet.</li>
          </ul>
          <p>
            Summaries are drafted by AI from the original papers and announcements, and every entry
            links to them so you can check it yourself. Almost everything here is early research, not
            an available treatment. <NuxtLink to="/about">How this site works</NuxtLink>.
          </p>
        </section>

        <section class="side-box">
          <h2 class="side-box__head">Everyday IBD news</h2>
          <p>
            Drug approvals, trials, diet and day-to-day headlines live on the
            <NuxtLink to="/news">news wire</NuxtLink>.
          </p>
        </section>
      </aside>
    </div>

    <AdSlot slot="" label="Advertisement" :min-height="90" format="horizontal" />

    <section class="seo-intro">
      <p>
        <strong>{{ cfg.siteName }}</strong> tracks how artificial intelligence, machine learning and
        large language models are being applied to <strong>Crohn’s disease</strong> and
        <strong>ulcerative colitis</strong>: genetics, diagnosis and imaging, treatment matching, drug
        discovery and the microbiome. Every entry links to its original source. This site reports on
        research and does not provide medical advice.
      </p>
    </section>
  </div>
</template>
