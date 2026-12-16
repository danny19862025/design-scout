import dns from 'node:dns/promises';
import net from 'node:net';

const DEFAULT_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 5;
const MAX_HTML_BYTES = 2 * 1024 * 1024;
const MAX_CSS_BYTES = 512 * 1024;
const MAX_STYLESHEETS = 6;
const USER_AGENT = 'DesignScout/1.0 (+https://github.com/design-scout/design-scout)';

function isPrivateIpv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts;
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function isPrivateIp(rawAddress) {
  const addr = rawAddress.toLowerCase().replace(/^\[|\]$/g, '');
  const version = net.isIP(addr);
  if (version === 4) return isPrivateIpv4(addr);
  if (version !== 6) return true;

  if (addr === '::1' || addr === '::') return true;
  if (addr.startsWith('fc') || addr.startsWith('fd')) return true;
  if (addr.startsWith('fe8') || addr.startsWith('fe9') || addr.startsWith('fea') || addr.startsWith('feb')) {
    return true;
  }
  if (addr.startsWith('::ffff:')) {
    const mapped = addr.slice(7);
    if (net.isIP(mapped) === 4) return isPrivateIpv4(mapped);
    const hexMatch = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(mapped);
    if (hexMatch) {
      const hi = parseInt(hexMatch[1], 16);
      const lo = parseInt(hexMatch[2], 16);
      const v4 = `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
      return isPrivateIpv4(v4);
    }
    return true;
  }
  return false;
}

export async function assertSafeUrl(rawUrl, options = {}) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`Invalid URL: "${rawUrl}"`);
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error(`Unsupported URL protocol "${parsed.protocol}". Only http and https are allowed.`);
  }

  if (options.allowLocal) return parsed;

  const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (hostname === 'localhost' || hostname.endsWith('.localhost') || hostname.endsWith('.local')) {
    throw new Error(`Refused private/local host "${hostname}". Pass --allow-local to inspect local dev servers.`);
  }

  if (net.isIP(hostname)) {
    if (isPrivateIp(hostname)) {
      throw new Error(`Refused private/local IP "${hostname}". Pass --allow-local to inspect local dev servers.`);
    }
    return parsed;
  }

  const lookupFn = options.lookup ?? ((host) => dns.lookup(host, { all: true }));
  const records = await lookupFn(hostname);
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error(`Could not resolve DNS for "${hostname}".`);
  }
  for (const record of records) {
    if (isPrivateIp(record.address)) {
      throw new Error(
        `Refused private/local resolved IP "${record.address}" for "${hostname}". Pass --allow-local if intentional.`
      );
    }
  }
  return parsed;
}

async function readBoundedText(response, maxBytes) {
  if (!response.body || typeof response.body.getReader !== 'function') {
    const text = await response.text();
    const truncated = Buffer.byteLength(text, 'utf8') > maxBytes;
    return { text: truncated ? text.slice(0, maxBytes) : text, truncated };
  }

  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  let truncated = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      const overflow = total - maxBytes;
      chunks.push(value.subarray(0, Math.max(0, value.byteLength - overflow)));
      truncated = true;
      await reader.cancel();
      break;
    }
    chunks.push(value);
  }

  const merged = Buffer.concat(chunks.map((c) => Buffer.from(c)));
  return { text: merged.toString('utf8'), truncated };
}

async function fetchWithRedirects(startUrl, options) {
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  let currentUrl = startUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const safeUrl = await assertSafeUrl(currentUrl, options);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    let response;
    try {
      response = await fetchImpl(safeUrl.href, {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          'user-agent': USER_AGENT,
          accept: options.accept ?? 'text/html,application/xhtml+xml,text/css;q=0.9,*/*;q=0.8',
        },
      });
    } finally {
      clearTimeout(timer);
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get('location');
      if (!location) {
        return { response, finalUrl: safeUrl.href };
      }
      currentUrl = new URL(location, safeUrl.href).href;
      continue;
    }
    return { response, finalUrl: safeUrl.href };
  }

  throw new Error(`Exceeded maximum redirect depth (${MAX_REDIRECTS}) for "${startUrl}".`);
}

function detectBotChallenge(status, html) {
  if (status === 401 || status === 403 || status === 429 || status === 503) {
    const lower = html.toLowerCase();
    const hasChallenge =
      lower.includes('cf-browser-verification') ||
      lower.includes('cloudflare') ||
      lower.includes('just a moment') ||
      lower.includes('captcha') ||
      lower.includes('verify you are human');
    return hasChallenge
      ? `HTTP ${status} anti-bot challenge detected; inspect in a visible browser or choose another reference URL.`
      : `HTTP ${status} access blocked by origin; choose another reference URL or inspect via browser.`;
  }
  return null;
}

export async function fetchSiteBundle(rawUrl, options = {}) {
  const { response, finalUrl } = await fetchWithRedirects(rawUrl, options);
  const { text: html, truncated } = await readBoundedText(response, MAX_HTML_BYTES);

  const blockedReason = detectBotChallenge(response.status, html);
  if (blockedReason) {
    return {
      url: rawUrl,
      finalUrl,
      status: response.status,
      blocked: true,
      blockedReason,
      html: '',
      truncated: false,
      stylesheets: [],
    };
  }

  return {
    url: rawUrl,
    finalUrl,
    status: response.status,
    blocked: false,
    blockedReason: null,
    html,
    truncated,
    stylesheets: [],
  };
}

export async function fetchLinkedStylesheets(stylesheetUrls, options = {}) {
  const uniqueUrls = [...new Set(stylesheetUrls)]
    .filter((url) => !url.includes('fonts.googleapis.com'))
    .slice(0, options.maxStylesheets ?? MAX_STYLESHEETS);

  const results = [];
  for (const sheetUrl of uniqueUrls) {
    try {
      const { response, finalUrl } = await fetchWithRedirects(sheetUrl, {
        ...options,
        accept: 'text/css,*/*;q=0.1',
      });
      if (response.status >= 200 && response.status < 300) {
        const { text: css, truncated } = await readBoundedText(response, MAX_CSS_BYTES);
        results.push({ url: finalUrl, css, truncated });
      }
    } catch {
      results.push({ url: sheetUrl, css: '', truncated: false, skipped: true });
    }
  }
  return results;
}
