import path from 'node:path';

function normalizeLf(text) {
  return text.replace(/\r?\n/g, '\n');
}

function stripFrontmatter(markdown) {
  return normalizeLf(markdown).replace(/^---\n[\s\S]*?\n---\n*/, '').trimStart();
}

export function buildSlashCommand(skillText, refPrefix = '../skills/design-scout/references/') {
  const body = stripFrontmatter(skillText).replaceAll('./references/', refPrefix);
  return [
    '---',
    'description: Deep-search live high-craft web designs, inspect their real CSS/font/color DNA, audit AI slop, and rebuild the UI to agency quality',
    '---',
    '',
    body,
  ].join('\n');
}

function buildCursorRule(rulesText) {
  return [
    '---',
    'description: Agency-grade UI craft standards and anti-AI-slop rules (DesignScout)',
    'globs:',
    'alwaysApply: true',
    '---',
    '',
    normalizeLf(rulesText).trimStart(),
  ].join('\n');
}

function buildWindsurfRule(rulesText) {
  return ['---', 'trigger: always_on', '---', '', normalizeLf(rulesText).trimStart()].join('\n');
}

function buildCopilotInstructions(rulesText) {
  return ['---', 'applyTo: "**"', '---', '', normalizeLf(rulesText).trimStart()].join('\n');
}

function buildCopilotPrompt(skillText) {
  const body = stripFrontmatter(skillText).replaceAll('./references/', 'references/');
  return [
    '---',
    'mode: agent',
    'description: Deep-search live high-craft web designs, inspect their real CSS/font/color DNA, audit AI slop, and rebuild the UI to agency quality',
    '---',
    '',
    body,
  ].join('\n');
}

function buildPluginJson() {
  return `${JSON.stringify(
    {
      name: 'design-scout',
      description: 'Live internet design scouting, reference DNA extraction, and AI-slop auditing skill',
    },
    null,
    2
  )}\n`;
}

export const PLATFORMS = [
  {
    id: 'claude',
    label: 'Claude Code',
    flag: '--claude',
    summary: 'CLAUDE.md rules, SKILL.md + references, and /design-scout command',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      const root = projectDir ? path.join(projectDir, '.claude') : path.join(homeDir, '.claude');
      const skillDir = path.join(root, 'skills', 'design-scout');
      return {
        install: [
          { op: 'block', path: path.join(root, 'CLAUDE.md'), content: rulesText },
          { op: 'skillDir', path: skillDir, skillText },
          { op: 'write', path: path.join(root, 'commands', 'design-scout.md'), content: buildSlashCommand(skillText) },
        ],
        uninstall: [
          { op: 'block', path: path.join(root, 'CLAUDE.md') },
          { op: 'dir', path: skillDir },
          { op: 'file', path: path.join(root, 'commands', 'design-scout.md') },
        ],
      };
    },
  },
  {
    id: 'antigravity',
    label: 'Antigravity',
    flag: '--antigravity',
    summary: 'Auto-discovered plugin bundle with AGENTS.md rules and SKILL.md + references',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      const root = projectDir
        ? path.join(projectDir, '.agents', 'plugins', 'design-scout')
        : path.join(homeDir, '.gemini', 'config', 'plugins', 'design-scout');
      return {
        install: [
          { op: 'write', path: path.join(root, 'plugin.json'), content: buildPluginJson() },
          { op: 'write', path: path.join(root, 'rules', 'AGENTS.md'), content: rulesText },
          { op: 'skillDir', path: path.join(root, 'skills', 'design-scout'), skillText },
        ],
        uninstall: [{ op: 'dir', path: root }],
      };
    },
  },
  {
    id: 'codex',
    label: 'OpenAI Codex CLI',
    flag: '--codex',
    summary: 'AGENTS.md rules and .codex/skills/design-scout/SKILL.md + references',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      const rulesPath = projectDir
        ? path.join(projectDir, 'AGENTS.md')
        : path.join(homeDir, '.codex', 'AGENTS.md');
      const skillDir = projectDir
        ? path.join(projectDir, '.codex', 'skills', 'design-scout')
        : path.join(homeDir, '.codex', 'skills', 'design-scout');
      return {
        install: [
          { op: 'block', path: rulesPath, content: rulesText },
          { op: 'skillDir', path: skillDir, skillText },
        ],
        uninstall: [
          { op: 'block', path: rulesPath },
          { op: 'dir', path: skillDir },
        ],
      };
    },
  },
  {
    id: 'grok',
    label: 'xAI Grok CLI',
    flag: '--grok',
    summary: 'GROK.md rules, SKILL.md + references, and /design-scout command',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      const root = projectDir ? path.join(projectDir, '.grok') : path.join(homeDir, '.grok');
      const skillDir = path.join(root, 'skills', 'design-scout');
      return {
        install: [
          { op: 'block', path: path.join(root, 'GROK.md'), content: rulesText },
          { op: 'skillDir', path: skillDir, skillText },
          { op: 'write', path: path.join(root, 'commands', 'design-scout.md'), content: buildSlashCommand(skillText) },
        ],
        uninstall: [
          { op: 'block', path: path.join(root, 'GROK.md') },
          { op: 'dir', path: skillDir },
          { op: 'file', path: path.join(root, 'commands', 'design-scout.md') },
        ],
      };
    },
  },
  {
    id: 'gemini',
    label: 'Gemini CLI',
    flag: '--gemini',
    summary: 'GEMINI.md rules and .gemini/skills/design-scout/SKILL.md + references',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      const rulesPath = projectDir
        ? path.join(projectDir, 'GEMINI.md')
        : path.join(homeDir, '.gemini', 'GEMINI.md');
      const skillDir = projectDir
        ? path.join(projectDir, '.gemini', 'skills', 'design-scout')
        : path.join(homeDir, '.gemini', 'skills', 'design-scout');
      return {
        install: [
          { op: 'block', path: rulesPath, content: rulesText },
          { op: 'skillDir', path: skillDir, skillText },
        ],
        uninstall: [
          { op: 'block', path: rulesPath },
          { op: 'dir', path: skillDir },
        ],
      };
    },
  },
  {
    id: 'cursor',
    label: 'Cursor',
    flag: '--cursor',
    summary: 'Always-apply .mdc rule and .cursor/skills/design-scout/SKILL.md + references',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      const root = projectDir ? path.join(projectDir, '.cursor') : path.join(homeDir, '.cursor');
      const skillDir = path.join(root, 'skills', 'design-scout');
      return {
        install: [
          { op: 'write', path: path.join(root, 'rules', 'design-scout.mdc'), content: buildCursorRule(rulesText) },
          { op: 'skillDir', path: skillDir, skillText },
        ],
        uninstall: [
          { op: 'file', path: path.join(root, 'rules', 'design-scout.mdc') },
          { op: 'dir', path: skillDir },
        ],
      };
    },
  },
  {
    id: 'windsurf',
    label: 'Windsurf',
    flag: '--windsurf',
    summary: 'Always-on rules, /design-scout workflow, and SKILL.md + references',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      if (projectDir) {
        const root = path.join(projectDir, '.windsurf');
        const skillDir = path.join(root, 'skills', 'design-scout');
        return {
          install: [
            { op: 'write', path: path.join(root, 'rules', 'design-scout.md'), content: buildWindsurfRule(rulesText) },
            { op: 'write', path: path.join(root, 'workflows', 'design-scout.md'), content: buildSlashCommand(skillText) },
            { op: 'skillDir', path: skillDir, skillText },
          ],
          uninstall: [
            { op: 'file', path: path.join(root, 'rules', 'design-scout.md') },
            { op: 'file', path: path.join(root, 'workflows', 'design-scout.md') },
            { op: 'dir', path: skillDir },
          ],
        };
      }
      const globalRules = path.join(homeDir, '.codeium', 'windsurf', 'memories', 'global_rules.md');
      const skillDir = path.join(homeDir, '.windsurf', 'skills', 'design-scout');
      return {
        install: [
          { op: 'block', path: globalRules, content: rulesText },
          { op: 'skillDir', path: skillDir, skillText },
        ],
        uninstall: [
          { op: 'block', path: globalRules },
          { op: 'dir', path: skillDir },
        ],
      };
    },
  },
  {
    id: 'copilot',
    label: 'GitHub Copilot',
    flag: '--copilot',
    summary: 'copilot-instructions.md, scoped .instructions.md, agent prompt, and SKILL.md',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      if (projectDir) {
        const gh = path.join(projectDir, '.github');
        return {
          install: [
            { op: 'block', path: path.join(gh, 'copilot-instructions.md'), content: rulesText },
            {
              op: 'write',
              path: path.join(gh, 'instructions', 'design-scout.instructions.md'),
              content: buildCopilotInstructions(rulesText),
            },
            {
              op: 'write',
              path: path.join(gh, 'prompts', 'design-scout.prompt.md'),
              content: buildCopilotPrompt(skillText),
            },
          ],
          uninstall: [
            { op: 'block', path: path.join(gh, 'copilot-instructions.md') },
            { op: 'file', path: path.join(gh, 'instructions', 'design-scout.instructions.md') },
            { op: 'file', path: path.join(gh, 'prompts', 'design-scout.prompt.md') },
          ],
        };
      }
      const root = path.join(homeDir, '.copilot');
      const skillDir = path.join(root, 'skills', 'design-scout');
      return {
        install: [
          { op: 'block', path: path.join(root, 'copilot-instructions.md'), content: rulesText },
          { op: 'skillDir', path: skillDir, skillText },
        ],
        uninstall: [
          { op: 'block', path: path.join(root, 'copilot-instructions.md') },
          { op: 'dir', path: skillDir },
        ],
      };
    },
  },
  {
    id: 'opencode',
    label: 'OpenCode',
    flag: '--opencode',
    summary: 'AGENTS.md rules, SKILL.md + references, and /design-scout command',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      const rulesPath = projectDir
        ? path.join(projectDir, 'AGENTS.md')
        : path.join(homeDir, '.config', 'opencode', 'AGENTS.md');
      const root = projectDir
        ? path.join(projectDir, '.opencode')
        : path.join(homeDir, '.config', 'opencode');
      const skillDir = path.join(root, 'skills', 'design-scout');
      return {
        install: [
          { op: 'block', path: rulesPath, content: rulesText },
          { op: 'skillDir', path: skillDir, skillText },
          { op: 'write', path: path.join(root, 'commands', 'design-scout.md'), content: buildSlashCommand(skillText) },
        ],
        uninstall: [
          { op: 'block', path: rulesPath },
          { op: 'dir', path: skillDir },
          { op: 'file', path: path.join(root, 'commands', 'design-scout.md') },
        ],
      };
    },
  },
  {
    id: 'cline',
    label: 'Cline & Roo Code',
    flag: '--cline',
    summary: '.clinerules, .roo/rules, /design-scout workflows/commands, and SKILL.md',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      if (projectDir) {
        return {
          install: [
            { op: 'write', path: path.join(projectDir, '.clinerules', 'design-scout.md'), content: rulesText },
            { op: 'write', path: path.join(projectDir, '.roo', 'rules', 'design-scout.md'), content: rulesText },
            {
              op: 'write',
              path: path.join(projectDir, '.clinerules', 'workflows', 'design-scout.md'),
              content: buildSlashCommand(skillText),
            },
            {
              op: 'write',
              path: path.join(projectDir, '.roo', 'commands', 'design-scout.md'),
              content: buildSlashCommand(skillText),
            },
          ],
          uninstall: [
            { op: 'file', path: path.join(projectDir, '.clinerules', 'design-scout.md') },
            { op: 'file', path: path.join(projectDir, '.roo', 'rules', 'design-scout.md') },
            { op: 'file', path: path.join(projectDir, '.clinerules', 'workflows', 'design-scout.md') },
            { op: 'file', path: path.join(projectDir, '.roo', 'commands', 'design-scout.md') },
          ],
        };
      }
      const skillDir = path.join(homeDir, '.cline', 'skills', 'design-scout');
      return {
        install: [
          { op: 'write', path: path.join(homeDir, 'Documents', 'Cline', 'Rules', 'design-scout.md'), content: rulesText },
          { op: 'skillDir', path: skillDir, skillText },
        ],
        uninstall: [
          { op: 'file', path: path.join(homeDir, 'Documents', 'Cline', 'Rules', 'design-scout.md') },
          { op: 'dir', path: skillDir },
        ],
      };
    },
  },
  {
    id: 'agents',
    label: 'Open Agent Skills',
    flag: '--agents',
    summary: 'Cross-tool .agents/skills/design-scout/SKILL.md + references standard',
    plan({ homeDir, projectDir, rulesText, skillText }) {
      const skillDir = projectDir
        ? path.join(projectDir, '.agents', 'skills', 'design-scout')
        : path.join(homeDir, '.agents', 'skills', 'design-scout');
      const install = [{ op: 'skillDir', path: skillDir, skillText }];
      const uninstall = [{ op: 'dir', path: skillDir }];
      if (projectDir) {
        install.unshift({ op: 'block', path: path.join(projectDir, 'AGENTS.md'), content: rulesText });
        uninstall.unshift({ op: 'block', path: path.join(projectDir, 'AGENTS.md') });
      }
      return { install, uninstall };
    },
  },
];

export const ALL_PLATFORM_IDS = PLATFORMS.map((p) => p.id);
export const PLATFORM_BY_ID = new Map(PLATFORMS.map((p) => [p.id, p]));
export const PLATFORM_BY_FLAG = new Map(PLATFORMS.map((p) => [p.flag, p.id]));
