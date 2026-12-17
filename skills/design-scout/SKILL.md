---
name: design-scout
description: Use when a website or UI looks generic, AI-generated, or amateur ("AI slop"), when redesigning a landing page, app, or portfolio to professional agency quality, or when designing a new website from scratch and seeking live real-world design inspiration.
---

# DesignScout

## Overview

Transform AI-slop websites into agency-grade interfaces by **scouting real, high-craft live websites on the internet**, extracting their actual CSS/font/color/layout DNA, and synthesizing an original design system for the product in front of you. Never rely on model-memory templates or swap purple-glow slop for generic beige-serif slop.

## When to Use

- Redesigning an existing website, landing page, SaaS marketing site, portfolio, or dashboard that shows AI-slop tells (purple/cyan gradients, `bg-clip-text`, blurred glow orbs, emoji chrome, hype copy, cookie-cutter 3-card grids).
- Designing a new website or landing page from scratch where the user wants standout, professional real-world craft.
- Auditing a frontend codebase for visual, typographic, copy, or motion slop.

## Non-Negotiable Rules

1. **No design from memory alone.** You MUST run live web searches across curated design galleries and inspect at least 2 verified live reference URLs before writing your design spec or UI code. (Only skip live fetches if the environment genuinely has no web search and no network access — and explicitly tell the user.)
2. **Never fabricate URLs or tokens.** Every reference URL you cite must come from a live search result in this session and be verified via `{{CLI_CMD}} inspect` (or a visible browser tool). If an origin returns `blocked` (HTTP 403/429/Cloudflare), do not guess its tokens or bypass challenges — move to the next shortlisted URL or open it in the host's browser tool.
3. **Never swap one slop template for another.** Do not default to purple-cyan dark mode OR the secondary AI cliché (warm beige `#F4F2ED` + vermilion `#D94826` + `Instrument Serif` + `01/02/03` hairline grid) unless live references for this exact product genuinely point there.
4. **Synthesize principles, never plagiarize.** Extract typography discipline, neutral ramp calibration, section pacing, and focal restraint. Never copy another site's copy, logo, artwork, or 1:1 layout.
5. **Preserve the real product.** Never rename the user's product or invent unverified claims (`SOC2 Type II`, `99.99% SLA`, `10,000+ teams`).

## 5-Phase Execution Contract

Follow these phases in order. Do not jump straight to UI code.

### Phase 1: Audit & Diagnose (Existing Sites Only)

- If existing frontend files exist, run:
  ```bash
  {{CLI_CMD}} audit <project-dir> --strict
  ```
- Read the existing pages/components (and screenshot the live page if your platform has a browser tool).
- Record: what the product actually does, who uses it, real brand assets to preserve, and every confirmed slop finding.
- *Greenfield projects (no existing frontend files):* Skip `audit`; write a 2-sentence product & audience brief and proceed straight to Phase 2.

### Phase 2: Deep Live Internet Scouting

- Generate domain-targeted gallery search queries:
  ```bash
  {{CLI_CMD}} scout "<product topic>" --category <saas|ai|devtool|agency|ecommerce|editorial|finance|portfolio> --mood <editorial|minimal|swiss|warm|dark-technical|luxury>
  ```
- Execute **at least 3 to 5 live web searches** using your platform's web search tool across curated galleries (Godly, InstaLanding.ai, Awwwards, SiteInspire, Minimal Gallery, Mobbin, Lapa Ninja, Curated.design, Typewolf, Fonts In Use) and real category leaders. For single-file HTML landing page and motion references, you can also read `https://instalanding.ai/llms.txt` to shortlist verified URLs. Read [references/galleries.md](./references/galleries.md) for domain-specific scouting tactics.
- Shortlist **3 to 5 verified live URLs** that fit this product's audience and character. Pick **2 to 3 complementary references**:
  1. **Layout & Pacing Reference** (section cadence, hero composition, whitespace ratio)
  2. **Typography & Palette Reference** (font pairing, neutral ramp, accent restraint)
  3. **Craft & Interaction Reference** (navigation quietness, micro-details, product framing)

### Phase 3: Live Reference DNA Extraction

- Run the deterministic inspector on your shortlisted live URLs:
  ```bash
  {{CLI_CMD}} inspect <url1> <url2> <url3>
  ```
- If your platform has a browser tool, also visually inspect the top 1–2 references to observe composition, focal hierarchy, and whitespace proportions that CSS alone cannot show.
- Record the extracted facts: loaded font families, type scale & `clamp()` usage, CSS custom properties, surface/ink/accent colors, polarity, container widths, radii, shadow restraint, and header nav link count.

### Phase 4: Reference-Backed Design Spec

Before editing UI code, present a concise **Design Direction & Token Spec** following [references/synthesis-playbook.md](./references/synthesis-playbook.md). Every spec MUST include these exact slots:
- **Cited Live References (2–3):** Verified URL + 1 line on the specific craft quality extracted from each.
- **Product World & Character:** Concrete 3-word character grounded in the product (ban empty buzzwords like "modern", "sleek", "clean").
- **Color System:** Exact hex/oklch neutral ramp (canvas, surface, border, 3 ink roles) + 1 accent (>= 4.5:1 contrast).
- **Typography System:** 1–2 real font families (loaded via Google Fonts / `next/font` / `@font-face`), size scale, weights 400–600, tracking rules.
- **Section Rhythm & Hero Focal Moment:** Exact section sequence, container max-width, and one real product-grounded visual moment (no filler blobs).
- **Motion Tokens:** Single easing curve, explicit transition properties, zero gratuitous loops.

### Phase 5: Rebuild & Verify

- Implement the redesign cleanly in the project's existing stack using [references/slop-rubric.md](./references/slop-rubric.md) to eliminate every AI-slop tell.
- Re-run the auditor in strict mode until it passes cleanly:
  ```bash
  {{CLI_CMD}} audit <project-dir> --strict
  ```
- Run the project's real build / typecheck / lint commands. If browser tools are available, verify both desktop (`1440px`) and mobile (`390px`) renders.

## Rationalization Counters

| Excuse / Pressure | Reality |
|---|---|
| "The user is in a rush — skip live scouting and redesign from memory" | Scouting + `inspect` takes under a minute and prevents generic AI templates. Even under time pressure, run at least 3 live searches and inspect 2 live URLs before coding. |
| "I already know what Awwwards sites look like" | Memory-only redesigns converge on the beige + vermilion + `Instrument Serif` + `01/02/03` cliché. Live scouting yields domain-specific craft. |
| "Site returned 403, so I'll estimate its palette and fonts" | Never fabricate tokens for an uninspected URL. Pick the next shortlisted URL from your live search results or open it in a browser tool. |
| "I'll add SOC2 / 99.99% SLA / 10k teams to make the hero feel credible" | Never invent product claims or rename the product. Use only facts present in the user's site or explicitly supplied by the user. |

## Red Flags — Stop and Correct

- About to write CSS/JSX without having executed live web searches and `inspect`
- Reaching for purple-cyan gradients, `bg-clip-text`, `blur-3xl` orbs, OR warm-stone + vermilion + `Instrument Serif` + `01/02/03` by default
- Citing a reference URL you did not obtain from a live search or verify in this session
- Skipping `{{CLI_CMD}} audit --strict` after implementing the redesign
