<script setup lang="ts">
const { public: cfg } = useRuntimeConfig()

// Baseline site-wide SEO. Pages override title/description via useSeoMeta.
useHead({
  titleTemplate: (t) => (t ? `${t} | ${cfg.siteName}` : `${cfg.siteName} — Crohn’s & Ulcerative Colitis News`),
  htmlAttrs: { lang: 'en' },
})

// Default social-share card, used when a page doesn't set its own og:image.
useSeoMeta({
  ogSiteName: cfg.siteName,
  ogImage: `${cfg.siteUrl}/og-image.png`,
  twitterCard: 'summary_large_image',
  twitterImage: `${cfg.siteUrl}/og-image.png`,
})

// Organization + WebSite structured data helps Google understand the site.
const orgLd = {
  '@context': 'https://schema.org',
  '@type': 'NewsMediaOrganization',
  name: cfg.siteName,
  url: cfg.siteUrl,
  description: cfg.siteTagline,
}
const siteLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: cfg.siteName,
  url: cfg.siteUrl,
  potentialAction: {
    '@type': 'SearchAction',
    target: `${cfg.siteUrl}/search?q={query}`,
    'query-input': 'required name=query',
  },
}
useHead({
  script: [
    { type: 'application/ld+json', innerHTML: JSON.stringify(orgLd) },
    { type: 'application/ld+json', innerHTML: JSON.stringify(siteLd) },
  ],
})
</script>

<template>
  <div>
    <SiteHeader />
    <main class="container">
      <NuxtPage />
    </main>
    <SiteFooter />
    <ConsentBanner />
  </div>
</template>
