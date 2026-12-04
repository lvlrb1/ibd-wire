<script setup lang="ts">
const { public: cfg } = useRuntimeConfig()
useSeoMeta({
  title: 'About',
  description: `About ${cfg.siteName}: how we track AI research in Crohn’s disease and ulcerative colitis, where the information comes from, and how it is checked.`,
})
</script>

<template>
  <article class="prose">
    <h1>About {{ cfg.siteName }}</h1>
    <p>
      {{ cfg.siteName }} follows one question: what are artificial intelligence and machine learning
      actually contributing to the understanding and treatment of <strong>Crohn’s disease</strong> and
      <strong>ulcerative colitis</strong>? It is an independent project, written for people living
      with inflammatory bowel disease (IBD), the people around them, and anyone who wants to help.
    </p>

    <h2>What you’ll find here</h2>
    <ul>
      <li>
        <NuxtLink to="/findings">AI findings</NuxtLink>: short, plain-language summaries of real
        studies and projects, each labelled by how solid the evidence is and linked to its source.
      </li>
      <li>
        <NuxtLink to="/projects">Research you can run</NuxtLink>: open computational problems that
        someone with a laptop and public data can work on.
      </li>
      <li>
        <NuxtLink to="/news">News wire</NuxtLink>: headlines about IBD from medical publications and
        research feeds, linked straight to the original publisher.
      </li>
    </ul>

    <h2>How the research tracker is updated</h2>
    <p>
      An AI research assistant checks for new work every day. It searches journals, preprint servers
      and university announcements for studies where AI was applied to IBD, reads the original
      source, and drafts a summary. An entry is only published when it can be tied to a primary
      source such as the paper or preprint itself, and every number in a summary has to appear in
      that source. On most days nothing new qualifies, and nothing is added.
    </p>
    <p>
      Each finding carries an evidence label. A <strong>peer-reviewed study</strong> has been checked
      by other scientists. A <strong>preprint</strong> has not. An <strong>announcement</strong>
      means work has started and there are no results to report yet. Every entry also has a
      “what to keep in mind” section, because early results often look stronger than they turn out
      to be.
    </p>

    <h2>What this site can’t tell you</h2>
    <p>
      AI-written summaries can be wrong, and a summary is never a substitute for the paper. Nearly
      everything tracked here is early research: a new drug target or a better-performing algorithm
      is usually years away from changing care, and many never do. If something here looks relevant
      to you, the right next step is a conversation with your gastroenterologist.
    </p>
    <p>
      If you find a mistake, email
      <a href="mailto:corrections@ibdwire.com">corrections@ibdwire.com</a> and we will fix it.
    </p>

    <h2>Not medical advice</h2>
    <p>
      {{ cfg.siteName }} is an information service, not a healthcare provider. Nothing here is medical
      advice. Always talk to a qualified clinician about your diagnosis and treatment.
    </p>
    <p>
      Questions, or research you think we should include?
      <NuxtLink to="/contact">Get in touch</NuxtLink>.
    </p>
  </article>
</template>
