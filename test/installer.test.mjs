import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ALL_PLATFORM_IDS, PLATFORMS } from '../src/installer/platforms.mjs';
import { installDesignScout, uninstallDesignScout } from '../src/installer/installer.mjs';

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function makeFixtureSkillDir(root) {
  const skillDir = path.join(root, 'fixture-skill');
  const refsDir = path.join(skillDir, 'references');
  fs.mkdirSync(refsDir, { recursive: true });
  fs.writeFileSync(
    path.join(skillDir, 'SKILL.md'),
    '---\nname: design-scout\ndescription: Use when redesigning UI\n---\n\nRun `{{CLI_CMD}} scout "saas"`\n',
    'utf8'
  );
  fs.writeFileSync(path.join(refsDir, 'galleries.md'), '# Galleries\n', 'utf8');
  fs.writeFileSync(path.join(refsDir, 'slop-rubric.md'), '# Slop Rubric\n', 'utf8');
  fs.writeFileSync(path.join(refsDir, 'synthesis-playbook.md'), '# Synthesis\n', 'utf8');
  return skillDir;
}

test('defines all 11 supported platforms', () => {
  assert.equal(PLATFORMS.length, 11);
  for (const id of [
    'claude', 'antigravity', 'codex', 'grok', 'gemini',
    'cursor', 'windsurf', 'copilot', 'opencode', 'cline', 'agents',
  ]) {
    assert.ok(ALL_PLATFORM_IDS.includes(id), `missing platform ${id}`);
  }
});

test('installs all 11 platforms globally with SKILL.md, references/, rules, commands, and Antigravity plugin.json', () => {
  const tmp = makeTempDir('ds-inst-global-');
  const homeDir = path.join(tmp, 'home');
  const skillDir = makeFixtureSkillDir(tmp);
  fs.mkdirSync(homeDir, { recursive: true });

  try {
    const res = installDesignScout({
      homeDir,
      skillDir,
      binPath: '/fake/bin/design-scout.mjs',
      skipLink: true,
    });
    assert.ok(res.installed.length >= 20);

    const antigravityPlugin = path.join(homeDir, '.gemini', 'config', 'plugins', 'design-scout', 'plugin.json');
    assert.ok(fs.existsSync(antigravityPlugin));
    const parsed = JSON.parse(fs.readFileSync(antigravityPlugin, 'utf8'));
    assert.equal(parsed.name, 'design-scout');

    const skillTargets = [
      path.join(homeDir, '.claude', 'skills', 'design-scout'),
      path.join(homeDir, '.gemini', 'config', 'plugins', 'design-scout', 'skills', 'design-scout'),
      path.join(homeDir, '.codex', 'skills', 'design-scout'),
      path.join(homeDir, '.grok', 'skills', 'design-scout'),
      path.join(homeDir, '.gemini', 'skills', 'design-scout'),
      path.join(homeDir, '.cursor', 'skills', 'design-scout'),
      path.join(homeDir, '.windsurf', 'skills', 'design-scout'),
      path.join(homeDir, '.copilot', 'skills', 'design-scout'),
      path.join(homeDir, '.config', 'opencode', 'skills', 'design-scout'),
      path.join(homeDir, '.cline', 'skills', 'design-scout'),
      path.join(homeDir, '.agents', 'skills', 'design-scout'),
    ];

    for (const dir of skillTargets) {
      const skillFile = path.join(dir, 'SKILL.md');
      assert.ok(fs.existsSync(skillFile), `missing ${skillFile}`);
      assert.ok(fs.readFileSync(skillFile, 'utf8').includes('node "/fake/bin/design-scout.mjs"'));
      assert.ok(fs.existsSync(path.join(dir, 'references', 'galleries.md')));
      assert.ok(fs.existsSync(path.join(dir, 'references', 'slop-rubric.md')));
      assert.ok(fs.existsSync(path.join(dir, 'references', 'synthesis-playbook.md')));
    }

    assert.ok(fs.existsSync(path.join(homeDir, '.claude', 'commands', 'design-scout.md')));
    assert.ok(fs.existsSync(path.join(homeDir, '.cursor', 'rules', 'design-scout.mdc')));
    assert.ok(fs.existsSync(path.join(homeDir, 'Documents', 'Cline', 'Rules', 'design-scout.md')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('installs project-scoped artifacts for all 11 platforms under --project', () => {
  const tmp = makeTempDir('ds-inst-project-');
  const projectDir = path.join(tmp, 'repo');
  const skillDir = makeFixtureSkillDir(tmp);
  fs.mkdirSync(projectDir, { recursive: true });

  try {
    installDesignScout({ projectDir, skillDir, skipLink: true });

    assert.ok(fs.existsSync(path.join(projectDir, '.claude', 'commands', 'design-scout.md')));
    assert.ok(fs.existsSync(path.join(projectDir, '.agents', 'plugins', 'design-scout', 'plugin.json')));
    assert.ok(fs.existsSync(path.join(projectDir, '.github', 'prompts', 'design-scout.prompt.md')));
    assert.ok(fs.existsSync(path.join(projectDir, '.github', 'instructions', 'design-scout.instructions.md')));
    assert.ok(fs.existsSync(path.join(projectDir, '.windsurf', 'workflows', 'design-scout.md')));
    assert.ok(fs.existsSync(path.join(projectDir, '.clinerules', 'workflows', 'design-scout.md')));
    assert.ok(fs.existsSync(path.join(projectDir, '.roo', 'commands', 'design-scout.md')));
    assert.ok(fs.existsSync(path.join(projectDir, 'AGENTS.md')));

    const skillText = fs.readFileSync(path.join(projectDir, '.agents', 'skills', 'design-scout', 'SKILL.md'), 'utf8');
    assert.ok(skillText.includes('design-scout scout "saas"'));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('preserves existing user notes and CRLF endings across repeated install and clean uninstall', () => {
  const tmp = makeTempDir('ds-inst-preserve-');
  const homeDir = path.join(tmp, 'home');
  const skillDir = makeFixtureSkillDir(tmp);
  const claudeMd = path.join(homeDir, '.claude', 'CLAUDE.md');
  fs.mkdirSync(path.dirname(claudeMd), { recursive: true });
  const originalContent = '# My Personal Claude Rules\r\n\r\nKeep commits small.\r\n';
  fs.writeFileSync(claudeMd, originalContent, 'utf8');

  try {
    installDesignScout({ targets: ['claude'], homeDir, skillDir, skipLink: true });
    installDesignScout({ targets: ['claude'], homeDir, skillDir, skipLink: true });

    const afterInstall = fs.readFileSync(claudeMd, 'utf8');
    assert.equal((afterInstall.match(/<!-- design-scout:start -->/g) ?? []).length, 1);
    assert.ok(afterInstall.startsWith('# My Personal Claude Rules\r\n\r\nKeep commits small.'));

    const removed = uninstallDesignScout({ targets: ['claude'], homeDir });
    assert.ok(removed.removed.length >= 3);

    const afterUninstall = fs.readFileSync(claudeMd, 'utf8');
    assert.equal(afterUninstall, originalContent);
    assert.equal(fs.existsSync(path.join(homeDir, '.claude', 'skills', 'design-scout')), false);
    assert.equal(fs.existsSync(path.join(homeDir, '.claude', 'commands', 'design-scout.md')), false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('rejects unknown platform targets', () => {
  assert.throws(
    () => installDesignScout({ targets: ['unknown-tool'], skipLink: true }),
    /Unknown install target/i
  );
});

test('refuses to corrupt file when an orphaned design-scout marker exists', () => {
  const tmp = makeTempDir('ds-inst-orphan-');
  const homeDir = path.join(tmp, 'home');
  const skillDir = makeFixtureSkillDir(tmp);
  const claudeMd = path.join(homeDir, '.claude', 'CLAUDE.md');
  fs.mkdirSync(path.dirname(claudeMd), { recursive: true });
  const broken = '# User Notes\n<!-- design-scout:start -->\nImportant custom rules\n';
  fs.writeFileSync(claudeMd, broken, 'utf8');

  try {
    assert.throws(
      () => installDesignScout({ targets: ['claude'], homeDir, skillDir, skipLink: true }),
      /malformed|unmatched|marker/i
    );
    assert.equal(fs.readFileSync(claudeMd, 'utf8'), broken);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
