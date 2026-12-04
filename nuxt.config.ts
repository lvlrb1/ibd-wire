import { fileURLToPath } from 'node:url'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-01-01',
  devtools: { enabled: true },

  // Site-wide values available to server + client. Override in production via env vars.
  runtimeConfig: {
    // Secret required to trigger a manual crawl via POST /api/refresh (set REFRESH_TOKEN in prod).
    refreshToken: process.env.REFRESH_TOKEN || 'dev-refresh-token',
    // Absolute path to the SQLite file. Defaults to a local file in the project.
    dbPath: process.env.DB_PATH || '',
    public: {
      siteUrl: process.env.SITE_URL || 'http://localhost:3000',
      siteName: 'IBD Wire',
      siteTagline: 'Tracking how AI is being used to understand and treat Crohn’s disease & ulcerative colitis.',
      // Your Google AdSense publisher id, e.g. "ca-pub-1234567890123456". Empty = ads disabled.
      adsenseClient: process.env.ADSENSE_CLIENT || '',
      // PostHog analytics. Empty key = analytics disabled.
      posthogKey: process.env.POSTHOG_KEY || '',
      posthogHost: process.env.POSTHOG_HOST || 'https://us.i.posthog.com',
    },
  },

  nitro: {
    // The research tracker's content (/content/*.json) is bundled into the server
    // build and read with useStorage('assets:research'). No database involved.
    serverAssets: [{ baseName: 'research', dir: fileURLToPath(new URL('./content', import.meta.url)) }],
    // Enable Nitro tasks so we can run the crawler on a schedule and on demand.
    experimental: {
      tasks: true,
    },
    // On Vercel, give server functions room for the crawl (feeds + og:image
    // fetches can take tens of seconds). 60s is the Hobby-plan ceiling.
    vercel: {
      functions: {
        maxDuration: 60,
      },
    },
    // Self-hosted / long-running node servers will run these automatically.
    // On serverless (Vercel/Netlify) use a platform Cron that POSTs /api/refresh instead.
    scheduledTasks: {
      // Twice a day: 06:00 and 18:00 UTC.
      '0 6,18 * * *': ['crawl'],
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#7a0019' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    },
  },

  css: ['~/assets/css/main.css'],

  // Dev-only: pin the HMR websocket to its own port so it can't collide with the
  // app port (which caused an IPv6 "426 Upgrade Required" when another Nuxt
  // project had already taken the default HMR port 24678).
  vite: {
    server: {
      hmr: { port: 24699 },
    },
  },

  future: { compatibilityVersion: 4 },
})
