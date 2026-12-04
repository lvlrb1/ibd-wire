# IBD Wire — Crohn's & Ulcerative Colitis News Aggregator

A Drudge-Report-style news aggregator for **Crohn's disease** and **ulcerative colitis**,
built with **Nuxt 3 + Nitro**. It crawls licensed news feeds and public research APIs a
couple of times a day, self-generates its pages, is built to host ads, and is engineered for SEO.

## AI research headlines

One row of the front page lists new studies where AI or machine learning was applied to IBD.

- **Headline + link only.** Each entry is one small JSON file in
  [`content/findings/`](content/findings): our own headline, the journal or institution, an
  evidence label, and a link to the paper or announcement. There is no summary or excerpt
  field, so nothing from a source can be reproduced. The files are bundled into the server
  build (`nitro.serverAssets`), so this row needs no database. Publishing = merging to `main`.
- **Validated.** `npm run validate` checks every entry; `npm run validate:links` also
  fetches every URL. `npm run build` runs the validator first, so a malformed entry fails the
  deploy instead of breaking the site.
- **Daily update.** A scheduled Claude task runs the playbook in
  [`.claude/skills/update-research/SKILL.md`](.claude/skills/update-research/SKILL.md): it
  runs [`scripts/find-candidates.mjs`](scripts/find-candidates.mjs) (PubMed + Europe PMC
  preprints since the last run), reads the primary source of anything promising, adds at most
  a few headlines, validates, and opens a pull request. Most runs add nothing, by design.
  Run it by hand in Claude Code with `/update-research`.

## Source list

The "Sources" block at the foot of the front page lists every site whose work appears on the
wire ([`server/utils/sites.ts`](server/utils/sites.ts)): the feeds we read, the journals
behind the AI headlines, and each publisher of a current story. The database stores a
publisher's name but not its home page, so a publisher that arrives through Google News
links to its most recent story (which lands on its own site).

## How it works

- **Legal by design.** We store and display only **headlines + short excerpts** and link out
  to the original publisher — exactly how Drudge operates. We never republish full articles.
- **Sources** ([`server/utils/sources.ts`](server/utils/sources.ts)) are redistribution-friendly:
  Google News RSS (headline + publisher + link), ScienceDaily topic feeds, and the public
  NIH PubMed E-utilities API.
- **Aggregator** ([`server/utils/aggregator.ts`](server/utils/aggregator.ts)) fetches every
  source, filters to on-topic items, auto-classifies each into a category, scores it for
  ranking, de-duplicates, and stores it in SQLite.
- **Pages self-generate** from the database. The front page ranks a "splash" story + three
  columns of the latest headlines; category pages filter by topic.
- **Thumbnails** are pulled two ways ([`server/utils/images.ts`](server/utils/images.ts)): inline
  `<media:content>` images from feeds that include them (e.g. News-Medical), and, for other
  direct-link articles, the page's `og:image` (fetched bounded + politely during the crawl).
  Google News redirect links have no usable image and simply render text-only — images are
  optional throughout, so the layout degrades gracefully.

## Quick start

```bash
npm install
npm run dev        # http://localhost:3000
```

On first run with an empty database, the server automatically kicks off one crawl so you see
content immediately (see [`server/plugins/seed.ts`](server/plugins/seed.ts)).

Trigger a crawl manually any time:

```bash
npm run crawl                       # runs the Nitro "crawl" task once
# or hit the protected endpoint:
curl -X POST http://localhost:3000/api/refresh \
  -H "Authorization: Bearer $REFRESH_TOKEN"
```

## Configuration

Copy `.env.example` to `.env`. All values are optional in dev.

| Var | Purpose |
|-----|---------|
| `SITE_URL` | Public base URL — canonical tags, sitemap, RSS, social image. |
| `DATABASE_URL` | **Empty = SQLite (local dev). Set = Postgres (production).** Use the pooled connection string. |
| `ADSENSE_CLIENT` | Your Google AdSense publisher id (`ca-pub-…`). **Empty = ads show as placeholders.** |
| `REFRESH_TOKEN` | Bearer secret required to trigger `/api/refresh`. Long random string. |
| `CRON_SECRET` | Set on Vercel so its Cron authenticates to `/api/refresh` automatically. |
| `POSTHOG_KEY` / `POSTHOG_HOST` | PostHog analytics. Empty key = analytics off. Loads only after consent. |
| `CRAWLER_CONTACT` | Email/domain sent in the crawler's User-Agent (be a good citizen). |

## Scheduling the crawl (twice daily)

- **Serverless (Vercel)** — [`vercel.json`](vercel.json) already defines a Cron that hits
  `/api/refresh` at **06:00 and 18:00 UTC**. Set a `CRON_SECRET` env var in Vercel and the Cron
  authenticates automatically. Trigger the very first crawl manually after deploy (below).
- **Netlify** — use a [Scheduled Function](https://docs.netlify.com/functions/scheduled-functions/)
  that `fetch`es `/api/refresh` with the `Authorization: Bearer <REFRESH_TOKEN>` header.
- **Always-on Node** (VPS/Render/Railway/Fly) — nothing to do; Nitro's built-in scheduled task in
  [`nuxt.config.ts`](nuxt.config.ts) runs the crawl on the same schedule. Change the cron there.

## Ads (Google AdSense)

1. Get approved at [google.com/adsense](https://www.google.com/adsense) (needs live content +
   the About/Contact/Privacy pages this project already includes).
2. Set `ADSENSE_CLIENT=ca-pub-xxxxxxxxxxxxxxxx`. The loader
   ([`app/plugins/adsense.client.ts`](app/plugins/adsense.client.ts)) injects the script site-wide.
3. Create ad units in AdSense and paste each unit's slot id into the `slot=""` props on the
   `<AdSlot>` components in [`app/pages/index.vue`](app/pages/index.vue) and
   [`app/pages/category/[slug].vue`](app/pages/category/[slug].vue).
4. Update `public/ads.txt` with your publisher id (protects your ad revenue).
5. **Upgrade path:** once you have traffic, swap AdSense for a higher-paying network
   (Mediavine / Ezoic / Raptive) by changing the plugin + `<AdSlot>` — the slots are already
   in place. Direct-sold pharma/telehealth sponsorships in this niche pay well; see `/advertise`.

## SEO features included

- Server-rendered pages (fast, crawlable) with per-page `<title>`/meta via `useSeoMeta`.
- **Topic / entity hub pages** ([`shared/topics.ts`](shared/topics.ts) → `/topic/<slug>`): evergreen,
  auto-aggregating landing pages per drug/theme (Rinvoq, Entyvio, JAK inhibitors, clinical trials…),
  each with unique intro copy + `CollectionPage`/`BreadcrumbList`/`ItemList` schema. These are the
  main organic-search surface and are **not** in the site nav — the front page stays single-page
  (Drudge-style) for visitors while these rank for high-intent long-tail queries. They're linked
  from the footer + homepage intro (internal-linking backbone) and listed in the sitemap.
- `NewsMediaOrganization` + `WebSite` site-wide, plus per-page `ItemList` / `CollectionPage` /
  `BreadcrumbList` JSON-LD.
- Auto-generated [`/sitemap.xml`](server/routes/sitemap.xml.ts) (home + categories + all topic hubs),
  [`/robots.txt`](server/routes/robots.txt.ts), and an outbound [`/feed.xml`](server/routes/feed.xml.ts) RSS feed.
- Canonical URLs, Open Graph + Twitter cards, a default social image, semantic HTML, mobile-responsive.
- To add a hub, append one entry to [`shared/topics.ts`](shared/topics.ts) — the page, API, sitemap,
  and footer links all generate from it.

**To rank #1 for "crohn's news" / "ulcerative colitis news"** you still need the off-page work
this code can't do for you: a real domain, Google Search Console verification, backlinks, and
consistent fresh content (which the twice-daily crawl provides). See "Next steps" below.

## Deploying to Vercel + Supabase (the configured path)

The data layer auto-selects its driver (see [`server/db/`](server/db): `articles.ts` selects,
`supabase.ts` / `postgres.ts` / `sqlite.ts` implement):

| When | Driver |
|------|--------|
| `SUPABASE_URL` + `SUPABASE_SECRET_KEY` set | **Supabase** Data API (recommended for serverless) |
| `DATABASE_URL` set | raw **Postgres** (Neon/direct; tables auto-create) |
| neither | **SQLite** (zero-config local dev) |

**Supabase setup:**

1. **Create the project** (free tier = 2 projects/org). Copy the **Data API URL** and the
   **secret (service_role) key** from Project Settings.
2. **Create the schema:** open the Supabase **SQL Editor**, paste [`server/db/schema.sql`](server/db/schema.sql),
   and run it. (PostgREST can't create tables, so this one-time step is required. It also enables
   RLS so only your server key can touch the data.)
3. **Push to GitHub and import the repo into Vercel.**
4. **Set env vars in Vercel** (Project → Settings → Environment Variables): `SUPABASE_URL`,
   `SUPABASE_SECRET_KEY`, `SITE_URL`, `REFRESH_TOKEN`, `CRON_SECRET` (same value your Cron uses),
   and later `ADSENSE_CLIENT` / `POSTHOG_KEY`.
5. **Deploy.** [`vercel.json`](vercel.json) sets up the twice-daily Cron automatically.
6. **Seed the first crawl** (the startup auto-seed is disabled on serverless):
   ```bash
   curl -X POST https://YOUR_DOMAIN/api/refresh -H "Authorization: Bearer $REFRESH_TOKEN"
   ```
   Then `GET /api/health` should show `"driver":"supabase"` and a rising article count.

### Analytics & cookie consent

- A consent banner ([`app/components/ConsentBanner.vue`](app/components/ConsentBanner.vue)) gates
  **all** non-essential loading. AdSense and PostHog only initialize after the visitor clicks
  **Accept** — the correct pattern for GDPR/ePrivacy.
- For full EEA/UK **personalized ads**, Google requires a *certified* CMP. This built-in banner is a
  solid launch default; swap in Google's CMP, Cookiebot, or OneTrust when you scale into EU traffic.
- Analytics is [PostHog](https://posthog.com). Set `POSTHOG_KEY` (+ `POSTHOG_HOST`) to enable
  pageview + autocapture tracking.

## Project structure

```
server/
  db/            articles.ts (async API + driver select), sqlite.ts, postgres.ts, types.ts
  utils/         sources, aggregator, classification/scoring, images, refresh
  tasks/crawl.ts Nitro scheduled task
  api/           /api/home, /api/articles, /api/refresh (GET+POST), /api/health
  routes/        /sitemap.xml, /robots.txt, /feed.xml
  plugins/       initial-seed crawl on empty DB (local only)
shared/          category definitions (used by server + client)
app/
  pages/         index, category/[slug], about/advertise/contact/privacy/terms
  components/     SiteHeader, SiteFooter, AdSlot, HeadlineItem, ConsentBanner
  composables/    useConsent
  plugins/       adsense.client, posthog.client (both consent-gated)
vercel.json      twice-daily Cron → /api/refresh
```

## Adding sources

Add an entry to `SOURCES` in [`server/utils/sources.ts`](server/utils/sources.ts). Most sites
have an RSS feed; for anything without one, the `crawlee` dependency is installed so you can add
a polite `CheerioCrawler` fallback that respects `robots.txt`.

## Legal notes

Aggregating headlines + short excerpts with attribution and outbound links is well-established
practice. Still: honor `robots.txt`, keep excerpts short, always link to the source, and remove
any publisher on request (there's a contact route for this). This is not legal advice.
