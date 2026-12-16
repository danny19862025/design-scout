import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildScoutPlan } from './scout/queryBuilder.mjs';
import { inspectSite } from './inspector/inspectSite.mjs';
import { auditDirectory } from './auditor/auditEngine.mjs';
import { installDesignScout, uninstallDesignScout } from './installer/installer.mjs';
import { PLATFORM_BY_FLAG } from './installer/platforms.mjs';
import {
  formatAuditReport,
  formatHelp,
  formatInspectReports,
  formatInstallResult,
  formatPlatformsTable,
  formatScoutPlan,
} from './reporter.mjs';

const PACKAGE_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function getPackageVersion() {
  const pkg = JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8'));
  return pkg.version;
}

function requireFlagValue(argv, index, flagName) {
  const next = argv[index + 1];
  if (next === undefined || next === '' || next.startsWith('--')) {
    throw new Error(`Missing value for ${flagName}.`);
  }
  return next;
}

function parseArgs(argv) {
  const positional = [];
  const flags = {
    json: false,
    strict: false,
    allowLocal: false,
    skipLink: false,
    help: false,
    version: false,
    projectDir: null,
    category: null,
    mood: null,
    timeoutSec: null,
    targets: [],
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--json') flags.json = true;
    else if (token === '--strict') flags.strict = true;
    else if (token === '--allow-local') flags.allowLocal = true;
    else if (token === '--skip-link') flags.skipLink = true;
    else if (token === '--help' || token === '-h') flags.help = true;
    else if (token === '--version' || token === '-v') flags.version = true;
    else if (token === '--project') {
      flags.projectDir = requireFlagValue(argv, i, '--project');
      i += 1;
    } else if (token === '--category') {
      flags.category = requireFlagValue(argv, i, '--category');
      i += 1;
    } else if (token === '--mood') {
      flags.mood = requireFlagValue(argv, i, '--mood');
      i += 1;
    } else if (token === '--timeout') {
      const raw = requireFlagValue(argv, i, '--timeout');
      i += 1;
      const parsed = Number(raw);
      if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new Error(`Invalid value "${raw}" for --timeout. Expected a positive number of seconds.`);
      }
      flags.timeoutSec = parsed;
    } else if (PLATFORM_BY_FLAG.has(token)) flags.targets.push(PLATFORM_BY_FLAG.get(token));
    else if (token.startsWith('--')) throw new Error(`Unknown flag: "${token}". Run \`design-scout --help\`.`);
    else positional.push(token);
  }

  return { positional, flags };
}

async function handleInspect(urls, flags, io) {
  if (urls.length === 0) {
    throw new Error('Provide at least one URL to inspect (e.g. `design-scout inspect https://example.com`).');
  }
  const timeoutMs = Number.isFinite(flags.timeoutSec) && flags.timeoutSec > 0
    ? flags.timeoutSec * 1000
    : undefined;

  const reports = [];
  for (const url of urls) {
    try {
      const report = await inspectSite(url, { allowLocal: flags.allowLocal, timeoutMs });
      reports.push(report);
    } catch (err) {
      reports.push({
        ok: false,
        blocked: false,
        url,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  io.writeOut(flags.json ? `${JSON.stringify(reports, null, 2)}\n` : formatInspectReports(reports));
  return reports.some((r) => r.ok) ? 0 : 1;
}

export async function runCli(argv, customIo) {
  const io = customIo ?? {
    writeOut: (text) => process.stdout.write(text),
    writeErr: (text) => process.stderr.write(text),
  };

  try {
    const { positional, flags } = parseArgs(argv);
    if (flags.version) {
      io.writeOut(`${getPackageVersion()}\n`);
      return 0;
    }

    const command = positional[0];
    if (!command || flags.help || command === 'help') {
      io.writeOut(formatHelp());
      return 0;
    }

    if (command === 'platforms') {
      io.writeOut(formatPlatformsTable());
      return 0;
    }

    if (command === 'install') {
      const result = installDesignScout({
        targets: flags.targets.length > 0 ? flags.targets : undefined,
        projectDir: flags.projectDir,
        skipLink: flags.skipLink,
      });
      io.writeOut(flags.json ? `${JSON.stringify(result, null, 2)}\n` : formatInstallResult(result, 'Installed'));
      return 0;
    }

    if (command === 'uninstall') {
      const result = uninstallDesignScout({
        targets: flags.targets.length > 0 ? flags.targets : undefined,
        projectDir: flags.projectDir,
      });
      io.writeOut(flags.json ? `${JSON.stringify(result, null, 2)}\n` : formatInstallResult(result, 'Removed'));
      return 0;
    }

    if (command === 'scout') {
      const topic = positional.slice(1).join(' ');
      const plan = buildScoutPlan({ topic, category: flags.category, mood: flags.mood });
      io.writeOut(flags.json ? `${JSON.stringify(plan, null, 2)}\n` : formatScoutPlan(plan));
      return 0;
    }

    if (command === 'inspect') {
      return await handleInspect(positional.slice(1), flags, io);
    }

    if (command === 'audit') {
      const targetDir = positional[1] ?? '.';
      const report = auditDirectory(targetDir, { strict: flags.strict });
      io.writeOut(flags.json ? `${JSON.stringify(report, null, 2)}\n` : formatAuditReport(report));
      return report.passed ? 0 : 1;
    }

    throw new Error(`Unknown command "${command}". Run \`design-scout --help\`.`);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    io.writeErr(`Error: ${msg}\n`);
    return 1;
  }
}
