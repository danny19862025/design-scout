# DesignScout

**Turn AI-slop websites into agency-grade designs by scouting real, award-winning live websites on the internet across 11 AI coding platforms.**

Zero external npm dependencies. Zero extra API keys. Works on **Claude Code, Antigravity, OpenAI Codex CLI, xAI Grok CLI, Gemini CLI, Cursor, Windsurf, GitHub Copilot, OpenCode, Cline & Roo Code**, and any tool supporting the **Open Agent Skills** (`agentskills.io`) specification.

**Website:** [https://danny19862025.github.io/design-scout/](https://danny19862025.github.io/design-scout/) · **Support:** [Buy Me a Coffee](https://buymeacoffee.com/danny1986)

![DesignScout /design-scout walkthrough](docs/assets/how-to-use.gif)

---

## Why DesignScout?

Prompt-only UI skills rely purely on model memory—which is why AI coding agents either ship **primary AI slop** (purple-to-cyan gradients, `bg-clip-text`, blurred orb blobs, emoji-stuffed cards, `"New ✨"` badges, `"Supercharge your workflow"`) or fall back to **secondary AI slop** (turning every single product into the same warm-beige + vermilion + `Instrument Serif` + `01/02/03` template).

**DesignScout** pairs a portable Agent Skill (`SKILL.md` + reference playbooks) with a zero-dependency Node.js CLI so any AI agent—even terminal-only CLI agents without a browser—works like a senior art director:

1. **Audit (`design-scout audit`):** Deterministically scans your HTML, CSS, JSX, TSX, Vue, Svelte, or Astro files for AI-slop tells with exact `file:line` diagnostics and a `0–100` Slop Score.
2. **Deep Live Internet Scout (`design-scout scout`):** Generates domain-targeted live web search queries across **11 curated design galleries** (**Godly, InstaLanding.ai, Awwwards, SiteInspire, Minimal Gallery, Mobbin, Lapa Ninja, Curated.design, Land-book, Typewolf, Fonts In Use**) plus category benchmarks and InstaLanding's `/llms.txt` catalog.
3. **Live Reference DNA Extraction (`design-scout inspect <url>`):** Fetches verified live reference websites and their stylesheets to extract real font families, Google Fonts, `@font-face` rules, `clamp()` display scales, CSS custom properties (`--*`), color palettes, polarity, container widths, radii, shadows, navigation link counts, and motion libraries.
4. **Original Design Synthesis:** Synthesizes craft principles from 2–3 complementary live references (Layout & Pacing + Typography & Palette + Craft & Framing) into an original **Design Direction & Token Spec** tailored to your real product—never cloning brand assets, copy, or layouts verbatim.
5. **Rebuild & Strict Verification:** Rebuilds your UI cleanly in your project's stack and re-runs `design-scout audit --strict` until it passes with zero `HIGH` and zero `MEDIUM` slop findings.

---

## Requirements

- **Node.js 18+** (uses Node.js built-ins only — no `npm install` required)
- Any supported AI coding platform (Claude Code, Antigravity, Codex, Cursor, Windsurf, Copilot, Gemini CLI, Grok CLI, OpenCode, Cline/Roo Code, etc.)

---

## Quick Start (One-Command Multi-Platform Install)

```bash
git clone https://github.com/danny19862025/design-scout.git
cd design-scout

# Install globally across all 11 AI platforms at once
node bin/design-scout.mjs install
```

### Windows (PowerShell) Quick Start

```powershell
git clone https://github.com/danny19862025/design-scout.git
Set-Location design-scout
node bin/design-scout.mjs install
```

Install only the platforms you use:

```bash
# Pick specific platforms
node bin/design-scout.mjs install --claude --antigravity --codex
node bin/design-scout.mjs install --cursor --windsurf --copilot
node bin/design-scout.mjs install --gemini --grok --opencode --cline --agents

# Install inside a specific git repo to share with your team
node bin/design-scout.mjs install --project /path/to/your-repo

# List all supported platform flags
node bin/design-scout.mjs platforms

# Cleanly remove DesignScout (leaves your personal rules untouched)
node bin/design-scout.mjs uninstall
```

> **Safe Updates & Clean Uninstall:** Shared instruction files (`CLAUDE.md`, `AGENTS.md`, `GROK.md`, `GEMINI.md`, `copilot-instructions.md`, `global_rules.md`) are updated strictly inside a `<!-- design-scout:start --> ... <!-- design-scout:end -->` managed block. Your existing notes and line endings (CRLF/LF) remain untouched. Every installed skill folder receives both `SKILL.md` and its `references/` playbooks.

---

## Supported Platforms (11 Targets)

| Platform | Flag | Global Install Paths | Project Install Paths (`--project`) |
|---|---|---|---|
| **Claude Code** | `--claude` | `~/.claude/CLAUDE.md` *(managed block)*<br>`~/.claude/skills/design-scout/{SKILL.md, references/*}`<br>`~/.claude/commands/design-scout.md` | `.claude/CLAUDE.md` *(managed block)*<br>`.claude/skills/design-scout/{SKILL.md, references/*}`<br>`.claude/commands/design-scout.md` |
| **Antigravity** | `--antigravity` | `~/.gemini/config/plugins/design-scout/{plugin.json, rules/AGENTS.md, skills/design-scout/*}` | `.agents/plugins/design-scout/{plugin.json, rules/AGENTS.md, skills/design-scout/*}` |
| **OpenAI Codex CLI** | `--codex` | `~/.codex/AGENTS.md` *(managed block)*<br>`~/.codex/skills/design-scout/{SKILL.md, references/*}` | `AGENTS.md` *(managed block)*<br>`.codex/skills/design-scout/{SKILL.md, references/*}` |
| **xAI Grok CLI** | `--grok` | `~/.grok/GROK.md` *(managed block)*<br>`~/.grok/skills/design-scout/{SKILL.md, references/*}`<br>`~/.grok/commands/design-scout.md` | `.grok/GROK.md` *(managed block)*<br>`.grok/skills/design-scout/{SKILL.md, references/*}`<br>`.grok/commands/design-scout.md` |
| **Gemini CLI** | `--gemini` | `~/.gemini/GEMINI.md` *(managed block)*<br>`~/.gemini/skills/design-scout/{SKILL.md, references/*}` | `GEMINI.md` *(managed block)*<br>`.gemini/skills/design-scout/{SKILL.md, references/*}` |
| **Cursor** | `--cursor` | `~/.cursor/rules/design-scout.mdc`<br>`~/.cursor/skills/design-scout/{SKILL.md, references/*}` | `.cursor/rules/design-scout.mdc`<br>`.cursor/skills/design-scout/{SKILL.md, references/*}` |
| **Windsurf** | `--windsurf` | `~/.codeium/windsurf/memories/global_rules.md` *(managed block)*<br>`~/.windsurf/skills/design-scout/{SKILL.md, references/*}` | `.windsurf/rules/design-scout.md`<br>`.windsurf/workflows/design-scout.md`<br>`.windsurf/skills/design-scout/{SKILL.md, references/*}` |
| **GitHub Copilot** | `--copilot` | `~/.copilot/copilot-instructions.md` *(managed block)*<br>`~/.copilot/skills/design-scout/{SKILL.md, references/*}` | `.github/copilot-instructions.md` *(managed block)*<br>`.github/instructions/design-scout.instructions.md`<br>`.github/prompts/design-scout.prompt.md` |
| **OpenCode** | `--opencode` | `~/.config/opencode/AGENTS.md` *(managed block)*<br>`~/.config/opencode/skills/design-scout/{SKILL.md, references/*}`<br>`~/.config/opencode/commands/design-scout.md` | `AGENTS.md` *(managed block)*<br>`.opencode/skills/design-scout/{SKILL.md, references/*}`<br>`.opencode/commands/design-scout.md` |
| **Cline & Roo Code** | `--cline` | `~/Documents/Cline/Rules/design-scout.md`<br>`~/.cline/skills/design-scout/{SKILL.md, references/*}` | `.clinerules/design-scout.md`<br>`.roo/rules/design-scout.md`<br>`.clinerules/workflows/design-scout.md`<br>`.roo/commands/design-scout.md` |
| **Open Agent Skills** | `--agents` | `~/.agents/skills/design-scout/{SKILL.md, references/*}` | `AGENTS.md` *(managed block)*<br>`.agents/skills/design-scout/{SKILL.md, references/*}` |

---

## Step-by-Step Installation Guide by Platform

Every platform supports both **Automated CLI Install** (recommended) and **Manual Copy-Paste Install**. See [docs/PLATFORMS.md](docs/PLATFORMS.md) for troubleshooting, verification checks, and shared-file notes.

> **Manual Copy-Paste Note (Applies to All Platforms Below):**
> Whenever you copy `skills/design-scout/` manually instead of running `node bin/design-scout.mjs install`, make sure you copy **both** `SKILL.md` **and** the entire `references/` folder (`galleries.md`, `slop-rubric.md`, `synthesis-playbook.md`), and replace `{{CLI_CMD}}` inside your copied `SKILL.md` with `design-scout` (if you ran `npm link`) or `node "/abs/path/to/design-scout/bin/design-scout.mjs"`.

### 1. Claude Code

**Automatic:**
```bash
node bin/design-scout.mjs install --claude
# Or project-only:
node bin/design-scout.mjs install --claude --project /path/to/repo
```

**Manual:**
1. Copy `skills/design-scout/` (both `SKILL.md` and `references/`) into `~/.claude/skills/design-scout/`.
2. Replace `{{CLI_CMD}}` in `SKILL.md` with `design-scout` (after running `npm link`) or `node "/abs/path/to/design-scout/bin/design-scout.mjs"`.
3. Optionally copy `templates/rules-design-craft.md` into `~/.claude/CLAUDE.md` and create `~/.claude/commands/design-scout.md` for `/design-scout`.

**Trigger in Claude Code:** Run `/design-scout` or ask: *"Use design-scout to research live top designs and redesign my landing page."*

---

### 2. Antigravity

**Automatic:**
```bash
node bin/design-scout.mjs install --antigravity
# Or project-only (.agents/plugins/design-scout):
node bin/design-scout.mjs install --antigravity --project /path/to/repo
```

**Manual:**
1. Create `~/.gemini/config/plugins/design-scout/` (global) or `<repo>/.agents/plugins/design-scout/` (workspace).
2. Add `plugin.json`:
   ```json
   {
     "name": "design-scout",
     "description": "Live internet design scouting, reference DNA extraction, and AI-slop auditing skill"
   }
   ```
3. Copy `templates/rules-design-craft.md` to `rules/AGENTS.md` and `skills/design-scout/` to `skills/design-scout/`. Antigravity auto-discovers the plugin bundle on next session.

**Trigger in Antigravity:** Ask *"Scout top live websites on the internet and redesign this page with design-scout."* Antigravity pairs `design-scout inspect` with its built-in web search and browser subagent for visual verification.

---

### 3. OpenAI Codex CLI

**Automatic:**
```bash
node bin/design-scout.mjs install --codex
# Or project-only:
node bin/design-scout.mjs install --codex --project /path/to/repo
```

**Manual:**
1. Copy `skills/design-scout/` into `~/.codex/skills/design-scout/` (or `<repo>/.codex/skills/design-scout/`).
2. Append `templates/rules-design-craft.md` to `~/.codex/AGENTS.md` (or `<repo>/AGENTS.md`).

**Trigger in Codex CLI:** Ask *"Run design-scout on `./src` — scout real websites, inspect their CSS DNA, and rebuild the hero."*

---

### 4. xAI Grok CLI

**Automatic:**
```bash
node bin/design-scout.mjs install --grok
```

**Manual:**
1. Copy `skills/design-scout/` into `~/.grok/skills/design-scout/`.
2. Append `templates/rules-design-craft.md` to `~/.grok/GROK.md`.
3. Optionally create `~/.grok/commands/design-scout.md` for `/design-scout`.

---

### 5. Gemini CLI

**Automatic:**
```bash
node bin/design-scout.mjs install --gemini
# Or project-only:
node bin/design-scout.mjs install --gemini --project /path/to/repo
```

**Manual:**
1. Copy `skills/design-scout/` into `~/.gemini/skills/design-scout/` (or `<repo>/.gemini/skills/design-scout/`).
2. Append `templates/rules-design-craft.md` to `~/.gemini/GEMINI.md` (or `<repo>/GEMINI.md`).

---

### 6. Cursor

**Automatic:**
```bash
node bin/design-scout.mjs install --cursor
# Or project-only (recommended for Cursor .mdc rules):
node bin/design-scout.mjs install --cursor --project /path/to/repo
```

**Manual:**
1. Copy `skills/design-scout/` into `~/.cursor/skills/design-scout/` or `<repo>/.cursor/skills/design-scout/`.
2. Create `<repo>/.cursor/rules/design-scout.mdc` with frontmatter `alwaysApply: true` above the contents of `templates/rules-design-craft.md`.

---

### 7. Windsurf

**Automatic:**
```bash
node bin/design-scout.mjs install --windsurf
# Or project-only (includes /design-scout workflow):
node bin/design-scout.mjs install --windsurf --project /path/to/repo
```

**Manual:**
1. Copy `skills/design-scout/` into `~/.windsurf/skills/design-scout/` (or `<repo>/.windsurf/skills/design-scout/`).
2. Global rules live in `~/.codeium/windsurf/memories/global_rules.md`; project rules live in `.windsurf/rules/design-scout.md` (`trigger: always_on`) and `.windsurf/workflows/design-scout.md`.

---

### 8. GitHub Copilot (VS Code & Copilot CLI)

**Automatic:**
```bash
# Global (Copilot CLI / user-level skills):
node bin/design-scout.mjs install --copilot

# Repository-scoped (VS Code Copilot instructions + /design-scout agent prompt):
node bin/design-scout.mjs install --copilot --project /path/to/repo
```

**Manual (Project):**
1. Add `templates/rules-design-craft.md` to `.github/copilot-instructions.md` and `.github/instructions/design-scout.instructions.md` (with `applyTo: "**"`).
2. Create `.github/prompts/design-scout.prompt.md` (with `mode: agent`) using the body of `skills/design-scout/SKILL.md`.

---

### 9. OpenCode

**Automatic:**
```bash
node bin/design-scout.mjs install --opencode
# Or project-only:
node bin/design-scout.mjs install --opencode --project /path/to/repo
```

**Manual:**
1. Copy `skills/design-scout/` into `~/.config/opencode/skills/design-scout/` (or `<repo>/.opencode/skills/design-scout/`).
2. Append `templates/rules-design-craft.md` to `~/.config/opencode/AGENTS.md` (or `<repo>/AGENTS.md`).
3. Create `~/.config/opencode/commands/design-scout.md` for `/design-scout`.

---

### 10. Cline & Roo Code

**Automatic:**
```bash
node bin/design-scout.mjs install --cline
# Or project-only (installs both .clinerules/ and .roo/):
node bin/design-scout.mjs install --cline --project /path/to/repo
```

**Manual:**
- **Global:** Copy `templates/rules-design-craft.md` to `~/Documents/Cline/Rules/design-scout.md` and `skills/design-scout/` to `~/.cline/skills/design-scout/`.
- **Project:** Copy rules to `.clinerules/design-scout.md` and `.roo/rules/design-scout.md`, and the workflow to `.clinerules/workflows/design-scout.md` and `.roo/commands/design-scout.md`.

---

### 11. Open Agent Skills (Universal Standard)

Works automatically with any agent that discovers `~/.agents/skills/` or `<repo>/.agents/skills/` (Codex, Copilot CLI, Gemini CLI, Antigravity, Goose, Amp, and other `agentskills.io`-compatible tools).

```bash
node bin/design-scout.mjs install --agents
# Or project-only:
node bin/design-scout.mjs install --agents --project /path/to/repo
```

---

## CLI Command Reference

After `npm link` (attempted automatically during global `install`), run `design-scout ...` directly—or invoke via `node bin/design-scout.mjs ...`.

### 1. `scout` — Generate Targeted Live Gallery Queries

```bash
design-scout scout "realtime developer observability platform" --category devtool --mood dark-technical
design-scout scout "Tokyo matcha ceramics studio" --category ecommerce --mood warm --json
```

- **Categories:** `saas`, `ai`, `devtool`, `agency`, `ecommerce`, `editorial`, `finance`, `portfolio` *(auto-inferred if omitted)*
- **Moods:** `editorial`, `minimal`, `swiss`, `warm`, `dark-technical`, `luxury` *(auto-selected from category if omitted)*
- **Curated Galleries (11):** Godly, **[InstaLanding.ai](https://instalanding.ai)** *(with agent-readable `https://instalanding.ai/llms.txt` & `/prompts.json` single-file catalog)*, Awwwards, SiteInspire, Minimal Gallery, Mobbin, Lapa Ninja, Curated.design, Land-book, Typewolf, and Fonts In Use.

### 2. `inspect` — Extract Real CSS, Font, Color & Layout DNA from Live Sites

```bash
design-scout inspect https://linear.app https://stripe.com
design-scout inspect https://example.com --timeout 15 --json

# Inspect a local dev server explicitly:
design-scout inspect http://127.0.0.1:3000 --allow-local
```

Extracts:
- **Typography:** Google Fonts families, CSS `font-family` stacks, `@font-face` declarations, `font-size` scale, `letter-spacing`, `clamp()` usage.
- **Color System:** `:root` CSS custom properties (`--*`), top color values with frequencies, `theme-color`, polarity estimate (`light` / `dark`), gradient count.
- **Layout & Structure:** `max-width` containers, `border-radius` palette, `box-shadow` count, grid/flex usage, header `<nav>` link count, section count, semantic landmarks, and headings.
- **Motion & Stack:** CSS transitions, `@keyframes` counts, and detected stack hints (GSAP, Framer Motion, Lenis, Three.js, Tailwind CSS, Next.js, Webflow, Framer).

### 3. `audit` — Deterministic AI-Slop Codebase Scanner

```bash
# Standard mode (fails with exit code 1 on HIGH slop findings)
design-scout audit ./src

# Strict mode (also fails on MEDIUM slop findings)
design-scout audit ./src --strict

# Machine-readable JSON output for agents and CI
design-scout audit ./src --strict --json
```

Detects:
- **HIGH:** `purple-gradient-slop`, `gradient-text-slop` (`bg-clip-text`), `blurred-orb-blob` (`blur-3xl rounded-full`), `colored-glow-shadow`, `sparkle-badge-slop` (`New ✨`, `Beta 🚀`), `emoji-ui-clutter`, `hype-copy-slop` (`Supercharge`, `Revolutionize`, `AI-powered workflow`, etc.).
- **MEDIUM:** `heavy-weight-heading` (`font-black` / `800–900`), `uppercase-micro-tracking`, `looping-motion-slop` (`animate-pulse` / `animate-bounce` / `animate-ping`), `catchall-transition` (`transition-all`).

---

## Security & Originality Principles

- **SSRF Protection Built In:** `inspect` allows only `http:`/`https:`, resolves DNS, and refuses loopback, link-local, RFC1918 private networks, and IPv6-mapped IPv4 addresses—including across HTTP 3xx redirects—unless `--allow-local` is explicitly passed.
- **Bounded Fetches & Bot Respect:** Enforces timeouts (default 10s), max 5 redirects, max 2 MB HTML, and max 6 linked CSS stylesheets (512 KB each). If a site returns HTTP 403/429 or an anti-bot challenge (e.g., Cloudflare), `inspect` reports `blocked: true` cleanly and never attempts to bypass challenges.
- **Principles Over Plagiarism:** The skill enforces extracting structural pacing, typography pairing discipline, and color restraint from 2–3 complementary live references—never copying brand logos, artwork, copy, or 1:1 layouts.

---

## Repository Structure

```text
design-scout/
├── bin/design-scout.mjs                  # Executable CLI entry point
├── src/
│   ├── cli.mjs                           # Command router and argument parser
│   ├── reporter.mjs                      # Markdown/CLI and JSON formatters
│   ├── scout/                            # Curated gallery registry & query builder
│   ├── inspector/                        # Safe HTTP fetcher + HTML/CSS DNA extractors
│   ├── auditor/                          # Frontend file walker + AI-slop rules & scorer
│   └── installer/                        # 11-platform installer & managed-block engine
├── skills/design-scout/                  # Portable Agent Skill (agentskills.io)
│   ├── SKILL.md                          # Core 5-phase skill workflow
│   └── references/
│       ├── galleries.md                  # Curated design galleries & scouting tactics
│       ├── slop-rubric.md                # Primary + secondary AI-slop rubric
│       └── synthesis-playbook.md         # Live reference -> original design spec guide
├── templates/rules-design-craft.md       # Always-on anti-slop UI standards
├── docs/PLATFORMS.md                     # Deep per-platform guide & troubleshooting
└── test/                                 # Full node:test unit & integration suite
```

---

## Development & Testing

```bash
npm test
```

Runs the full zero-dependency `node:test` suite covering query building, SSRF/redirect/bot-block inspection against a local HTTP fixture server, AI-slop auditing, 11-platform global + project install/uninstall idempotency, and end-to-end CLI commands.

---

## Support

DesignScout is free and open-source with zero ads or tracking. If it helps your workflow, you can support ongoing development here:

- [Buy Me a Coffee](https://buymeacoffee.com/danny1986)

---

## Companion Tool: CleanReview

Pair DesignScout's live UI research and frontend slop auditing with **[CleanReview](https://github.com/danny19862025/clean-review)** ([live website](https://danny19862025.github.io/clean-review/#companion)) for deterministic backend/code security scanning, anti-vibe-code cleanup, and automated typecheck/lint/build/test re-run loops across the same 11 AI coding platforms.

---

## License

MIT — see [LICENSE](LICENSE).
