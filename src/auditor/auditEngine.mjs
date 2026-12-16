import path from 'node:path';
import { collectFrontendFiles, readFrontendText } from './fileCollector.mjs';
import { scanFileContent } from './slopRules.mjs';

function computeGrade(score) {
  if (score === 0) return 'A';
  if (score <= 15) return 'B';
  if (score <= 35) return 'C';
  if (score <= 60) return 'D';
  return 'F';
}

export function auditDirectory(targetPath, options = {}) {
  const strict = Boolean(options.strict);
  const resolved = path.resolve(targetPath);
  const files = collectFrontendFiles(resolved);

  const findings = [];
  let filesScanned = 0;

  for (const filePath of files) {
    const text = readFrontendText(filePath);
    if (text === null) continue;
    filesScanned += 1;
    const relPath = path.relative(resolved, filePath) || path.basename(filePath);
    findings.push(...scanFileContent(text, relPath));
  }

  let high = 0;
  let medium = 0;
  for (const finding of findings) {
    if (finding.severity === 'HIGH') high += 1;
    else medium += 1;
  }

  const slopScore = Math.min(100, high * 14 + medium * 5);
  const passed = strict ? high === 0 && medium === 0 : high === 0;

  return {
    targetDir: resolved,
    filesScanned,
    slopScore,
    grade: computeGrade(slopScore),
    counts: { high, medium },
    findings,
    passed,
  };
}
