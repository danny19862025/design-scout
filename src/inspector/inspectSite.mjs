import { fetchLinkedStylesheets, fetchSiteBundle } from './fetcher.mjs';
import { extractHtmlDna } from './htmlExtractor.mjs';
import { extractCssDna } from './cssExtractor.mjs';

function hexLuminance(hex) {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) return null;
  const num = parseInt(match[1], 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function estimatePolarity(themeColor, cssDna, rawCss) {
  if (themeColor) {
    const normalized = themeColor.length === 4
      ? `#${themeColor[1]}${themeColor[1]}${themeColor[2]}${themeColor[2]}${themeColor[3]}${themeColor[3]}`
      : themeColor;
    const lum = hexLuminance(normalized);
    if (lum !== null) return lum < 0.4 ? 'dark' : 'light';
  }

  const bodyBg = /body\s*\{[^}]*background(?:-color)?\s*:\s*(#[0-9a-f]{3,6})/i.exec(rawCss);
  if (bodyBg) {
    const raw = bodyBg[1];
    const norm = raw.length === 4 ? `#${raw[1]}${raw[1]}${raw[2]}${raw[2]}${raw[3]}${raw[3]}` : raw;
    const lum = hexLuminance(norm);
    if (lum !== null) return lum < 0.4 ? 'dark' : 'light';
  }

  for (const [key, value] of Object.entries(cssDna.customProperties)) {
    if (/bg|background|canvas|surface/i.test(key)) {
      const lum = hexLuminance(value);
      if (lum !== null) return lum < 0.4 ? 'dark' : 'light';
    }
  }
  return 'unknown';
}

export async function inspectSite(url, options = {}) {
  const bundle = await fetchSiteBundle(url, options);
  if (bundle.blocked) {
    return {
      ok: false,
      url: bundle.url,
      finalUrl: bundle.finalUrl,
      status: bundle.status,
      blocked: true,
      blockedReason: bundle.blockedReason,
    };
  }

  if (bundle.status < 200 || bundle.status >= 300) {
    return {
      ok: false,
      url: bundle.url,
      finalUrl: bundle.finalUrl,
      status: bundle.status,
      blocked: false,
      blockedReason: `Unexpected HTTP status ${bundle.status}`,
    };
  }

  const htmlDna = extractHtmlDna(bundle.html, bundle.finalUrl);
  const fetchedSheets = await fetchLinkedStylesheets(htmlDna.stylesheetUrls, options);
  const cssBlocks = [
    ...htmlDna.inlineStyles,
    ...fetchedSheets.map((sheet) => sheet.css).filter(Boolean),
  ];
  const cssDna = extractCssDna(cssBlocks);
  const polarity = estimatePolarity(htmlDna.themeColor, cssDna, cssBlocks.join('\n'));

  return {
    ok: true,
    blocked: false,
    url: bundle.url,
    finalUrl: bundle.finalUrl,
    status: bundle.status,
    title: htmlDna.title,
    description: htmlDna.description,
    polarity,
    stylesheetsAnalyzed: fetchedSheets.filter((s) => s.css).length + htmlDna.inlineStyles.length,
    typography: {
      googleFonts: htmlDna.googleFonts,
      fontFamilies: cssDna.fonts,
      fontFaces: cssDna.fontFaces,
      typeSizes: cssDna.typeSizes,
      letterSpacings: cssDna.letterSpacings,
      usesClamp: cssDna.usesClamp,
    },
    colors: {
      themeColor: htmlDna.themeColor,
      customProperties: cssDna.customProperties,
      topColors: cssDna.topColors,
      gradientCount: cssDna.gradientCount,
    },
    layout: {
      maxWidths: cssDna.maxWidths,
      radii: cssDna.radii,
      shadows: cssDna.shadows,
      gridCount: cssDna.gridCount,
      flexCount: cssDna.flexCount,
    },
    structure: {
      navLinkCount: htmlDna.navLinkCount,
      sectionCount: htmlDna.sectionCount,
      landmarks: htmlDna.landmarks,
      headings: htmlDna.headings,
    },
    motion: {
      libraries: htmlDna.libraries,
      transitions: cssDna.transitions,
      keyframeCount: cssDna.keyframeCount,
    },
  };
}
