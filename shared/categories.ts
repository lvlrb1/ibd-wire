// Categories are shared by the crawler (to classify), the pages (to display),
// and SEO (sitemap/nav). Keep slugs URL-safe and stable.

export interface Category {
  slug: string
  label: string
  // Keywords used to auto-classify an article by its title/excerpt.
  keywords: string[]
  // Short human description used on category pages for SEO copy.
  blurb: string
}

export const CATEGORIES: Category[] = [
  {
    slug: 'research',
    label: 'Research & Studies',
    keywords: ['study', 'researchers', 'trial results', 'findings', 'university', 'journal', 'meta-analysis', 'cohort', 'biomarker', 'microbiome', 'gut bacteria'],
    blurb: 'The latest peer-reviewed research and scientific studies on Crohn’s disease and ulcerative colitis.',
  },
  {
    slug: 'treatments',
    label: 'Treatments & Drugs',
    keywords: ['biologic', 'infliximab', 'adalimumab', 'humira', 'remicade', 'stelara', 'entyvio', 'rinvoq', 'skyrizi', 'jak inhibitor', 'ustekinumab', 'vedolizumab', 'upadacitinib', 'mesalamine', 'steroid', 'immunosuppressant', 'therapy', 'treatment', 'medication', 'drug'],
    blurb: 'News on biologics, JAK inhibitors, and emerging therapies for inflammatory bowel disease.',
  },
  {
    slug: 'fda-approvals',
    label: 'FDA & Approvals',
    keywords: ['fda', 'approval', 'approved', 'ema', 'regulatory', 'green light', 'clears', 'authorization', 'label expansion'],
    blurb: 'Regulatory decisions, FDA approvals, and drug label changes affecting IBD patients.',
  },
  {
    slug: 'clinical-trials',
    label: 'Clinical Trials',
    keywords: ['clinical trial', 'phase 1', 'phase 2', 'phase 3', 'phase i', 'phase ii', 'phase iii', 'recruiting', 'enrollment', 'endpoint', 'placebo'],
    blurb: 'Ongoing and upcoming clinical trials for Crohn’s disease and ulcerative colitis treatments.',
  },
  {
    slug: 'diet-nutrition',
    label: 'Diet & Nutrition',
    keywords: ['diet', 'nutrition', 'food', 'eating', 'fiber', 'probiotic', 'supplement', 'vitamin', 'gluten', 'fodmap', 'enteral', 'recipe', 'meal'],
    blurb: 'News and research on diet, nutrition, and food in Crohn’s disease and ulcerative colitis.',
  },
  {
    slug: 'living-with-ibd',
    label: 'Living With IBD',
    keywords: ['living with', 'patient', 'mental health', 'quality of life', 'ostomy', 'stoma', 'fatigue', 'flare', 'remission', 'lifestyle', 'exercise', 'story', 'advocacy', 'awareness'],
    blurb: 'Patient stories and news about daily life, mental health, and wellbeing with inflammatory bowel disease.',
  },
  {
    slug: 'general',
    label: 'General News',
    keywords: [],
    blurb: 'General news and updates about Crohn’s disease and ulcerative colitis.',
  },
]

export const CATEGORY_SLUGS = CATEGORIES.map((c) => c.slug)

export function categoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug)
}
