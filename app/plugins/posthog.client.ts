import posthog from 'posthog-js'

// Initializes PostHog analytics — only after consent is granted, and only when a
// project key is configured. Tracks pageviews across client-side navigation.
export default defineNuxtPlugin((nuxtApp) => {
  const cfg = useRuntimeConfig().public
  if (!cfg.posthogKey) return

  const { granted } = useConsent()
  let started = false

  const start = () => {
    if (started || !granted.value) return
    started = true

    posthog.init(cfg.posthogKey, {
      api_host: cfg.posthogHost,
      capture_pageview: false, // we capture manually on route change (SPA)
      persistence: 'cookie',
      autocapture: true,
    })

    const router = useRouter()
    router.afterEach((to) => {
      nextTick(() => posthog.capture('$pageview', { path: to.fullPath }))
    })
    // Capture the initial landing pageview.
    posthog.capture('$pageview', { path: useRoute().fullPath })
  }

  watch(granted, start, { immediate: true })
})
