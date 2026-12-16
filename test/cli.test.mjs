import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { runCli } from '../src/cli.mjs';

function createCaptureIo() {
  let stdout = '';
  let stderr = '';
  return {
    io: {
      writeOut: (chunk) => {
        stdout += chunk;
      },
      writeErr: (chunk) => {
        stderr += chunk;
      },
    },
    getOut: () => stdout,
    getErr: () => stderr,
  };
}

test('CLI prints help and lists all 11 platforms', async () => {
  const helpCap = createCaptureIo();
  const helpCode = await runCli(['--help'], helpCap.io);
  assert.equal(helpCode, 0);
  assert.match(helpCap.getOut(), /design-scout/i);
  assert.match(helpCap.getOut(), /inspect/i);
  assert.match(helpCap.getOut(), /audit/i);

  const platCap = createCaptureIo();
  const platCode = await runCli(['platforms'], platCap.io);
  assert.equal(platCode, 0);
  for (const flag of ['--claude', '--antigravity', '--codex', '--grok', '--gemini', '--cursor', '--windsurf', '--copilot', '--opencode', '--cline', '--agents']) {
    assert.ok(platCap.getOut().includes(flag), `missing ${flag}`);
  }
});

test('CLI scout returns valid JSON query plan', async () => {
  const cap = createCaptureIo();
  const code = await runCli(['scout', 'SaaS analytics platform', '--category', 'saas', '--json'], cap.io);
  assert.equal(code, 0);
  const parsed = JSON.parse(cap.getOut());
  assert.equal(parsed.category, 'saas');
  assert.ok(parsed.queries.length >= 6);
});

test('CLI audit returns exit code 1 on sloppy fixture and 0 on clean fixture', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-cli-audit-'));
  try {
    const sloppyDir = path.join(dir, 'sloppy');
    const cleanDir = path.join(dir, 'clean');
    fs.mkdirSync(sloppyDir, { recursive: true });
    fs.mkdirSync(cleanDir, { recursive: true });

    fs.writeFileSync(
      path.join(sloppyDir, 'index.html'),
      '<h1 class="bg-clip-text">🚀 Supercharge your workflow!</h1>',
      'utf8'
    );
    fs.writeFileSync(
      path.join(cleanDir, 'index.html'),
      '<main><h1>Quiet product telemetry</h1></main>',
      'utf8'
    );

    const sloppyCap = createCaptureIo();
    const sloppyCode = await runCli(['audit', sloppyDir, '--json'], sloppyCap.io);
    assert.equal(sloppyCode, 1);
    const sloppyJson = JSON.parse(sloppyCap.getOut());
    assert.equal(sloppyJson.passed, false);
    assert.ok(sloppyJson.counts.high >= 2);

    const cleanCap = createCaptureIo();
    const cleanCode = await runCli(['audit', cleanDir, '--strict', '--json'], cleanCap.io);
    assert.equal(cleanCode, 0);
    const cleanJson = JSON.parse(cleanCap.getOut());
    assert.equal(cleanJson.passed, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('CLI inspect extracts live DNA from local fixture with --allow-local --json', async () => {
  const server = http.createServer((_req, res) => {
    res.writeHead(200, { 'content-type': 'text/html' });
    res.end('<html><head><title>Fixture Studio</title><style>body{background:#121212;color:#f5f5f5;font-family:"Satoshi",sans-serif;}</style></head><body><h1>Studio</h1></body></html>');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();

  try {
    const cap = createCaptureIo();
    const code = await runCli(
      ['inspect', `http://127.0.0.1:${port}/`, '--allow-local', '--json'],
      cap.io
    );
    assert.equal(code, 0);
    const results = JSON.parse(cap.getOut());
    assert.equal(results.length, 1);
    assert.equal(results[0].ok, true);
    assert.equal(results[0].title, 'Fixture Studio');
    assert.equal(results[0].polarity, 'dark');
  } finally {
    await new Promise((r) => server.close(r));
  }
});

test('CLI install and uninstall work end-to-end with real repo SKILL.md and references/', async () => {
  const tmpProject = fs.mkdtempSync(path.join(os.tmpdir(), 'ds-cli-inst-'));
  try {
    const instCap = createCaptureIo();
    const instCode = await runCli(
      ['install', '--claude', '--antigravity', '--project', tmpProject, '--skip-link'],
      instCap.io
    );
    assert.equal(instCode, 0);
    assert.ok(fs.existsSync(path.join(tmpProject, '.claude', 'skills', 'design-scout', 'SKILL.md')));
    assert.ok(fs.existsSync(path.join(tmpProject, '.claude', 'skills', 'design-scout', 'references', 'galleries.md')));
    assert.ok(fs.existsSync(path.join(tmpProject, '.agents', 'plugins', 'design-scout', 'plugin.json')));

    const uninstCap = createCaptureIo();
    const uninstCode = await runCli(
      ['uninstall', '--claude', '--antigravity', '--project', tmpProject],
      uninstCap.io
    );
    assert.equal(uninstCode, 0);
    assert.equal(fs.existsSync(path.join(tmpProject, '.claude', 'skills', 'design-scout')), false);
    assert.equal(fs.existsSync(path.join(tmpProject, '.agents', 'plugins', 'design-scout')), false);
  } finally {
    fs.rmSync(tmpProject, { recursive: true, force: true });
  }
});

test('CLI rejects missing flag values and invalid --timeout values cleanly', async () => {
  for (const args of [
    ['uninstall', '--project'],
    ['install', '--project', '--claude'],
    ['scout', 'saas', '--category'],
    ['scout', 'saas', '--mood', '--json'],
    ['inspect', 'https://example.com', '--timeout'],
    ['inspect', 'https://example.com', '--timeout', '-5'],
    ['inspect', 'https://example.com', '--timeout', 'abc'],
  ]) {
    const cap = createCaptureIo();
    const code = await runCli(args, cap.io);
    assert.equal(code, 1, `expected exit 1 for ${args.join(' ')}`);
    assert.match(cap.getErr(), /Error:/);
  }
});
