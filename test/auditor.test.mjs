import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { auditDirectory } from '../src/auditor/auditEngine.mjs';

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function writeFixture(root, relPath, content) {
  const full = path.join(root, relPath);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
}

test('flags HIGH AI-slop patterns with accurate file and line numbers', () => {
  const dir = makeTempDir('ds-audit-high-');
  try {
    writeFixture(
      dir,
      'src/Hero.tsx',
      [
        'export function Hero() {',
        '  return (',
        '    <section className="relative bg-gradient-to-r from-purple-600 to-cyan-500">',
        '      <div className="absolute blur-3xl rounded-full bg-indigo-500/30" />',
        '      <span className="badge">New ✨</span>',
        '      <h1 className="bg-clip-text text-transparent">🚀 Supercharge your AI-powered workflow!</h1>',
        '    </section>',
        '  );',
        '}',
      ].join('\n')
    );

    const report = auditDirectory(dir);
    assert.equal(report.passed, false);
    assert.ok(report.counts.high >= 5, `expected >= 5 high findings, got ${report.counts.high}`);
    assert.ok(report.slopScore >= 50);

    const ruleIds = new Set(report.findings.map((f) => f.ruleId));
    assert.ok(ruleIds.has('purple-gradient-slop'));
    assert.ok(ruleIds.has('blurred-orb-blob'));
    assert.ok(ruleIds.has('gradient-text-slop'));
    assert.ok(ruleIds.has('sparkle-badge-slop'));
    assert.ok(ruleIds.has('hype-copy-slop'));
    assert.ok(ruleIds.has('emoji-ui-clutter'));

    const hypeFinding = report.findings.find((f) => f.ruleId === 'hype-copy-slop');
    assert.equal(hypeFinding.line, 6);
    assert.equal(hypeFinding.file.replace(/\\/g, '/'), 'src/Hero.tsx');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('flags MEDIUM slop patterns and fails only in strict mode', () => {
  const dir = makeTempDir('ds-audit-med-');
  try {
    writeFixture(
      dir,
      'index.html',
      [
        '<div class="card transition-all">',
        '  <span class="tracking-widest uppercase">Features</span>',
        '  <h2 class="font-black">Pricing</h2>',
        '  <div class="animate-pulse">Card</div>',
        '</div>',
      ].join('\n')
    );

    const normal = auditDirectory(dir, { strict: false });
    assert.equal(normal.counts.high, 0);
    assert.ok(normal.counts.medium >= 3);
    assert.equal(normal.passed, true);

    const strict = auditDirectory(dir, { strict: true });
    assert.equal(strict.passed, false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('passes a clean editorial frontend with score 0 and grade A', () => {
  const dir = makeTempDir('ds-audit-clean-');
  try {
    writeFixture(
      dir,
      'index.html',
      [
        '<main class="mx-auto max-w-6xl px-6 py-24">',
        '  <h1 class="font-serif text-5xl font-normal tracking-tight text-stone-900">Precision telemetry for distributed teams</h1>',
        '  <p class="mt-4 text-base text-stone-600">Inspect production traces in milliseconds without sampling loss.</p>',
        '  <a href="/start" class="mt-8 inline-block rounded-lg bg-stone-900 px-5 py-3 text-sm font-medium text-stone-50 transition-colors">Start free</a>',
        '</main>',
      ].join('\n')
    );

    const report = auditDirectory(dir, { strict: true });
    assert.equal(report.passed, true);
    assert.equal(report.slopScore, 0);
    assert.equal(report.grade, 'A');
    assert.equal(report.findings.length, 0);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('skips node_modules, dist, .next, minified bundles, and binary files safely', () => {
  const dir = makeTempDir('ds-audit-skip-');
  try {
    writeFixture(dir, 'node_modules/pkg/index.jsx', '<h1 className="bg-clip-text">🚀 Supercharge</h1>');
    writeFixture(dir, 'dist/bundle.html', '<h1 class="bg-clip-text">🚀 Supercharge</h1>');
    writeFixture(dir, '.next/page.html', '<h1 class="bg-clip-text">🚀 Supercharge</h1>');
    writeFixture(dir, 'public/app.min.css', '.a{background:linear-gradient(to right,#9333ea,#06b6d4)}');
    fs.mkdirSync(path.join(dir, 'src'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'src', 'binary.html'), Buffer.from([0x00, 0x01, 0x02, 0xff, 0xfe]));
    writeFixture(dir, 'src/clean.html', '<section><h1>Quiet layout</h1></section>');

    const report = auditDirectory(dir, { strict: true });
    assert.equal(report.filesScanned, 1);
    assert.equal(report.passed, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('avoids false positives on single-quoted separate elements, self-closing tags, and same-hue indigo tones', () => {
  const dir = makeTempDir('ds-audit-fp-');
  try {
    writeFixture(
      dir,
      'src/Safe.tsx',
      [
        "export const Safe = () => (",
        "  <div>",
        "    <span className='uppercase'>Pro</span> <span className='tracking-widest'>Plan</span>",
        "    <div className='blur-3xl' /><div className='rounded-full' />",
        "    <span className='dot' /> 🚀",
        "    <div className='bg-gradient-to-b from-indigo-900 to-indigo-950' />",
        "  </div>",
        ");",
      ].join('\n')
    );

    const report = auditDirectory(dir, { strict: true });
    assert.equal(report.findings.length, 0, `unexpected findings: ${JSON.stringify(report.findings)}`);
    assert.equal(report.passed, true);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
