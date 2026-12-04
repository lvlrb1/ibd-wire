// Topic / entity hubs. Each becomes an evergreen, auto-aggregating page at
// /topic/<slug> that lists every stored headline matching `terms`. These pages
// are NOT in the site navigation — they exist purely as search landing pages so
// the one-page Drudge experience is untouched for visitors. The `intro` is the
// unique, evergreen text Google needs to rank the page.

export interface Topic {
  slug: string
  label: string
  // Case-insensitive substrings matched against a headline's title/excerpt.
  terms: string[]
  // 2–3 sentence original description shown on the page and used as its meta description.
  intro: string
}

const track = (name: string) =>
  `IBD Wire tracks the latest ${name} news — approvals, clinical-trial results, safety news, and research — aggregated from news and research sources and refreshed twice a day.`

export const TOPICS: Topic[] = [
  // ---- Drugs / therapies (high-intent branded searches) ----
  {
    slug: 'rinvoq',
    label: 'Rinvoq (upadacitinib)',
    terms: ['rinvoq', 'upadacitinib'],
    intro: `Rinvoq (upadacitinib) is an oral JAK inhibitor used in moderately to severely active Crohn's disease and ulcerative colitis. ${track('Rinvoq')}`,
  },
  {
    slug: 'skyrizi',
    label: 'Skyrizi (risankizumab)',
    terms: ['skyrizi', 'risankizumab'],
    intro: `Skyrizi (risankizumab) is an IL-23 inhibitor used to treat Crohn's disease and ulcerative colitis. ${track('Skyrizi')}`,
  },
  {
    slug: 'entyvio',
    label: 'Entyvio (vedolizumab)',
    terms: ['entyvio', 'vedolizumab'],
    intro: `Entyvio (vedolizumab) is a gut-selective integrin inhibitor used in ulcerative colitis and Crohn's disease. ${track('Entyvio')}`,
  },
  {
    slug: 'stelara',
    label: 'Stelara (ustekinumab)',
    terms: ['stelara', 'ustekinumab'],
    intro: `Stelara (ustekinumab) is an IL-12/23 inhibitor used to treat Crohn's disease and ulcerative colitis. ${track('Stelara')}`,
  },
  {
    slug: 'humira',
    label: 'Humira (adalimumab)',
    terms: ['humira', 'adalimumab'],
    intro: `Humira (adalimumab) is an anti-TNF biologic used across inflammatory bowel disease. ${track('Humira and adalimumab')}`,
  },
  {
    slug: 'remicade',
    label: 'Remicade (infliximab)',
    terms: ['remicade', 'infliximab'],
    intro: `Remicade (infliximab) is an anti-TNF biologic used in Crohn's disease and ulcerative colitis. ${track('Remicade and infliximab')}`,
  },
  {
    slug: 'zeposia',
    label: 'Zeposia (ozanimod)',
    terms: ['zeposia', 'ozanimod'],
    intro: `Zeposia (ozanimod) is an oral S1P receptor modulator used in ulcerative colitis. ${track('Zeposia')}`,
  },
  {
    slug: 'velsipity',
    label: 'Velsipity (etrasimod)',
    terms: ['velsipity', 'etrasimod'],
    intro: `Velsipity (etrasimod) is an oral S1P receptor modulator for ulcerative colitis. ${track('Velsipity')}`,
  },
  {
    slug: 'omvoh',
    label: 'Omvoh (mirikizumab)',
    terms: ['omvoh', 'mirikizumab'],
    intro: `Omvoh (mirikizumab) is an IL-23 inhibitor used in inflammatory bowel disease. ${track('Omvoh')}`,
  },
  {
    slug: 'obefazimod',
    label: 'Obefazimod (Abivax)',
    terms: ['obefazimod', 'abivax'],
    intro: `Obefazimod is an investigational oral therapy from Abivax being developed for ulcerative colitis. ${track('obefazimod')}`,
  },
  {
    slug: 'biosimilars',
    label: 'Biosimilars',
    terms: ['biosimilar'],
    intro: `Biosimilars are lower-cost, highly similar versions of biologic medicines used in IBD. ${track('IBD biosimilar')}`,
  },
  {
    slug: 'jak-inhibitors',
    label: 'JAK Inhibitors',
    terms: ['jak inhibitor', 'jak-inhibitor', 'tofacitinib', 'xeljanz', 'upadacitinib'],
    intro: `JAK inhibitors are oral small-molecule drugs used in ulcerative colitis and Crohn's disease. ${track('JAK inhibitor')}`,
  },
  {
    slug: 'biologics',
    label: 'Biologics',
    terms: ['biologic'],
    intro: `Biologics are targeted, antibody-based therapies central to modern IBD treatment. ${track('IBD biologics')}`,
  },

  // ---- Themes ----
  {
    slug: 'clinical-trials',
    label: 'Clinical Trials',
    terms: ['clinical trial', 'phase 2', 'phase 3', 'phase ii', 'phase iii', 'trial results', 'recruiting'],
    intro: `Follow ongoing and upcoming clinical trials for Crohn's disease and ulcerative colitis therapies. ${track('IBD clinical-trial')}`,
  },
  {
    slug: 'fda-approvals',
    label: 'FDA Approvals',
    terms: ['fda', 'approval', 'approved', 'label expansion'],
    intro: `Regulatory decisions and FDA approvals shape which treatments IBD patients can access. ${track('IBD FDA approval')}`,
  },
  {
    slug: 'diet-and-nutrition',
    label: 'Diet & Nutrition',
    terms: ['diet', 'nutrition', 'fodmap', 'probiotic', 'food', 'gluten'],
    intro: `Diet and nutrition are a constant subject of Crohn's disease and ulcerative colitis research and reporting. ${track('IBD diet and nutrition')}`,
  },
  {
    slug: 'surgery-and-ostomy',
    label: 'Surgery & Ostomy',
    terms: ['surgery', 'surgical', 'colectomy', 'resection', 'ostomy', 'stoma', 'j-pouch'],
    intro: `Surgery and ostomy care remain important options for many people living with IBD. ${track('IBD surgery and ostomy')}`,
  },
  {
    slug: 'gut-microbiome',
    label: 'Gut Microbiome',
    terms: ['microbiome', 'gut bacteria', 'fecal', 'microbiota'],
    intro: `The gut microbiome is one of the most active areas of inflammatory bowel disease research. ${track('gut microbiome and IBD')}`,
  },
  {
    slug: 'pediatric-ibd',
    label: 'Pediatric IBD',
    terms: ['pediatric', 'children', 'child', 'kids', 'adolescent'],
    intro: `Pediatric IBD care addresses the unique needs of children and teens with Crohn's disease and colitis. ${track('pediatric IBD')}`,
  },
  {
    slug: 'remission-and-flares',
    label: 'Remission & Flares',
    terms: ['remission', 'flare', 'relapse'],
    intro: `Achieving and maintaining remission — and managing flares — is the central goal of IBD treatment. ${track('IBD remission and flare')}`,
  },
]

export const TOPIC_SLUGS = TOPICS.map((t) => t.slug)

export function topicBySlug(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug)
}
