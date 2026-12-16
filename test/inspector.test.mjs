import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { assertSafeUrl, fetchSiteBundle } from '../src/inspector/fetcher.mjs';
import { inspectSite } from '../src/inspector/inspectSite.mjs';

function startFixtureServer(routes) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const handler = routes[req.url];
      if (!handler) {
        res.writeHead(404, { 'content-type': 'text/plain' });
        res.end('Not found');
        return;
      }
      handler(req, res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${port}`,
        close: () =>
          new Promise((r) => {
            server.closeAllConnections?.();
            server.close(r);
          }),
      });
    });
  });
}

test('assertSafeUrl blocks non-http schemes, loopback, private IPv4, link-local, and IPv6-mapped IPv4', async () => {
  await assert.rejects(() => assertSafeUrl('file:///etc/passwd'), /http|https/i);
  await assert.rejects(() => assertSafeUrl('http://127.0.0.1:8080/'), /private|local/i);
  await assert.rejects(() => assertSafeUrl('http://10.0.0.5/internal'), /private|local/i);
  await assert.rejects(() => assertSafeUrl('http://169.254.169.254/latest/meta-data/'), /private|local/i);
  await assert.rejects(() => assertSafeUrl('http://[::ffff:127.0.0.1]/'), /private|local/i);

  const fakeLookup = async () => [{ address: '192.168.1.42', family: 4 }];
  await assert.rejects(
    () => assertSafeUrl('https://sneaky.example.com/', { lookup: fakeLookup }),
    /private|local/i
  );

  const allowed = await assertSafeUrl('http://127.0.0.1:3000/', { allowLocal: true });
  assert.equal(allowed.hostname, '127.0.0.1');
});

test('assertSafeUrl blocks non-canonical IPv6, embedded IPv4 IPv6, reserved IPv4, trailing dot local, and allows fe8::1', async () => {
  await assert.rejects(() => assertSafeUrl('http://[::127.0.0.1]/'), /private|local/i);
  await assert.rejects(() => assertSafeUrl('http://[64:ff9b::127.0.0.1]/'), /private|local/i);
  await assert.rejects(() => assertSafeUrl('http://[2002:7f00:0001::]/'), /private|local/i);
  await assert.rejects(() => assertSafeUrl('http://224.0.0.1/'), /private|local/i);
  await assert.rejects(() => assertSafeUrl('http://198.18.0.1/'), /private|local/i);
  await assert.rejects(() => assertSafeUrl('http://mybox.local./'), /private|local/i);

  const nonCanonicalLookup = async () => [{ address: '0:0:0:0:0:ffff:127.0.0.1', family: 6 }];
  await assert.rejects(
    () => assertSafeUrl('https://noncanon.example/', { lookup: nonCanonicalLookup }),
    /private|local/i
  );

  const publicV6 = await assertSafeUrl('http://[fe8::1]/');
  assert.equal(publicV6.hostname, '[fe8::1]');
});

test('inspectSite enforces timeout across stalled response bodies and decodes &amp; in Google Fonts links', async () => {
  const srv = await startFixtureServer({
    '/stall': (_req, res) => {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.write('<html><body>partial');
    },
    '/amp-fonts': (_req, res) => {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end(
        '<html><head>' +
          '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400&amp;family=Newsreader:wght@400;500&amp;display=swap" />' +
          '<meta name="description" content="Linear meta test" />' +
          '</head><body><h1>Fonts</h1></body></html>'
      );
    },
  });

  try {
    await assert.rejects(
      () => inspectSite(`${srv.baseUrl}/stall`, { allowLocal: true, timeoutMs: 120 }),
      /abort|timed out|timeout/i
    );

    const report = await inspectSite(`${srv.baseUrl}/amp-fonts`, { allowLocal: true });
    assert.equal(report.ok, true);
    assert.deepEqual(report.typography.googleFonts, ['Inter', 'Newsreader']);
    assert.equal(report.description, 'Linear meta test');

    const { port } = new URL(srv.baseUrl);
    const hostnameReport = await inspectSite(`http://fixture.test:${port}/amp-fonts`, {
      allowLocal: true,
      lookup: async () => [{ address: '127.0.0.1', family: 4 }],
    });
    assert.equal(hostnameReport.ok, true);
    assert.deepEqual(hostnameReport.typography.googleFonts, ['Inter', 'Newsreader']);
  } finally {
    await srv.close();
  }
});

test('fetchSiteBundle blocks HTTP redirects pointing to loopback when allowLocal is false', async () => {
  const srv = await startFixtureServer({
    '/redirect': (_req, res) => {
      res.writeHead(302, { location: 'http://127.0.0.1:9999/secret' });
      res.end();
    },
  });

  try {
    let calls = 0;
    const fakeLookup = async () => {
      calls += 1;
      return [{ address: calls === 1 ? '93.184.216.34' : '127.0.0.1', family: 4 }];
    };
    const fakeFetch = async (url) => {
      if (String(url).includes('public.example')) {
        return new Response('', {
          status: 302,
          headers: { location: 'http://127.0.0.1:9999/secret' },
        });
      }
      throw new Error('should not fetch blocked redirect target');
    };

    await assert.rejects(
      () => fetchSiteBundle('https://public.example/redirect', { lookup: fakeLookup, fetchImpl: fakeFetch }),
      /private|local/i
    );
  } finally {
    await srv.close();
  }
});

test('inspectSite extracts typography, CSS variables, colors, radii, shadows, structure, and libraries from live fixture', async () => {
  const srv = await startFixtureServer({
    '/': (_req, res) => {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(`<!doctype html>
      <html lang="en">
        <head>
          <title>Atelier North — Architectural Systems</title>
          <meta name="description" content="Editorial studio building precision architectural web systems." />
          <meta name="theme-color" content="#f5f3ef" />
          <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@400;500&display=swap" />
          <link rel="stylesheet" href="/styles/main.css" />
          <script src="https://cdn.example.com/gsap.min.js"></script>
        </head>
        <body>
          <header>
            <nav>
              <a href="/work">Work</a>
              <a href="/studio">Studio</a>
              <a href="/journal">Journal</a>
              <a href="/contact">Contact</a>
            </nav>
          </header>
          <main>
            <section class="hero">
              <h1>Architecture for quiet digital products</h1>
              <p>Built with tactile surfaces and Swiss precision.</p>
            </section>
            <section class="cases">
              <h2>Selected Case Studies</h2>
            </section>
            <section class="notes">
              <h2>Journal</h2>
            </section>
          </main>
          <footer><p>Atelier North</p></footer>
        </body>
      </html>`);
    },
    '/styles/main.css': (_req, res) => {
      res.writeHead(200, { 'content-type': 'text/css; charset=utf-8' });
      res.end(`
        :root {
          --bg-canvas: #f5f3ef;
          --bg-surface: #ece8e1;
          --ink-primary: #181715;
          --accent-clay: #9e472a;
          --radius-card: 12px;
        }
        body {
          background-color: #f5f3ef;
          color: #181715;
          font-family: "Plus Jakarta Sans", sans-serif;
          font-size: 16px;
          line-height: 1.55;
        }
        h1 {
          font-family: "Instrument Serif", serif;
          font-size: clamp(2.5rem, 5vw, 4.5rem);
          letter-spacing: -0.025em;
          font-weight: 400;
        }
        .container {
          max-width: 1280px;
          display: grid;
          border-radius: 12px;
          box-shadow: 0 1px 2px rgba(24, 23, 21, 0.06);
          transition: color 220ms cubic-bezier(0.22, 1, 0.36, 1);
        }
      `);
    },
  });

  try {
    const report = await inspectSite(`${srv.baseUrl}/`, { allowLocal: true });
    assert.equal(report.ok, true);
    assert.equal(report.blocked, false);
    assert.equal(report.title, 'Atelier North — Architectural Systems');
    assert.equal(report.polarity, 'light');
    assert.ok(report.typography.googleFonts.includes('Instrument Serif'));
    assert.ok(report.typography.googleFonts.includes('Plus Jakarta Sans'));
    assert.ok(report.typography.usesClamp);
    assert.equal(report.colors.customProperties['--bg-canvas'], '#f5f3ef');
    assert.equal(report.colors.customProperties['--accent-clay'], '#9e472a');
    assert.equal(report.structure.navLinkCount, 4);
    assert.equal(report.structure.sectionCount, 3);
    assert.ok(report.layout.maxWidths.includes('1280px'));
    assert.ok(report.layout.radii.includes('12px'));
    assert.ok(report.motion.libraries.includes('GSAP'));
  } finally {
    await srv.close();
  }
});

test('inspectSite reports HTTP 403 and Cloudflare challenges cleanly as blocked', async () => {
  const srv = await startFixtureServer({
    '/forbidden': (_req, res) => {
      res.writeHead(403, { 'content-type': 'text/html' });
      res.end('<html><head><title>Just a moment...</title></head><body>cf-browser-verification</body></html>');
    },
    '/malformed': (_req, res) => {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end('<html><head><style>body { color: #111; @@@ broken {{{</style></head><body><h1>Still works</h1></body></html>');
    },
  });

  try {
    const blocked = await inspectSite(`${srv.baseUrl}/forbidden`, { allowLocal: true });
    assert.equal(blocked.ok, false);
    assert.equal(blocked.blocked, true);
    assert.equal(blocked.status, 403);
    assert.match(blocked.blockedReason, /403|bot|challenge/i);

    const malformed = await inspectSite(`${srv.baseUrl}/malformed`, { allowLocal: true });
    assert.equal(malformed.ok, true);
    assert.ok(malformed.colors.topColors.some((c) => c.value === '#111111' || c.value === '#111'));
  } finally {
    await srv.close();
  }
});
