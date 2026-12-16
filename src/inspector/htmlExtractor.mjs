function decodeEntities(text) {
  return text
    .replace(/&#x26;|&#38;|&amp;/gi, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripTags(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ' '));
}

function extractMetaMap(html) {
  const meta = new Map();
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = match[0];
    const keyMatch = /\b(?:name|property)=["']([^"']+)["']/i.exec(tag);
    const valMatch = /\bcontent=["']([^"']+)["']/i.exec(tag);
    if (keyMatch && valMatch) {
      const key = keyMatch[1].toLowerCase().trim();
      if (!meta.has(key)) {
        meta.set(key, decodeEntities(valMatch[1]));
      }
    }
  }
  return meta;
}

function parseGoogleFontsUrl(href) {
  const families = [];
  try {
    const parsed = new URL(href);
    const familyParams = parsed.searchParams.getAll('family');
    for (const raw of familyParams) {
      const clean = raw.split(':')[0].replace(/\+/g, ' ').trim();
      if (clean) families.push(clean);
    }
  } catch {
    return families;
  }
  return families;
}

function extractStylesheetLinks(html, baseUrl) {
  const stylesheetUrls = [];
  const googleFonts = new Set();

  for (const match of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = match[0];
    if (!/rel=["'][^"']*stylesheet[^"']*["']/i.test(tag)) continue;
    const hrefMatch = /href=["']([^"']+)["']/i.exec(tag);
    if (!hrefMatch) continue;

    try {
      const decodedHref = decodeEntities(hrefMatch[1]);
      const resolved = new URL(decodedHref, baseUrl);
      stylesheetUrls.push(resolved.href);
      if (resolved.hostname === 'fonts.googleapis.com') {
        for (const fam of parseGoogleFontsUrl(resolved.href)) {
          googleFonts.add(fam);
        }
      }
    } catch {
      continue;
    }
  }

  return { stylesheetUrls, googleFonts: [...googleFonts] };
}

function detectLibraries(html) {
  const libs = [];
  const checks = [
    ['GSAP', /\bgsap(?:\.min)?\.js|ScrollTrigger/i],
    ['Framer Motion', /framer-motion/i],
    ['Lenis Smooth Scroll', /\blenis(?:\.min)?\.js|lenis-smooth/i],
    ['Three.js', /\bthree(?:\.min|\.module)?\.js/i],
    ['Tailwind CSS', /tailwindcss|class=["'][^"']*(?:max-w-|grid-cols-|bg-zinc-|text-slate-)/i],
    ['Next.js', /__NEXT_DATA__|\/_next\/static\//i],
    ['Webflow', /data-wf-site|webflow\.com/i],
    ['Framer', /framerusercontent\.com|data-framer-/i],
  ];
  for (const [label, regex] of checks) {
    if (regex.test(html)) libs.push(label);
  }
  return libs;
}

export function extractHtmlDna(html, baseUrl) {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch ? decodeEntities(titleMatch[1]) : null;
  const metaMap = extractMetaMap(html);
  const description = metaMap.get('description') ?? metaMap.get('og:description') ?? null;
  const themeColor = metaMap.get('theme-color') ?? null;

  const { stylesheetUrls, googleFonts } = extractStylesheetLinks(html, baseUrl);

  const inlineStyles = [];
  for (const match of html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
    if (match[1].trim()) inlineStyles.push(match[1]);
  }

  const navMatch = /<nav\b[^>]*>([\s\S]*?)<\/nav>/i.exec(html);
  const navLinkCount = navMatch ? (navMatch[1].match(/<a\b/gi) ?? []).length : 0;

  const headings = [];
  for (const match of html.matchAll(/<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = stripTags(match[2]);
    if (text && headings.length < 12) {
      headings.push({ level: match[1].toLowerCase(), text: text.slice(0, 120) });
    }
  }

  const sectionCount = (html.match(/<section\b/gi) ?? []).length;
  const landmarks = ['header', 'nav', 'main', 'article', 'aside', 'footer'].filter((tag) =>
    new RegExp(`<${tag}\\b`, 'i').test(html)
  );

  return {
    title,
    description,
    themeColor,
    googleFonts,
    stylesheetUrls,
    navLinkCount,
    headings,
    sectionCount,
    landmarks,
    libraries: detectLibraries(html),
    inlineStyles,
  };
}
