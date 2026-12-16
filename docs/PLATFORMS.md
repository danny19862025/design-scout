# DesignScout — Per-Platform Installation, Verification & Troubleshooting

This guide supplements [README.md](../README.md) with platform-specific notes, verification steps, shared-file ownership rules, and manual setup instructions.

---

## How the Installer Works

When you run `node bin/design-scout.mjs install`:

1. **Skill Bundle (`SKILL.md` + `references/`):** Copies `skills/design-scout/SKILL.md` AND all three playbooks under `skills/design-scout/references/` (`galleries.md`, `slop-rubric.md`, `synthesis-playbook.md`) into each target platform's skill directory.
2. **CLI Command Wiring:** Replaces `{{CLI_CMD}}` inside each installed `SKILL.md`:
   - **Global installs:** Uses the absolute `node "<repo>/bin/design-scout.mjs"` path so every agent works immediately even if `npm link` is unavailable.
   - **Project installs (`--project`):** Uses portable `design-scout` so team members do not commit machine-specific paths into git.
3. **Managed Blocks:** When updating shared user instruction files (`CLAUDE.md`, `AGENTS.md`, `GROK.md`, `GEMINI.md`, `copilot-instructions.md`, `global_rules.md`), DesignScout writes only inside:
   ```markdown
   <!-- design-scout:start -->
   ...
   <!-- design-scout:end -->
   ```
   Re-running `install` updates that block in place. Running `uninstall` removes only that block and preserves your original file and line endings (deleting the file only if nothing else remains).

---

## Shared-File Ownership Note (`--project`)

Under `--project <repo>`, three targets share the repository root `AGENTS.md` file:
- `--codex` (OpenAI Codex CLI)
- `--opencode` (OpenCode)
- `--agents` (Open Agent Skills)

Because all three manage the same `<!-- design-scout:start --> ... <!-- design-scout:end -->` block:
- Installing all three together is completely idempotent (the block appears once).
- Uninstalling **one** of them (e.g., `design-scout uninstall --codex --project .`) removes the managed block from `AGENTS.md` along with `.codex/skills/design-scout/`. If you still use `--opencode` or `--agents` in that repo, re-run `design-scout install --opencode --project .` to restore the shared `AGENTS.md` block.

---

## Platform-by-Platform Verification & Notes

### Claude Code (`--claude`)
- **Verify install:** Check `~/.claude/skills/design-scout/SKILL.md`, `~/.claude/skills/design-scout/references/galleries.md`, and `~/.claude/commands/design-scout.md`.
- **Usage:** Type `/design-scout` in a Claude Code session or ask Claude to redesign an existing page. Claude uses its built-in `WebSearch` tool in Phase 2 and Bash tool for `audit`/`scout`/`inspect`.

### Antigravity (`--antigravity`)
- **Verify install:** Check `~/.gemini/config/plugins/design-scout/plugin.json` (global) or `<repo>/.agents/plugins/design-scout/plugin.json` (workspace). No extra manifest edits are required; Antigravity auto-discovers plugins in both directories.
- **Usage:** Ask Antigravity to run `design-scout` on your site. Antigravity combines `search_web`, `design-scout inspect`, and its `browser` subagent for live visual comparison.

### OpenAI Codex CLI (`--codex`)
- **Verify install:** Check `~/.codex/skills/design-scout/SKILL.md` and `~/.codex/AGENTS.md`.
- **Note:** Enable web search in Codex CLI when running Phase 2 live gallery scouting. Even without a browser, `design-scout inspect` supplies real extracted fonts, CSS variables, and layout structure directly in the terminal.

### xAI Grok CLI (`--grok`)
- **Verify install:** Check `~/.grok/skills/design-scout/SKILL.md`, `~/.grok/commands/design-scout.md`, and `~/.grok/GROK.md`.
- **Usage:** Run `/design-scout` or ask Grok CLI to scout live designs and unslop your UI.

### Gemini CLI (`--gemini`)
- **Verify install:** Check `~/.gemini/skills/design-scout/SKILL.md` and `~/.gemini/GEMINI.md`.
- **Usage:** Ask Gemini CLI to audit and redesign your frontend with `design-scout`. Gemini CLI's built-in Google Search grounding pairs directly with `design-scout scout` queries.

### Cursor (`--cursor`)
- **Verify install:** Check `.cursor/rules/design-scout.mdc` (`alwaysApply: true`) and `.cursor/skills/design-scout/SKILL.md`.
- **Note:** Cursor's global User Rules UI is stored in Cursor's internal app database rather than plain markdown files. Installing with `--cursor --project /path/to/repo` is the most reliable way to ensure Cursor automatically loads `.cursor/rules/design-scout.mdc` in Agent/Composer sessions.

### Windsurf (`--windsurf`)
- **Verify install:**
  - Global: `~/.codeium/windsurf/memories/global_rules.md` + `~/.windsurf/skills/design-scout/SKILL.md`.
  - Project: `.windsurf/rules/design-scout.md`, `.windsurf/workflows/design-scout.md`, and `.windsurf/skills/design-scout/`.
- **Usage:** Trigger `/design-scout` workflow in Cascade (project install) or ask Cascade to use the `design-scout` skill.

### GitHub Copilot (`--copilot`)
- **Verify install:**
  - Project (VS Code Copilot): `.github/copilot-instructions.md`, `.github/instructions/design-scout.instructions.md`, and `.github/prompts/design-scout.prompt.md`.
  - Global (Copilot CLI): `~/.copilot/copilot-instructions.md` and `~/.copilot/skills/design-scout/`.
- **Usage:** In VS Code Copilot Chat (Agent mode), run `/design-scout` from `.github/prompts/design-scout.prompt.md`.

### OpenCode (`--opencode`)
- **Verify install:** Check `~/.config/opencode/skills/design-scout/SKILL.md`, `~/.config/opencode/commands/design-scout.md`, and `~/.config/opencode/AGENTS.md`.
- **Usage:** Run `/design-scout` in OpenCode.

### Cline & Roo Code (`--cline`)
- **Verify install:**
  - Global: `~/Documents/Cline/Rules/design-scout.md` and `~/.cline/skills/design-scout/SKILL.md`.
  - Project: `.clinerules/design-scout.md`, `.clinerules/workflows/design-scout.md`, `.roo/rules/design-scout.md`, and `.roo/commands/design-scout.md`.
- **Usage:** Run `/design-scout` in Cline or Roo Code, or mention `design-scout` in your prompt.

### Open Agent Skills (`--agents`)
- **Verify install:** Check `~/.agents/skills/design-scout/SKILL.md` (global) or `<repo>/.agents/skills/design-scout/SKILL.md` (project).
- **Usage:** Automatically discovered by any tool implementing the [agentskills.io](https://agentskills.io/specification) open skill directory standard.

---

## Troubleshooting

### `design-scout: command not found`
Global `install` attempts `npm link`, which can fail if npm's global bin directory is not writable or not in `PATH`.
- **Fix:** Either invoke via `node /path/to/design-scout/bin/design-scout.mjs <command>` or add npm's global prefix (`npm prefix -g`) to your `PATH` and run `npm link` inside the `design-scout` repo.
- Global installed `SKILL.md` files already embed the absolute `node "/path/to/design-scout/bin/design-scout.mjs"` command, so AI agents work even without `npm link`.

### `design-scout inspect` returns `[BLOCKED] HTTP 403`
Some sites use Cloudflare or WAF bot protection that blocks non-browser HTTP clients.
- **Expected behavior:** DesignScout never attempts to bypass CAPTCHAs or bot challenges. Pick the next verified live URL from your Phase 2 gallery search results, or open the blocked site visually if your AI platform has a browser tool.

### `design-scout inspect` refuses `http://localhost:3000`
By default, `inspect` blocks loopback and private network addresses to prevent SSRF.
- **Fix:** Pass `--allow-local` explicitly when inspecting your own local dev server:
  ```bash
  design-scout inspect http://127.0.0.1:3000 --allow-local
  ```
