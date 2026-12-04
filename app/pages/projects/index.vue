<script setup lang="ts">
const { public: cfg } = useRuntimeConfig()
const { data } = await useResearch()
const projects = computed(() => data.value?.projects ?? [])

const description =
  'Open computational research projects in Crohn’s disease and ulcerative colitis that independent ' +
  'builders can run with public data: literature mining, multi-omics analysis and patient-reported outcomes.'
useSeoMeta({
  title: 'Research you can run',
  description,
  ogTitle: `Research you can run | ${cfg.siteName}`,
  ogDescription: description,
  ogUrl: `${cfg.siteUrl}/projects`,
})
useHead({ link: [{ rel: 'canonical', href: `${cfg.siteUrl}/projects` }] })
</script>

<template>
  <div class="page">
    <h1 class="page__title">Research you can run</h1>
    <p class="page__intro">
      You don’t need a wet lab to contribute. A lot of IBD biology is held back by unstructured data
      and papers that never get connected, which is the kind of problem a person with a laptop, public
      datasets and a language model can make progress on. Each project below lists the problem, a way
      in, and the open data and tools to start with.
    </p>
    <ProjectCard v-for="p in projects" :key="p.slug" :project="p" />
    <p class="page__note">
      These are research projects, not treatments. Anything they turn up is a lead for scientists and
      clinicians to test, and should never be used to make decisions about your own care.
    </p>
  </div>
</template>
