// Loads the Google AdSense library once, site-wide — but only after the visitor
// grants consent (see ConsentBanner). Individual <AdSlot> components then request
// fills. Also enables AdSense Auto Ads if you turn them on in your dashboard.
export default defineNuxtPlugin(() => {
  const client = useRuntimeConfig().public.adsenseClient
  if (!client) return

  const { granted } = useConsent()
  let injected = false

  const inject = () => {
    if (injected || !granted.value) return
    injected = true
    useHead({
      script: [
        {
          src: `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`,
          async: true,
          crossorigin: 'anonymous',
        },
      ],
      meta: [{ name: 'google-adsense-account', content: client }],
    })
  }

  // Load now if already consented, otherwise wait for the click.
  watch(granted, inject, { immediate: true })
})
