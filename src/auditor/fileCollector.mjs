import fs from 'node:fs';
import path from 'node:path';

const FRONTEND_EXTENSIONS = new Set([
  '.html',
  '.htm',
  '.css',
  '.scss',
  '.jsx',
  '.tsx',
  '.vue',
  '.svelte',
  '.astro',
]);

const SKIP_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  '.next',
  '.nuxt',
  '.svelte-kit',
  '.astro',
  '.turbo',
  'coverage',
  'vendor',
  '.cache',
]);

const MAX_FILE_BYTES = 1024 * 1024;

function isMinifiedName(fileName) {
  return /\.min\.(?:css|js|html)$/i.test(fileName);
}

function isLikelyBinary(buffer) {
  const sampleLen = Math.min(buffer.length, 512);
  for (let i = 0; i < sampleLen; i += 1) {
    if (buffer[i] === 0) return true;
  }
  return false;
}

export function readFrontendText(filePath) {
  let stat;
  try {
    stat = fs.statSync(filePath);
  } catch {
    return null;
  }
  if (!stat.isFile() || stat.size > MAX_FILE_BYTES) return null;

  let buffer;
  try {
    buffer = fs.readFileSync(filePath);
  } catch {
    return null;
  }
  if (isLikelyBinary(buffer)) return null;
  return buffer.toString('utf8');
}

export function collectFrontendFiles(targetPath) {
  const resolved = path.resolve(targetPath);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Audit path does not exist: "${resolved}"`);
  }

  const stat = fs.statSync(resolved);
  if (stat.isFile()) {
    return [resolved];
  }

  const results = [];
  const stack = [resolved];

  while (stack.length > 0) {
    const current = stack.pop();
    let entries;
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }

    for (const entry of entries) {
      const fullPath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) {
          stack.push(fullPath);
        }
      } else if (entry.isFile()) {
        const ext = path.extname(entry.name).toLowerCase();
        if (FRONTEND_EXTENSIONS.has(ext) && !isMinifiedName(entry.name)) {
          results.push(fullPath);
        }
      }
    }
  }

  return results.sort();
}
