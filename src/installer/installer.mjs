import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { ALL_PLATFORM_IDS, PLATFORM_BY_ID } from './platforms.mjs';

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const TEMPLATES_DIR = path.join(PACKAGE_ROOT, 'templates');
const DEFAULT_SKILL_DIR = path.join(PACKAGE_ROOT, 'skills', 'design-scout');
const START_MARKER = '<!-- design-scout:start -->';
const END_MARKER = '<!-- design-scout:end -->';

function writeFileEnsured(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, content, 'utf8');
}

function upsertManagedBlock(filePath, blockBody) {
  if (!fs.existsSync(filePath)) {
    const normalized = blockBody.trimEnd().replace(/\r?\n/g, '\n');
    const inner = `${START_MARKER}\n${normalized}\n${END_MARKER}`;
    writeFileEnsured(filePath, `${inner}\n`);
    return;
  }

  const existing = fs.readFileSync(filePath, 'utf8');
  const eol = existing.includes('\r\n') ? '\r\n' : '\n';
  const normalizedBody = blockBody.trimEnd().replace(/\r?\n/g, eol);
  const inner = `${START_MARKER}${eol}${normalizedBody}${eol}${END_MARKER}`;

  const startIdx = existing.indexOf(START_MARKER);
  const endIdx = existing.indexOf(END_MARKER);

  if ((startIdx !== -1) !== (endIdx !== -1) || (startIdx !== -1 && endIdx <= startIdx)) {
    throw new Error(
      `Malformed or unmatched design-scout managed marker in "${filePath}". Repair the file manually before re-running install.`
    );
  }

  if (startIdx !== -1 && endIdx !== -1) {
    const updated =
      existing.slice(0, startIdx) +
      inner +
      existing.slice(endIdx + END_MARKER.length);
    fs.writeFileSync(filePath, updated, 'utf8');
    return;
  }

  const sep = existing.length === 0 ? '' : existing.endsWith('\n') ? eol : `${eol}${eol}`;
  fs.writeFileSync(filePath, `${existing}${sep}${inner}${eol}`, 'utf8');
}

function removeManagedBlock(filePath) {
  if (!fs.existsSync(filePath)) return false;

  const existing = fs.readFileSync(filePath, 'utf8');
  const startIdx = existing.indexOf(START_MARKER);
  const endIdx = existing.indexOf(END_MARKER);
  if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) return false;

  const eol = existing.includes('\r\n') ? '\r\n' : '\n';
  const before = existing.slice(0, startIdx).replace(/(?:\r?\n){1,2}$/, '');
  const after = existing.slice(endIdx + END_MARKER.length).replace(/^\r?\n/, '');

  let remaining;
  if (before && after) {
    remaining = `${before}${eol}${eol}${after}`;
  } else if (before) {
    remaining = `${before}${eol}`;
  } else {
    remaining = after;
  }

  if (!remaining.trim()) {
    fs.unlinkSync(filePath);
  } else {
    fs.writeFileSync(filePath, remaining, 'utf8');
  }
  return true;
}

function copyDirectoryContents(srcDir, destDir, installedSet) {
  if (!fs.existsSync(srcDir)) return;
  fs.mkdirSync(destDir, { recursive: true });
  for (const entry of fs.readdirSync(srcDir, { withFileTypes: true })) {
    const srcPath = path.join(srcDir, entry.name);
    const destPath = path.join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyDirectoryContents(srcPath, destPath, installedSet);
    } else if (entry.isFile()) {
      fs.copyFileSync(srcPath, destPath);
      installedSet.add(destPath);
    }
  }
}

function installSkillBundle(targetSkillDir, sourceSkillDir, skillText, installedSet) {
  const skillFile = path.join(targetSkillDir, 'SKILL.md');
  writeFileEnsured(skillFile, skillText);
  installedSet.add(skillFile);

  const refsSrc = path.join(sourceSkillDir, 'references');
  if (fs.existsSync(refsSrc)) {
    copyDirectoryContents(refsSrc, path.join(targetSkillDir, 'references'), installedSet);
  }
}

function tryNpmLink(warnings) {
  try {
    if (process.platform === 'win32') {
      execFileSync(process.env.ComSpec || 'cmd.exe', ['/d', '/s', '/c', 'npm', 'link'], {
        cwd: PACKAGE_ROOT,
        stdio: 'ignore',
      });
    } else {
      execFileSync('npm', ['link'], { cwd: PACKAGE_ROOT, stdio: 'ignore' });
    }
  } catch {
    warnings.push('Could not run `npm link` globally; installed skills still work via direct Node path.');
  }
}

function resolveTargets(targets) {
  const list = targets ?? ALL_PLATFORM_IDS;
  const resolved = [];
  for (const id of list) {
    const platform = PLATFORM_BY_ID.get(id);
    if (!platform) {
      throw new Error(`Unknown install target: "${id}". Valid targets: ${ALL_PLATFORM_IDS.join(', ')}`);
    }
    if (!resolved.includes(platform)) resolved.push(platform);
  }
  return resolved;
}

export function installDesignScout(options = {}) {
  const platforms = resolveTargets(options.targets);
  const projectDir = options.projectDir ? path.resolve(options.projectDir) : null;
  const homeDir = options.homeDir ? path.resolve(options.homeDir) : os.homedir();
  const binPath = options.binPath ?? path.join(PACKAGE_ROOT, 'bin', 'design-scout.mjs');
  const sourceSkillDir = options.skillDir ? path.resolve(options.skillDir) : DEFAULT_SKILL_DIR;

  const cliCmd = projectDir ? 'design-scout' : `node "${binPath}"`;
  const rulesText = fs.readFileSync(path.join(TEMPLATES_DIR, 'rules-design-craft.md'), 'utf8');
  const rawSkill = fs.readFileSync(path.join(sourceSkillDir, 'SKILL.md'), 'utf8');
  const skillText = rawSkill.replaceAll('{{CLI_CMD}}', cliCmd);

  const installedSet = new Set();
  const warnings = [];

  for (const platform of platforms) {
    const { install } = platform.plan({ homeDir, projectDir, rulesText, skillText });
    for (const action of install) {
      if (action.op === 'block') {
        upsertManagedBlock(action.path, action.content);
        installedSet.add(action.path);
      } else if (action.op === 'write') {
        writeFileEnsured(action.path, action.content);
        installedSet.add(action.path);
      } else if (action.op === 'skillDir') {
        installSkillBundle(action.path, sourceSkillDir, action.skillText, installedSet);
      }
    }
  }

  if (!projectDir && !options.skipLink) {
    tryNpmLink(warnings);
  }

  return { installed: [...installedSet], warnings };
}

export function uninstallDesignScout(options = {}) {
  const platforms = resolveTargets(options.targets);
  const projectDir = options.projectDir ? path.resolve(options.projectDir) : null;
  const homeDir = options.homeDir ? path.resolve(options.homeDir) : os.homedir();

  const removedSet = new Set();

  for (const platform of platforms) {
    const { uninstall } = platform.plan({ homeDir, projectDir, rulesText: '', skillText: '' });
    for (const action of uninstall) {
      if (action.op === 'block') {
        if (removeManagedBlock(action.path)) {
          removedSet.add(`${action.path} (managed block)`);
        }
      } else if (action.op === 'dir') {
        if (fs.existsSync(action.path)) {
          fs.rmSync(action.path, { recursive: true, force: true });
          removedSet.add(action.path);
        }
      } else if (action.op === 'file') {
        if (fs.existsSync(action.path)) {
          fs.unlinkSync(action.path);
          removedSet.add(action.path);
        }
      }
    }
  }

  return { removed: [...removedSet] };
}
