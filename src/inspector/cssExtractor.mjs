function normalizeHex(raw) {
  const hex = raw.toLowerCase();
  if (hex.length === 4) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`;
  }
  return hex;
}

function incrementMap(map, key) {
  map.set(key, (map.get(key) ?? 0) + 1);
}

function topEntries(map, limit) {
  return [...map.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([value, count]) => ({ value, count }));
}

function extractCustomProperties(css) {
  const props = {};
  const regex = /(--[a-z0-9-_]+)\s*:\s*([^;}{]+);/gi;
  for (const match of css.matchAll(regex)) {
    const name = match[1].trim();
    const val = match[2].trim().replace(/\s+/g, ' ');
    if (val.length <= 80 && Object.keys(props).length < 40) {
      props[name] = val;
    }
  }
  return props;
}

function extractColors(css) {
  const counts = new Map();
  const hexRegex = /#[0-9a-f]{3,8}\b/gi;
  for (const match of css.matchAll(hexRegex)) {
    const raw = match[0];
    if (raw.length === 4 || raw.length === 7) {
      incrementMap(counts, normalizeHex(raw));
    }
  }

  const funcRegex = /\b(?:rgba?|hsla?|oklch|oklab)\([^)]{3,50}\)/gi;
  for (const match of css.matchAll(funcRegex)) {
    const clean = match[0].replace(/\s+/g, ' ').toLowerCase();
    incrementMap(counts, clean);
  }
  return topEntries(counts, 16);
}

function extractFonts(css) {
  const families = new Set();
  const fontFaces = new Set();

  for (const match of css.matchAll(/font-family\s*:\s*([^;}{]+)/gi)) {
    const stack = match[1]
      .split(',')
      .map((item) => item.trim().replace(/^["']|["']$/g, ''))
      .filter((item) => item && !/^(inherit|initial|unset|var\()/i.test(item));
    if (stack.length > 0) {
      families.add(stack[0]);
    }
  }

  for (const match of css.matchAll(/@font-face\s*\{([^}]+)\}/gi)) {
    const fam = /font-family\s*:\s*["']?([^;"'\n]+)["']?/i.exec(match[1]);
    if (fam) fontFaces.add(fam[1].trim());
  }

  return {
    fonts: [...families].slice(0, 12),
    fontFaces: [...fontFaces].slice(0, 12),
  };
}

function extractValues(css, propertyName, limit = 10) {
  const counts = new Map();
  const regex = new RegExp(`\\b${propertyName}\\s*:\\s*([^;}{]+)`, 'gi');
  for (const match of css.matchAll(regex)) {
    const val = match[1].trim().replace(/\s+/g, ' ');
    if (val && val.length <= 70 && !/^(none|inherit|initial|auto|0)$/i.test(val)) {
      incrementMap(counts, val);
    }
  }
  return topEntries(counts, limit).map((e) => e.value);
}

export function extractCssDna(cssBlocks) {
  const combined = cssBlocks.join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
  const customProperties = extractCustomProperties(combined);
  const topColors = extractColors(combined);
  const { fonts, fontFaces } = extractFonts(combined);

  const typeSizes = extractValues(combined, 'font-size', 12);
  const letterSpacings = extractValues(combined, 'letter-spacing', 8);
  const radii = extractValues(combined, 'border-radius', 10);
  const shadows = extractValues(combined, 'box-shadow', 8);
  const maxWidths = extractValues(combined, 'max-width', 8);
  const transitions = extractValues(combined, 'transition', 8);

  const usesClamp = /\bclamp\s*\(/i.test(combined);
  const gridCount = (combined.match(/display\s*:\s*grid\b/gi) ?? []).length;
  const flexCount = (combined.match(/display\s*:\s*flex\b/gi) ?? []).length;
  const gradientCount = (combined.match(/\b(?:linear|radial|conic)-gradient\s*\(/gi) ?? []).length;
  const keyframeCount = (combined.match(/@keyframes\s+[a-z0-9-_]+/gi) ?? []).length;

  return {
    customProperties,
    topColors,
    fonts,
    fontFaces,
    typeSizes,
    letterSpacings,
    usesClamp,
    radii,
    shadows,
    maxWidths,
    gridCount,
    flexCount,
    gradientCount,
    transitions,
    keyframeCount,
  };
}
