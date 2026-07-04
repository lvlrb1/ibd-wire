// Single source of truth for cookie/ad/analytics consent. Backed by a cookie so
// it's readable during SSR (no flash) and persists for a year. Ads and analytics
// only load once consent === 'granted'.
export type ConsentValue = 'granted' | 'denied'

export function useConsent() {
  const cookie = useCookie<ConsentValue | null>('ibdwire_consent', {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
    default: () => null,
  })

  const decided = computed(() => cookie.value === 'granted' || cookie.value === 'denied')
  const granted = computed(() => cookie.value === 'granted')

  function accept() {
    cookie.value = 'granted'
  }
  function reject() {
    cookie.value = 'denied'
  }

  return { consent: cookie, decided, granted, accept, reject }
}
