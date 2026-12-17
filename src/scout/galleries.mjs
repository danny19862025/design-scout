export const VALID_CATEGORIES = [
  'saas',
  'ai',
  'devtool',
  'agency',
  'ecommerce',
  'editorial',
  'finance',
  'portfolio',
];

export const VALID_MOODS = [
  'editorial',
  'minimal',
  'swiss',
  'warm',
  'dark-technical',
  'luxury',
];

export const GALLERIES = [
  {
    id: 'godly',
    name: 'Godly',
    url: 'https://godly.website',
    siteOperator: 'godly.website',
    strengths: 'Contemporary SaaS, AI, developer tools, motion choreography, and bold editorial landing pages',
    categories: ['saas', 'ai', 'devtool', 'agency', 'portfolio', 'finance'],
  },
  {
    id: 'instalanding',
    name: 'InstaLanding.ai',
    url: 'https://instalanding.ai',
    siteOperator: 'instalanding.ai',
    catalogUrl: 'https://instalanding.ai/llms.txt',
    strengths: 'Single-file HTML landing pages, design systems, and motion studies with agent-readable /llms.txt and /prompts.json catalog',
    categories: ['saas', 'ai', 'devtool', 'agency', 'ecommerce', 'editorial', 'finance', 'portfolio'],
  },
  {
    id: 'awwwards',
    name: 'Awwwards',
    url: 'https://www.awwwards.com/websites/',
    siteOperator: 'awwwards.com',
    strengths: 'Site of the Day award winners, art direction, spatial layouts, and custom studio typography',
    categories: ['agency', 'portfolio', 'ecommerce', 'editorial', 'ai', 'saas'],
  },
  {
    id: 'siteinspire',
    name: 'SiteInspire',
    url: 'https://www.siteinspire.com',
    siteOperator: 'siteinspire.com',
    strengths: 'Restrained Swiss grids, architectural portfolios, cultural institutions, and timeless layout systems',
    categories: ['editorial', 'portfolio', 'agency', 'ecommerce', 'finance'],
  },
  {
    id: 'minimal-gallery',
    name: 'Minimal Gallery',
    url: 'https://minimal.gallery',
    siteOperator: 'minimal.gallery',
    strengths: 'Calm whitespace, high-restraint typography, refined neutral palettes, and zero visual clutter',
    categories: ['editorial', 'portfolio', 'saas', 'devtool', 'ecommerce'],
  },
  {
    id: 'mobbin',
    name: 'Mobbin',
    url: 'https://mobbin.com',
    siteOperator: 'mobbin.com',
    strengths: 'Production web app UI patterns, dashboards, onboarding flows, settings, and SaaS information hierarchy',
    categories: ['saas', 'ai', 'finance', 'devtool'],
  },
  {
    id: 'lapa-ninja',
    name: 'Lapa Ninja',
    url: 'https://www.lapa.ninja',
    siteOperator: 'lapa.ninja',
    strengths: 'Full-page landing page breakdowns, section cadence, hero composition, and pricing layouts',
    categories: ['saas', 'ai', 'devtool', 'finance', 'ecommerce'],
  },
  {
    id: 'curated-design',
    name: 'Curated.design',
    url: 'https://www.curated.design',
    siteOperator: 'curated.design',
    strengths: 'Hand-picked product marketing sites with modern typography and authentic product previews',
    categories: ['saas', 'ai', 'devtool', 'agency', 'finance'],
  },
  {
    id: 'land-book',
    name: 'Land-book',
    url: 'https://land-book.com',
    siteOperator: 'land-book.com',
    strengths: 'Clean landing pages organized by industry, color polarity, and structural style',
    categories: ['saas', 'ecommerce', 'agency', 'portfolio', 'editorial'],
  },
  {
    id: 'typewolf',
    name: 'Typewolf',
    url: 'https://www.typewolf.com',
    siteOperator: 'typewolf.com',
    strengths: 'Real-world web typography pairings, display/body combinations, and editorial font hierarchy',
    categories: ['editorial', 'portfolio', 'agency', 'ecommerce', 'saas', 'ai', 'devtool', 'finance'],
  },
  {
    id: 'fonts-in-use',
    name: 'Fonts In Use',
    url: 'https://fontsinuse.com',
    siteOperator: 'fontsinuse.com',
    strengths: 'Historic and contemporary graphic design typography systems and authentic type pairings',
    categories: ['editorial', 'portfolio', 'agency', 'ecommerce', 'finance'],
  },
];

export const CATEGORY_HINTS = {
  saas: {
    keywords: ['saas', 'software', 'dashboard', 'workspace', 'crm', 'analytics', 'platform', 'b2b', 'app'],
    defaultMood: 'minimal',
    benchmarkTerms: 'modern SaaS product landing page design',
  },
  ai: {
    keywords: ['ai', 'llm', 'agent', 'copilot', 'neural', 'model', 'voice', 'machine learning'],
    defaultMood: 'editorial',
    benchmarkTerms: 'high-craft AI product website design',
  },
  devtool: {
    keywords: ['dev', 'developer', 'api', 'cli', 'sdk', 'infra', 'observability', 'database', 'cloud', 'code'],
    defaultMood: 'dark-technical',
    benchmarkTerms: 'developer tool documentation and landing page design',
  },
  agency: {
    keywords: ['agency', 'studio', 'design firm', 'consultancy', 'creative'],
    defaultMood: 'swiss',
    benchmarkTerms: 'independent design studio website',
  },
  ecommerce: {
    keywords: ['shop', 'store', 'ecommerce', 'fashion', 'product', 'brand', 'coffee', 'watch', 'furniture'],
    defaultMood: 'warm',
    benchmarkTerms: 'editorial ecommerce brand storefront design',
  },
  editorial: {
    keywords: ['magazine', 'journal', 'blog', 'publication', 'news', 'essay', 'culture', 'museum'],
    defaultMood: 'editorial',
    benchmarkTerms: 'editorial web publication typography grid',
  },
  finance: {
    keywords: ['finance', 'fintech', 'bank', 'payment', 'crypto', 'treasury', 'wealth', 'accounting'],
    defaultMood: 'swiss',
    benchmarkTerms: 'modern fintech institutional web design',
  },
  portfolio: {
    keywords: ['portfolio', 'architect', 'photographer', 'designer', 'personal', 'artist', 'resume'],
    defaultMood: 'minimal',
    benchmarkTerms: 'minimalist creative portfolio website',
  },
};

export const MOOD_DESCRIPTORS = {
  editorial: 'editorial typography calm whitespace',
  minimal: 'minimalist clean layout restraint',
  swiss: 'swiss grid typography structured layout',
  warm: 'warm neutral paper aesthetic tactile',
  'dark-technical': 'precision dark technical interface monochrome',
  luxury: 'luxury high-contrast serif editorial',
};
