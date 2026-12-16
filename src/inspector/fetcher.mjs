import dns from 'node:dns/promises';
import http from 'node:http';
import https from 'node:https';
import net from 'node:net';

const DEFAULT_TIMEOUT_MS = 10_000;
const MAX_REDIRECTS = 5;
const MAX_HTML_BYTES = 2 * 1024 * 1024;
const MAX_CSS_BYTES = 512 * 1024;
const MAX_STYLESHEETS = 6;
const USER_AGENT = 'DesignScout/1.0 (+https://github.com/danny19862025/design-scout)';

function isPrivateIpv4Octets(a, b, c) {
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 0 && c === 0) return true;
  if (a === 192 && b === 168) return true;
  if (a === 198 && (b === 18 || b === 19)) return true;
  if (a >= 224) return true;
  return false;
}

function isPrivateIpv4(ip) {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
    return true;
  }
  return isPrivateIpv4Octets(parts[0], parts[1], parts[2]);
}

function parseIpv6Hextets(raw) {
  const noZone = raw.split('%')[0].toLowerCase();
  let expanded = noZone;
  const lastColon = expanded.lastIndexOf(':');
  if (lastColon !== -1 && expanded.slice(lastColon + 1).includes('.')) {
    const v4Parts = expanded.slice(lastColon + 1).split('.').map(Number);
    if (v4Parts.length !== 4 || v4Parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) {
      return null;
    }
    const hi = ((v4Parts[0] << 8) | v4Parts[1]).toString(16);
    const lo = ((v4Parts[2] << 8) | v4Parts[3]).toString(16);
    expanded = `${expanded.slice(0, lastColon + 1)}${hi}:${lo}`;
  }

  const halves = expanded.split('::');
  if (halves.length > 2) return null;

  const left = halves[0] ? halves[0].split(':') : [];
  const right = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const missing = 8 - (left.length + right.length);
  if (halves.length === 1 && missing !== 0) return null;
  if (halves.length === 2 && missing < 1) return null;

  const groups = [...left, ...Array(Math.max(0, missing)).fill('0'), ...right];
  if (groups.length !== 8) return null;

  const out = new Uint16Array(8);
  for (let i = 0; i < 8; i += 1) {
    if (!/^[0-9a-f]{1,4}$/.test(groups[i])) return null;
    out[i] = parseInt(groups[i], 16);
  }
  return out;
}

function isPrivateIpv6(addr) {
  const h = parseIpv6Hextets(addr);
  if (!h) return true;

  const allZeroPrefix6 = h[0] === 0 && h[1] === 0 && h[2] === 0 && h[3] === 0 && h[4] === 0 && h[5] === 0;
  if (allZeroPrefix6) {
    if (h[6] === 0 && (h[7] === 0 || h[7] === 1)) return true;
    return isPrivateIpv4Octets(h[6] >> 8, h[6] & 255, h[7] >> 8);
  }

  const isV4Mapped = h[0] === 0 && h[1] === 0 && h[2] === 0 && h[3] === 0 && h[4] === 0 && h[5] === 0xffff;
  const isV4Translated = h[0] === 0 && h[1] === 0 && h[2] === 0 && h[3] === 0 && h[4] === 0xffff && h[5] === 0;
  const isNat64 = h[0] === 0x0064 && h[1] === 0xff9b && h[2] === 0 && h[3] === 0 && h[4] === 0 && h[5] === 0;
  if (isV4Mapped || isV4Translated || isNat64) {
    return isPrivateIpv4Octets(h[6] >> 8, h[6] & 255, h[7] >> 8);
  }

  if (h[0] === 0x0064 && h[1] === 0xff9b && h[2] === 0x0001) return true;
  if (h[0] === 0x2002) {
    return isPrivateIpv4Octets(h[1] >> 8, h[1] & 255, h[2] >> 8);
  }

  if ((h[0] & 0xfe00) === 0xfc00) return true;
  if ((h[0] & 0xffc0) === 0xfe80) return true;
  if ((h[0] & 0xffc0) === 0xfec0) return true;
  if ((h[0] & 0xff00) === 0xff00) return true;
  return false;
}

export function isPrivateIp(rawAddress) {
  const addr = rawAddress.toLowerCase().replace(/^\[|\]$/g, '');
  const version = net.isIP(addr.split('%')[0]);
  if (version === 4) return isPrivateIpv4(addr);
  if (version === 6) return isPrivateIpv6(addr);
  return true;
}

async function resolveAndValidateHost(hostname, options = {}) {
  const cleanHost = hostname.toLowerCase().replace(/^\[|\]$/g, '').replace(/\.+$/, '');
  if (!options.allowLocal) {
    if (cleanHost === 'localhost' || cleanHost.endsWith('.localhost') || cleanHost.endsWith('.local')) {
      throw new Error(`Refused private/local host "${cleanHost}". Pass --allow-local to inspect local dev servers.`);
    }
  }

  const ipVersion = net.isIP(cleanHost.split('%')[0]);
  if (ipVersion) {
    if (!options.allowLocal && isPrivateIp(cleanHost)) {
      throw new Error(`Refused private/local IP "${cleanHost}". Pass --allow-local to inspect local dev servers.`);
    }
    return { address: cleanHost, family: ipVersion };
  }

  const lookupFn = options.lookup ?? ((host) => dns.lookup(host, { all: true }));
  const records = await lookupFn(cleanHost);
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error(`Could not resolve DNS for "${cleanHost}".`);
  }
  for (const record of records) {
    if (!options.allowLocal && isPrivateIp(record.address)) {
      throw new Error(
        `Refused private/local resolved IP "${record.address}" for "${cleanHost}". Pass --allow-local if intentional.`
      );
    }
  }
  return records[0];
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

  if (!options.allowLocal) {
    await resolveAndValidateHost(parsed.hostname, options);
  }
  return parsed;
}

function requestPinned(safeUrl, resolved, headers, maxBytes, timeoutMs) {
  return new Promise((resolve, reject) => {
    const isHttps = safeUrl.protocol === 'https:';
    const transport = isHttps ? https : http;
    const rawHost = safeUrl.hostname.replace(/^\[|\]$/g, '');
    const port = safeUrl.port ? Number(safeUrl.port) : isHttps ? 443 : 80;
    let settled = false;
    let req;
    let resRef = null;

    const fail = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      if (resRef) resRef.destroy();
      if (req) req.destroy();
      reject(err);
    };

    const timer = setTimeout(() => {
      fail(new Error(`Request timed out after ${timeoutMs}ms for "${safeUrl.href}".`));
    }, timeoutMs);

    const requestOptions = {
      protocol: safeUrl.protocol,
      hostname: rawHost,
      port,
      path: `${safeUrl.pathname}${safeUrl.search}`,
      method: 'GET',
      headers,
      lookup: (_host, opts, cb) => {
        if (opts && opts.all) {
          cb(null, [{ address: resolved.address, family: resolved.family }]);
        } else {
          cb(null, resolved.address, resolved.family);
        }
      },
    };
    if (isHttps && !net.isIP(rawHost)) {
      requestOptions.servername = rawHost;
    }

    req = transport.request(requestOptions, (res) => {
      resRef = res;
      const status = res.statusCode ?? 0;
      const location = typeof res.headers.location === 'string' ? res.headers.location : null;

      if (status >= 300 && status < 400) {
        res.resume();
        res.destroy();
        if (!settled) {
          settled = true;
          clearTimeout(timer);
          resolve({ status, location, text: '', truncated: false });
        }
        return;
      }

      const chunks = [];
      let total = 0;
      let truncated = false;

      res.on('data', (chunk) => {
        if (settled) return;
        total += chunk.length;
        if (total > maxBytes) {
          const overflow = total - maxBytes;
          chunks.push(chunk.subarray(0, Math.max(0, chunk.length - overflow)));
          truncated = true;
          res.destroy();
          settled = true;
          clearTimeout(timer);
          resolve({ status, location, text: Buffer.concat(chunks).toString('utf8'), truncated });
          return;
        }
        chunks.push(chunk);
      });

      res.on('end', () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({ status, location, text: Buffer.concat(chunks).toString('utf8'), truncated });
      });

      res.on('error', (err) => {
        if (!settled) fail(err);
      });
    });

    req.on('error', (err) => fail(err));
    req.end();
  });
}

async function requestViaFetchImpl(fetchImpl, safeUrl, headers, maxBytes, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response = null;

  try {
    response = await fetchImpl(safeUrl.href, {
      method: 'GET',
      redirect: 'manual',
      signal: controller.signal,
      headers,
    });
    const status = response.status;
    const location = response.headers.get('location');
    if (status >= 300 && status < 400) {
      await response.body?.cancel().catch(() => {});
      return { status, location, text: '', truncated: false };
    }

    if (!response.body || typeof response.body.getReader !== 'function') {
      const text = await response.text();
      const buf = Buffer.from(text, 'utf8');
      const truncated = buf.length > maxBytes;
      return { status, location, text: truncated ? buf.subarray(0, maxBytes).toString('utf8') : text, truncated };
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
        await reader.cancel().catch(() => {});
        break;
      }
      chunks.push(value);
    }
    return { status, location, text: Buffer.concat(chunks.map((c) => Buffer.from(c))).toString('utf8'), truncated };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBoundedWithRedirects(startUrl, maxBytes, options) {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const headers = {
    'user-agent': USER_AGENT,
    accept: options.accept ?? 'text/html,application/xhtml+xml,text/css;q=0.9,*/*;q=0.8',
  };
  let currentUrl = startUrl;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const parsed = new URL(currentUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      throw new Error(`Unsupported URL protocol "${parsed.protocol}". Only http and https are allowed.`);
    }
    const resolved = await resolveAndValidateHost(parsed.hostname, options);
    const result = options.fetchImpl
      ? await requestViaFetchImpl(options.fetchImpl, parsed, headers, maxBytes, timeoutMs)
      : await requestPinned(parsed, resolved, headers, maxBytes, timeoutMs);

    if (result.status >= 300 && result.status < 400 && result.location) {
      currentUrl = new URL(result.location, parsed.href).href;
      continue;
    }
    return { ...result, finalUrl: parsed.href };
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
  const { status, text: html, truncated, finalUrl } = await fetchBoundedWithRedirects(
    rawUrl,
    MAX_HTML_BYTES,
    options
  );

  const blockedReason = detectBotChallenge(status, html);
  if (blockedReason) {
    return {
      url: rawUrl,
      finalUrl,
      status,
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
    status,
    blocked: false,
    blockedReason: null,
    html,
    truncated,
    stylesheets: [],
  };
}

export async function fetchLinkedStylesheets(stylesheetUrls, options = {}) {
  const uniqueUrls = [...new Set(stylesheetUrls)]
    .filter((url) => {
      try {
        return new URL(url).hostname !== 'fonts.googleapis.com';
      } catch {
        return false;
      }
    })
    .slice(0, options.maxStylesheets ?? MAX_STYLESHEETS);

  const results = [];
  for (const sheetUrl of uniqueUrls) {
    try {
      const { status, text: css, truncated, finalUrl } = await fetchBoundedWithRedirects(
        sheetUrl,
        MAX_CSS_BYTES,
        { ...options, accept: 'text/css,*/*;q=0.1' }
      );
      if (status >= 200 && status < 300) {
        results.push({ url: finalUrl, css, truncated });
      }
    } catch {
      results.push({ url: sheetUrl, css: '', truncated: false, skipped: true });
    }
  }
  return results;
}
