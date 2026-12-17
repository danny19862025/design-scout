export const SPECIMENS = {
  inspect: {
    command: 'design-scout inspect https://zed.dev https://ghostty.org',
    badge: 'Live DNA Brief',
    lines: [
      { kind: 'heading', text: '## Zed — https://zed.dev/' },
      { kind: 'meta', text: 'Polarity: light | Stylesheets analyzed: 6 | Nav links: 5' },
      { kind: 'label', text: 'Typography' },
      { kind: 'value', text: '  Families: writer, zedMono, IBM Plex Sans, plexSerif' },
      { kind: 'value', text: '  Fluid scale: clamp() detected | tracking: tight display' },
      { kind: 'label', text: 'Extracted Color Tokens' },
      { kind: 'swatch', hex: '#E7E8E5', text: '  --background: #E7E8E5' },
      { kind: 'swatch', hex: '#F0F1EE', text: '  --surface-background: #F0F1EE' },
      { kind: 'swatch', hex: '#CED1CB', text: '  --border: #CED1CB' },
      { kind: 'swatch', hex: '#171A1E', text: '  ink-primary: #171a1e (22 occurrences)' },
      { kind: 'label', text: 'Craft Restraint (ghostty.org)' },
      { kind: 'ok', text: '  Shadows: 2 unique | Keyframes: 3 | Explicit transitions only' },
    ],
  },
  audit: {
    command: 'design-scout audit ./src --strict',
    badge: 'Slop Score: 89/100 (F)',
    lines: [
      { kind: 'heading', text: '# DesignScout AI-Slop Audit [FAIL]' },
      { kind: 'meta', text: 'Files scanned: 12 | Findings: 6 HIGH, 3 MEDIUM' },
      { kind: 'error', text: '[HIGH] src/Hero.tsx:3 (purple-gradient-slop)' },
      { kind: 'value', text: '  > className="bg-gradient-to-r from-purple-600 to-cyan-500"' },
      { kind: 'error', text: '[HIGH] src/Hero.tsx:4 (blurred-orb-blob)' },
      { kind: 'value', text: '  > <div className="absolute blur-3xl rounded-full" />' },
      { kind: 'error', text: '[HIGH] src/Hero.tsx:5 (sparkle-badge-slop)' },
      { kind: 'value', text: '  > <span>New AI-Powered 2.0</span>' },
      { kind: 'error', text: '[HIGH] src/Hero.tsx:6 (hype-copy-slop)' },
      { kind: 'value', text: '  > <h1>Supercharge your workflow!</h1>' },
      { kind: 'warn', text: '[MEDIUM] src/Cards.tsx:18 (catchall-transition)' },
      { kind: 'ok', text: 'After DesignScout rebuild -> Slop Score: 0/100 (Grade A) [PASS]' },
    ],
  },
  scout: {
    command: 'design-scout scout "developer observability CLI" --category devtool',
    badge: '8 Live Queries',
    lines: [
      { kind: 'heading', text: '# DesignScout Research Plan' },
      { kind: 'meta', text: 'Category: devtool | Mood: dark-technical | Galleries: 11' },
      { kind: 'label', text: 'Generated Search Queries' },
      { kind: 'value', text: '1. [Godly] site:godly.website developer observability devtool' },
      { kind: 'value', text: '2. [InstaLanding.ai] site:instalanding.ai developer observability dark-technical' },
      { kind: 'value', text: '3. [Awwwards] site:awwwards.com/sites observability dark-technical' },
      { kind: 'value', text: '4. [SiteInspire] site:siteinspire.com observability precision' },
      { kind: 'value', text: '5. [Minimal Gallery] site:minimal.gallery devtool observability' },
      { kind: 'value', text: '6. [Typewolf] site:typewolf.com dark-technical font pairing' },
      { kind: 'ok', text: 'Shortlist 3-5 verified URLs (or /llms.txt) -> inspect real CSS/font DNA.' },
    ],
  },
};

export const GALLERIES = [
  { name: 'Godly', url: 'https://godly.website', focus: 'Modern SaaS, AI tools, motion craft' },
  { name: 'InstaLanding.ai', url: 'https://instalanding.ai', focus: 'Single-file HTML pages, motion studies & /llms.txt' },
  { name: 'Awwwards', url: 'https://www.awwwards.com/websites/', focus: 'Art direction, spatial grids, studio sites' },
  { name: 'SiteInspire', url: 'https://www.siteinspire.com', focus: 'Swiss typography, architecture, restraint' },
  { name: 'Minimal Gallery', url: 'https://minimal.gallery', focus: 'Calm whitespace, refined neutral palettes' },
  { name: 'Mobbin', url: 'https://mobbin.com', focus: 'Production dashboards, flows, UI density' },
  { name: 'Lapa Ninja', url: 'https://www.lapa.ninja', focus: 'Full-page hero & pricing cadence' },
  { name: 'Curated.design', url: 'https://www.curated.design', focus: 'Software marketing & product framing' },
  { name: 'Land-book', url: 'https://land-book.com', focus: 'Commercial pages by industry & polarity' },
  { name: 'Typewolf', url: 'https://www.typewolf.com', focus: 'Real-world web font pairings & hierarchy' },
  { name: 'Fonts In Use', url: 'https://fontsinuse.com', focus: 'Print-informed editorial type systems' },
];

export const PLATFORMS = [
  {
    id: 'claude',
    name: 'Claude Code',
    flag: '--claude',
    trigger: 'Run /design-scout or ask Claude to scout live sites and redesign your UI.',
    globalPaths: [
      '~/.claude/CLAUDE.md (managed block)',
      '~/.claude/skills/design-scout/{SKILL.md, references/*}',
      '~/.claude/commands/design-scout.md',
    ],
    projectPaths: [
      '.claude/CLAUDE.md (managed block)',
      '.claude/skills/design-scout/{SKILL.md, references/*}',
      '.claude/commands/design-scout.md',
    ],
  },
  {
    id: 'antigravity',
    name: 'Antigravity',
    flag: '--antigravity',
    trigger: 'Auto-discovered plugin bundle. Trigger /design-scout or ask Antigravity to scout & inspect live designs.',
    globalPaths: [
      '~/.gemini/config/plugins/design-scout/plugin.json',
      '~/.gemini/config/plugins/design-scout/rules/AGENTS.md',
      '~/.gemini/config/plugins/design-scout/skills/design-scout/*',
    ],
    projectPaths: [
      '.agents/plugins/design-scout/plugin.json',
      '.agents/plugins/design-scout/rules/AGENTS.md',
      '.agents/plugins/design-scout/skills/design-scout/*',
    ],
  },
  {
    id: 'codex',
    name: 'OpenAI Codex CLI',
    flag: '--codex',
    trigger: 'Ask Codex to run design-scout on your repo. Even terminal-only runs extract live CSS/font DNA via inspect.',
    globalPaths: [
      '~/.codex/AGENTS.md (managed block)',
      '~/.codex/skills/design-scout/{SKILL.md, references/*}',
    ],
    projectPaths: [
      'AGENTS.md (managed block)',
      '.codex/skills/design-scout/{SKILL.md, references/*}',
    ],
  },
  {
    id: 'grok',
    name: 'xAI Grok CLI',
    flag: '--grok',
    trigger: 'Run /design-scout in Grok CLI or reference design-scout directly in your prompt.',
    globalPaths: [
      '~/.grok/GROK.md (managed block)',
      '~/.grok/skills/design-scout/{SKILL.md, references/*}',
      '~/.grok/commands/design-scout.md',
    ],
    projectPaths: [
      '.grok/GROK.md (managed block)',
      '.grok/skills/design-scout/{SKILL.md, references/*}',
      '.grok/commands/design-scout.md',
    ],
  },
  {
    id: 'gemini',
    name: 'Gemini CLI',
    flag: '--gemini',
    trigger: 'Pairs Gemini CLI built-in Google Search grounding directly with design-scout gallery queries.',
    globalPaths: [
      '~/.gemini/GEMINI.md (managed block)',
      '~/.gemini/skills/design-scout/{SKILL.md, references/*}',
    ],
    projectPaths: [
      'GEMINI.md (managed block)',
      '.gemini/skills/design-scout/{SKILL.md, references/*}',
    ],
  },
  {
    id: 'cursor',
    name: 'Cursor',
    flag: '--cursor',
    trigger: 'Installs alwaysApply: true .mdc rules plus the full design-scout skill bundle. Use --project for team repos.',
    globalPaths: [
      '~/.cursor/rules/design-scout.mdc',
      '~/.cursor/skills/design-scout/{SKILL.md, references/*}',
    ],
    projectPaths: [
      '.cursor/rules/design-scout.mdc',
      '.cursor/skills/design-scout/{SKILL.md, references/*}',
    ],
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    flag: '--windsurf',
    trigger: 'Trigger /design-scout workflow in Cascade (project install) or invoke the global design-scout skill.',
    globalPaths: [
      '~/.codeium/windsurf/memories/global_rules.md (managed block)',
      '~/.windsurf/skills/design-scout/{SKILL.md, references/*}',
    ],
    projectPaths: [
      '.windsurf/rules/design-scout.md',
      '.windsurf/workflows/design-scout.md',
      '.windsurf/skills/design-scout/{SKILL.md, references/*}',
    ],
  },
  {
    id: 'copilot',
    name: 'GitHub Copilot',
    flag: '--copilot',
    trigger: 'Run /design-scout in VS Code Copilot Chat (Agent mode) using .github/prompts/design-scout.prompt.md.',
    globalPaths: [
      '~/.copilot/copilot-instructions.md (managed block)',
      '~/.copilot/skills/design-scout/{SKILL.md, references/*}',
    ],
    projectPaths: [
      '.github/copilot-instructions.md (managed block)',
      '.github/instructions/design-scout.instructions.md',
      '.github/prompts/design-scout.prompt.md',
    ],
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    flag: '--opencode',
    trigger: 'Run /design-scout in OpenCode with always-on AGENTS.md craft guardrails.',
    globalPaths: [
      '~/.config/opencode/AGENTS.md (managed block)',
      '~/.config/opencode/skills/design-scout/{SKILL.md, references/*}',
      '~/.config/opencode/commands/design-scout.md',
    ],
    projectPaths: [
      'AGENTS.md (managed block)',
      '.opencode/skills/design-scout/{SKILL.md, references/*}',
      '.opencode/commands/design-scout.md',
    ],
  },
  {
    id: 'cline',
    name: 'Cline & Roo Code',
    flag: '--cline',
    trigger: 'Installs both .clinerules/ workflows and .roo/ commands for instant /design-scout execution.',
    globalPaths: [
      '~/Documents/Cline/Rules/design-scout.md',
      '~/.cline/skills/design-scout/{SKILL.md, references/*}',
    ],
    projectPaths: [
      '.clinerules/design-scout.md',
      '.clinerules/workflows/design-scout.md',
      '.roo/rules/design-scout.md',
      '.roo/commands/design-scout.md',
    ],
  },
  {
    id: 'agents',
    name: 'Open Agent Skills',
    flag: '--agents',
    trigger: 'Follows the open agentskills.io directory layout recognized across compatible coding agents.',
    globalPaths: ['~/.agents/skills/design-scout/{SKILL.md, references/*}'],
    projectPaths: [
      'AGENTS.md (managed block)',
      '.agents/skills/design-scout/{SKILL.md, references/*}',
    ],
  },
];
