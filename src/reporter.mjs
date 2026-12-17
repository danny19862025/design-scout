import { PLATFORMS } from './installer/platforms.mjs';

export function formatHelp() {
  return [
    'DesignScout — Deep live internet design scouting, DNA extraction, AI-slop auditing, and 11-platform skill installer',
    '',
    'Usage:',
    '  design-scout install [platform flags] [--project <dir>] [--skip-link]',
    '  design-scout uninstall [platform flags] [--project <dir>]',
    '  design-scout platforms',
    '  design-scout scout "<topic>" [--category <cat>] [--mood <mood>] [--json]',
    '  design-scout inspect <url> [<url2> ...] [--allow-local] [--timeout <sec>] [--json]',
    '  design-scout audit [dir] [--strict] [--json]',
    '',
    'Platform flags (omit to target all 11 platforms):',
    '  --claude --antigravity --codex --grok --gemini --cursor --windsurf --copilot --opencode --cline --agents',
    '',
    'Global flags:',
    '  --json       Machine-readable JSON output',
    '  --version    Show CLI version',
    '  --help, -h   Show this help message',
    '',
  ].join('\n');
}

export function formatPlatformsTable() {
  const lines = ['Supported AI Platforms (11 targets):', ''];
  for (const p of PLATFORMS) {
    lines.push(`  ${p.flag.padEnd(14)} ${p.label.padEnd(19)} ${p.summary}`);
  }
  lines.push('');
  return `${lines.join('\n')}\n`;
}

export function formatScoutPlan(plan) {
  const lines = [
    `# DesignScout Research Plan`,
    `Topic: ${plan.topic}`,
    `Category: ${plan.category} | Mood: ${plan.mood}`,
    '',
    '## Live Web Search Queries',
  ];
  for (let i = 0; i < plan.queries.length; i += 1) {
    const q = plan.queries[i];
    lines.push(`${i + 1}. [${q.source}] ${q.query}`);
    lines.push(`   Purpose: ${q.purpose}`);
  }
  lines.push('', '## Priority Curated Galleries');
  for (const g of plan.galleries) {
    const catalogSuffix = g.catalogUrl ? ` | catalog: ${g.catalogUrl}` : '';
    lines.push(`- ${g.name} (${g.url}${catalogSuffix}) — ${g.why}`);
  }
  lines.push('');
  return `${lines.join('\n')}\n`;
}

function formatSingleInspect(report) {
  if (!report.ok) {
    const kind = report.blocked ? 'BLOCKED' : 'ERROR';
    return [
      `## [${kind}] ${report.url}`,
      `Status: ${report.status ?? 'n/a'}`,
      `Reason: ${report.blockedReason ?? report.error ?? 'Unknown error'}`,
      '',
    ].join('\n');
  }

  const propEntries = Object.entries(report.colors.customProperties).slice(0, 12);
  const topColorStr = report.colors.topColors
    .slice(0, 10)
    .map((c) => `${c.value} (${c.count})`)
    .join(', ');

  const lines = [
    `## ${report.title || report.finalUrl}`,
    `URL: ${report.finalUrl}`,
    `Polarity: ${report.polarity} | Stylesheets analyzed: ${report.stylesheetsAnalyzed}`,
    '',
    '### Typography',
    `- Google Fonts: ${report.typography.googleFonts.join(', ') || 'none detected'}`,
    `- CSS Font Families: ${report.typography.fontFamilies.join(', ') || 'none detected'}`,
    `- @font-face: ${report.typography.fontFaces.join(', ') || 'none detected'}`,
    `- Type Sizes: ${report.typography.typeSizes.slice(0, 8).join(', ') || 'none detected'}`,
    `- Uses clamp(): ${report.typography.usesClamp ? 'yes' : 'no'}`,
    '',
    '### Color System',
    `- Theme Color: ${report.colors.themeColor || 'none'}`,
    `- Top Colors: ${topColorStr || 'none detected'}`,
    `- Gradients: ${report.colors.gradientCount}`,
  ];

  if (propEntries.length > 0) {
    lines.push('- CSS Custom Properties:');
    for (const [k, v] of propEntries) {
      lines.push(`  ${k}: ${v}`);
    }
  }

  lines.push(
    '',
    '### Layout & Structure',
    `- Max Widths: ${report.layout.maxWidths.join(', ') || 'none detected'}`,
    `- Border Radii: ${report.layout.radii.join(', ') || 'none detected'}`,
    `- Shadows: ${report.layout.shadows.length} unique declarations`,
    `- Grid / Flex counts: ${report.layout.gridCount} grid / ${report.layout.flexCount} flex`,
    `- Nav Links: ${report.structure.navLinkCount} | Sections: ${report.structure.sectionCount} | Landmarks: ${report.structure.landmarks.join(', ') || 'none'}`,
    '',
    '### Motion & Stack',
    `- Libraries: ${report.motion.libraries.join(', ') || 'none detected'}`,
    `- Keyframes: ${report.motion.keyframeCount}`,
    `- Transitions: ${report.motion.transitions.slice(0, 5).join(' | ') || 'none detected'}`,
    ''
  );
  return lines.join('\n');
}

export function formatInspectReports(reports) {
  return `# DesignScout Reference DNA Brief\n\n${reports.map(formatSingleInspect).join('\n')}`;
}

export function formatAuditReport(report) {
  const status = report.passed ? 'PASS' : 'FAIL';
  const lines = [
    `# DesignScout AI-Slop Audit [${status}]`,
    `Target: ${report.targetDir}`,
    `Files scanned: ${report.filesScanned} | Slop Score: ${report.slopScore}/100 (Grade ${report.grade})`,
    `Findings: ${report.counts.high} HIGH, ${report.counts.medium} MEDIUM`,
    '',
  ];

  if (report.findings.length === 0) {
    lines.push('No AI-slop tells detected.');
  } else {
    for (const f of report.findings) {
      lines.push(`[${f.severity}] ${f.file}:${f.line} (${f.ruleId})`);
      lines.push(`  ${f.message}`);
      lines.push(`  > ${f.snippet}`);
    }
  }
  lines.push('');
  return `${lines.join('\n')}\n`;
}

export function formatInstallResult(result, actionLabel) {
  const items = actionLabel === 'Installed' ? result.installed : result.removed;
  const lines = [`${actionLabel} ${items.length} item(s):`];
  for (const item of items) {
    lines.push(`  - ${item}`);
  }
  if (result.warnings && result.warnings.length > 0) {
    lines.push('', 'Warnings:');
    for (const w of result.warnings) {
      lines.push(`  ! ${w}`);
    }
  }
  lines.push('');
  return `${lines.join('\n')}\n`;
}
