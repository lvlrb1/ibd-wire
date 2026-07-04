// News sources. We favor feeds that are explicitly meant for redistribution:
//  - Google News RSS: returns headline + publisher + link (Drudge-style). Licensed for this use.
//  - ScienceDaily RSS: official topic feeds.
//  - PubMed E-utilities: public NIH API for biomedical literature.
//
// Everything here yields HEADLINE + LINK + SHORT SNIPPET only. We never store or
// display full article bodies — we link out to the original publisher.

export type SourceType = 'rss' | 'pubmed'

export interface Source {
  name: string // shown as the "via" label when a feed doesn't provide the real publisher
  type: SourceType
  url: string
  // Optional score boost — trusted/authoritative feeds float higher.
  boost?: number
}

const gnews = (query: string) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-US&gl=US&ceid=US:en`

export const SOURCES: Source[] = [
  // ---- Google News topical searches (headline + real publisher + link) ----
  { name: 'Google News', type: 'rss', url: gnews('"Crohn\'s disease" when:2d'), boost: 2 },
  { name: 'Google News', type: 'rss', url: gnews('"ulcerative colitis" when:2d'), boost: 2 },
  { name: 'Google News', type: 'rss', url: gnews('"inflammatory bowel disease" when:3d'), boost: 1 },
  { name: 'Google News', type: 'rss', url: gnews('(Crohn\'s OR colitis) (FDA OR approval OR biologic) when:7d'), boost: 3 },
  { name: 'Google News', type: 'rss', url: gnews('(Crohn\'s OR "ulcerative colitis") (study OR research OR trial) when:5d'), boost: 2 },

  // ---- ScienceDaily official topic feeds ----
  { name: 'ScienceDaily', type: 'rss', url: "https://www.sciencedaily.com/rss/health_medicine/crohn's_disease.xml", boost: 3 },
  { name: 'ScienceDaily', type: 'rss', url: 'https://www.sciencedaily.com/rss/health_medicine/ulcerative_colitis.xml', boost: 3 },
  { name: 'ScienceDaily', type: 'rss', url: 'https://www.sciencedaily.com/rss/health_medicine/irritable_bowel_syndrome.xml', boost: 1 },

  // ---- News-Medical.net tag feeds: direct links + inline <media:content> images ----
  { name: 'News-Medical', type: 'rss', url: 'https://www.news-medical.net/tag/feed/Crohns-Disease.aspx', boost: 2 },
  { name: 'News-Medical', type: 'rss', url: 'https://www.news-medical.net/tag/feed/Ulcerative-Colitis.aspx', boost: 2 },
  { name: 'News-Medical', type: 'rss', url: 'https://www.news-medical.net/tag/feed/Inflammatory-Bowel-Disease.aspx', boost: 1 },

  // ---- Medical/press feeds ----
  { name: 'Medical Xpress', type: 'rss', url: gnews('site:medicalxpress.com (Crohn\'s OR colitis) when:7d') },
  { name: 'EurekAlert', type: 'rss', url: gnews('site:eurekalert.org (Crohn\'s OR "ulcerative colitis") when:7d'), boost: 2 },

  // ---- PubMed: newest indexed literature (public NIH E-utilities) ----
  { name: 'PubMed', type: 'pubmed', url: "Crohn disease[Title] OR ulcerative colitis[Title]", boost: 2 },
]
