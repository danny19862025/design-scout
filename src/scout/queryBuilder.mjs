import {
  CATEGORY_HINTS,
  GALLERIES,
  MOOD_DESCRIPTORS,
  VALID_CATEGORIES,
  VALID_MOODS,
} from './galleries.mjs';

function inferCategory(topic) {
  const lower = topic.toLowerCase();
  let bestCategory = 'saas';
  let bestScore = 0;

  for (const [category, info] of Object.entries(CATEGORY_HINTS)) {
    let score = 0;
    for (const kw of info.keywords) {
      if (lower.includes(kw)) {
        score += kw === category ? 3 : 1;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestCategory = category;
    }
  }
  return bestCategory;
}

function extractCoreTerms(topic) {
  const stopWords = new Set([
    'a', 'an', 'the', 'for', 'with', 'and', 'or', 'of', 'to', 'in', 'on', 'that', 'is', 'website', 'site', 'page',
  ]);
  const tokens = topic
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stopWords.has(word));
  return tokens.slice(0, 4).join(' ') || topic.trim();
}

function selectGalleries(category) {
  const matching = GALLERIES.filter((g) => g.categories.includes(category));
  return matching.slice(0, 7).map((g) => ({
    name: g.name,
    url: g.url,
    ...(g.catalogUrl ? { catalogUrl: g.catalogUrl } : {}),
    why: g.strengths,
  }));
}

export function buildScoutPlan(options = {}) {
  const rawTopic = typeof options.topic === 'string' ? options.topic.trim() : '';
  if (!rawTopic) {
    throw new Error('A non-empty topic is required (e.g. `design-scout scout "developer observability platform"`).');
  }

  const category = options.category ? String(options.category).toLowerCase() : inferCategory(rawTopic);
  if (!VALID_CATEGORIES.includes(category)) {
    throw new Error(`Invalid category "${category}". Valid categories: ${VALID_CATEGORIES.join(', ')}`);
  }

  const mood = options.mood
    ? String(options.mood).toLowerCase()
    : CATEGORY_HINTS[category].defaultMood;
  if (!VALID_MOODS.includes(mood)) {
    throw new Error(`Invalid mood "${mood}". Valid moods: ${VALID_MOODS.join(', ')}`);
  }

  const coreTerms = extractCoreTerms(rawTopic);
  const moodTerms = MOOD_DESCRIPTORS[mood];
  const benchmark = CATEGORY_HINTS[category].benchmarkTerms;

  const queries = [
    {
      source: 'Godly',
      purpose: 'Contemporary high-craft layouts & motion references',
      query: `site:godly.website ${coreTerms} ${category}`,
    },
    {
      source: 'InstaLanding.ai',
      purpose: 'Single-file HTML landing pages, design systems & motion studies (catalog: https://instalanding.ai/llms.txt)',
      query: `site:instalanding.ai ${coreTerms} ${mood}`,
    },
    {
      source: 'Awwwards',
      purpose: 'Award-winning art direction & studio craft',
      query: `site:awwwards.com/sites ${coreTerms} ${mood}`,
    },
    {
      source: 'SiteInspire',
      purpose: 'Restrained grid systems & architectural pacing',
      query: `site:siteinspire.com ${coreTerms} ${moodTerms.split(' ')[0]}`,
    },
    {
      source: 'Minimal Gallery',
      purpose: 'High-restraint whitespace, neutrals, and quiet chrome',
      query: `site:minimal.gallery ${category} ${coreTerms}`,
    },
    {
      source: 'Typewolf',
      purpose: 'Authentic real-world web typography pairings',
      query: `site:typewolf.com ${mood} font pairing ${category}`,
    },
    {
      source: 'Category Leaders',
      purpose: 'Direct real-world product benchmarks outside galleries',
      query: `best ${benchmark} "${coreTerms}" design breakdown`,
    },
  ];

  if (category === 'saas' || category === 'ai' || category === 'devtool' || category === 'finance') {
    queries.push({
      source: 'Mobbin / Lapa Ninja',
      purpose: 'Product UI density, hero preview, and pricing section craft',
      query: `(site:lapa.ninja OR site:curated.design) ${coreTerms} landing page`,
    });
  } else {
    queries.push({
      source: 'Fonts In Use',
      purpose: 'Editorial display typography & graphic print-inspired pacing',
      query: `site:fontsinuse.com ${coreTerms} ${mood}`,
    });
  }

  return {
    topic: rawTopic,
    category,
    mood,
    queries,
    galleries: selectGalleries(category),
  };
}
