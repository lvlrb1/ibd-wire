# Deploying IBD Wire to Vercel + Supabase

A step-by-step checklist to take this from local to live. Assumes the Supabase
project already exists (it does) with the schema applied (it is).

> **What needs the database.** Only the news wire (`/news`, category and topic pages, the
> crawl cron). The research tracker — the home page, `/findings`, `/projects` — is built from
> the JSON files in `content/` and is published by merging to `main`; it needs no database
> and no environment variables beyond `SITE_URL`.

---

## 0. One-time prerequisites (already done ✅)

- ✅ Supabase project created (`dgoivxlmlpslasdpxybi`)
- ✅ Schema applied — `articles` + `crawl_runs` tables with RLS enabled
  (re-run [`server/db/schema.sql`](server/db/schema.sql) in the Supabase SQL Editor if you ever
  start from a fresh Supabase project)

---

## 1. Push the code to GitHub

```bash
cd /Users/bricefoster/Documents/Applications/crohns-news
git init
git add -A
git commit -m "IBD Wire — initial release"
git branch -M main
git remote add origin https://github.com/<you>/ibd-wire.git
git push -u origin main
```

`.env` is gitignored, so **your secrets are not committed** — you'll set them in Vercel next.

---

## 2. Import into Vercel

1. Go to **vercel.com → Add New → Project** and import the GitHub repo.
2. Framework preset: **Nuxt** (auto-detected). Leave build settings at defaults.
3. **Don't deploy yet** — set the environment variables first (next step).

---

## 3. Set environment variables in Vercel

Project → **Settings → Environment Variables**. Add these to **Production** (and
Preview if you want preview deploys to work):

| Variable | Value | Notes |
|----------|-------|-------|
| `SUPABASE_URL` | `https://dgoivxlmlpslasdpxybi.supabase.co` | From Supabase → Project Settings → Data API |
| `SUPABASE_SECRET_KEY` | `sb_secret_…` | The **secret** (service_role) key. Server-only — never exposed to the browser. |
| `SITE_URL` | `https://your-domain.com` | Your real public URL. Drives canonical tags, sitemap, RSS, social image. |
| `REFRESH_TOKEN` | a long random string | Secret for manual `/api/refresh`. Generate with `openssl rand -hex 24`. |
| `CRON_SECRET` | **same value as `REFRESH_TOKEN`** | Vercel Cron sends this automatically so the scheduled crawl authenticates. |
| `CRAWLER_CONTACT` | `news@your-domain.com` | Identifies the crawler politely in its User-Agent. |
| `ADSENSE_CLIENT` | *(leave empty for now)* | Set to `ca-pub-…` after AdSense approval. |
| `POSTHOG_KEY` | *(optional)* | PostHog project key to enable analytics. |
| `POSTHOG_HOST` | `https://us.i.posthog.com` | Or your PostHog region host. |

> Tip: generate the token once and use it for **both** `REFRESH_TOKEN` and `CRON_SECRET`:
> ```bash
> openssl rand -hex 24
> ```

---

## 4. Deploy

Trigger the deploy (Vercel does this automatically after import, or hit **Redeploy**).

[`vercel.json`](vercel.json) registers the **twice-daily Cron** (06:00 & 18:00 UTC) that calls
`/api/refresh` — no extra setup. Server functions are allowed up to 60s for the crawl
(see `nitro.vercel.functions.maxDuration` in [`nuxt.config.ts`](nuxt.config.ts)).

---

## 5. Seed the first crawl

The startup auto-seed is disabled on serverless, so kick off the first crawl manually
(afterwards the Cron keeps it fresh):

```bash
curl -X POST https://your-domain.com/api/refresh \
  -H "Authorization: Bearer YOUR_REFRESH_TOKEN"
```

Expected response: `{"ok":true,"added":<n>,...}`

---

## 6. Verify

```bash
curl https://your-domain.com/api/health
```

Check the response shows:
- `"driver":"supabase"`
- `"articles"` > 0 and rising
- `"lastCrawl"` populated with an `ended_at`

Then open the site — you should see headlines, thumbnails, and the splash story. Also confirm:
- `https://your-domain.com/sitemap.xml` lists your pages
- `https://your-domain.com/robots.txt` points at the sitemap
- `https://your-domain.com/feed.xml` returns the RSS feed
- The cookie-consent banner appears; ads/analytics only load after **Accept**

---

## 7. Post-launch (once the site is live with content)

1. **Custom domain** — add it in Vercel → Settings → Domains; update `SITE_URL` to match.
2. **Email inboxes** — create `news@`, `ads@`, `corrections@`, `privacy@` at your domain
   (the site and AdSense reviewers expect these to receive mail).
3. **Google Search Console** — verify the domain, submit `https://your-domain.com/sitemap.xml`.
   This is the single most important step for the "rank #1 for crohn's news" goal.
4. **Google AdSense** — apply once there's live content + some traffic. After approval:
   - set `ADSENSE_CLIENT=ca-pub-…` in Vercel,
   - paste each ad unit's slot id into the `slot=""` props on the `<AdSlot>` components in
     [`app/pages/index.vue`](app/pages/index.vue) and [`app/pages/category/[slug].vue`](app/pages/category/[slug].vue),
     and update the publisher id in [`public/ads.txt`](public/ads.txt).
5. **Analytics** — set `POSTHOG_KEY` to start tracking traffic (numbers advertisers care about).

---

## Rotating secrets

- **Supabase secret key** — Supabase → Project Settings → API Keys → roll the secret key,
  then update `SUPABASE_SECRET_KEY` in Vercel and your local `.env`.
- **Refresh token** — regenerate and update `REFRESH_TOKEN` + `CRON_SECRET` together in Vercel.

## Cost watch

- **Supabase** free tier: fine for launch. Free projects pause after ~1 week of inactivity —
  the twice-daily Cron keeps it awake, so this shouldn't trigger in production.
- **Vercel** Hobby: free; serverless functions cap at 60s (crawls run in ~1–2s + image fetches).
  If you later add many image-heavy sources and approach the limit, lower the `enrichImages()`
  budget in [`server/utils/aggregator.ts`](server/utils/aggregator.ts) or move to Vercel Pro.
