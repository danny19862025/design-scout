# Reference Synthesis Playbook

How to turn raw `design-scout inspect` outputs from 2–3 live websites into an **original, cohesive Design Direction & Token Spec** without plagiarizing any reference.

## Step 1: Translate Raw DNA into Craft Principles

For each inspected live URL, extract *why* it feels professional rather than copying literal hex codes or copy:

1. **Polarity & Surface Ratio:** Notice how much of the viewport is calm canvas (`70–85%`) versus active surface/accent (`< 10%`). Check the `colors.customProperties` and `colors.topColors` distribution.
2. **Type Contrast Ratio:** Compare `typography.typeSizes` (e.g., `clamp(2.5rem, 5vw, 4.75rem)` display vs `16px` body = ~3.5x–4.5x ratio) and notice whether authority comes from scale + tight negative tracking (`-0.025em` to `-0.04em`) at weight `400–500` rather than heavy `800–900` bolding.
3. **Structural Restraint:** Check `structure.navLinkCount` (standout sites keep top nav to 3–6 items), `layout.maxWidths` (`1120px–1360px`), and `layout.radii` (consistent nested radii rather than mixing sharp `0px` corners with `9999px` pills everywhere).
4. **Motion Discipline:** Check `motion.transitions` and `motion.keyframeCount`. High-craft sites usually rely on one crisp easing curve and short `180ms–280ms` state transitions rather than constant looping animations.

## Step 2: Required Design Direction & Token Spec Template

Write this spec before touching UI code (concise, concrete, zero fluff):

```markdown
## Design Direction & Token Spec

### Cited Live References (Verified This Session)
1. **<Name> (<verified-url>)** — Extracted: <exact craft principle, e.g. asymmetric 60/40 hero split and 4-link quiet header>.
2. **<Name> (<verified-url>)** — Extracted: <exact craft principle, e.g. cool mineral neutral ramp and 400-weight large display tracking>.
3. **<Name> (<verified-url>)** — Extracted: <exact craft principle, e.g. real interactive preview anchored cleanly below the fold>.

### Product World & Character
- **Product:** <1 plain sentence from existing site/user brief — never renamed>
- **Character:** <3 concrete adjectives; no "modern/clean/sleek/premium">
- **Polarity:** <Light / Dark> grounded in <product's world>

### Color Tokens
- `--bg-canvas`: `<hex>`
- `--bg-surface`: `<hex>`
- `--border-hairline`: `<rgba/hex>`
- `--ink-primary`: `<hex>`
- `--ink-secondary`: `<hex>`
- `--ink-muted`: `<hex>`
- `--accent`: `<hex>` (contrast ratio >= 4.5:1 against its paired surface/ink)

### Typography Tokens
- **Display:** `<Real Font Family>` (`400` / `500`, `clamp(...)`, tracking `-0.03em`)
- **Body / UI:** `<Real Font Family>` (`400` / `500`, `16px`, line-height `1.55`)
- **Mono (if data/code):** `<Real Mono Family>` (`tabular-nums`)

### Layout & Section Rhythm
- Container max-width: `<e.g. 1240px>`, spacing grid: `4px/8px`
- Navigation: `<exact links + 1 CTA>`
- Hero focal moment: `<1 authentic visual built from real product content>`
- Section cadence: `1. Hero -> 2. <Proof/Product> -> 3. <Capabilities> -> 4. <Pricing/Action> -> 5. Footer`

### Motion Tokens
- Easing: `cubic-bezier(0.22, 1, 0.36, 1)`
- Durations: `180ms` interactive feedback, `420ms` single load entrance
- Explicit properties only (`color, background-color, border-color, opacity, transform`)
```

## Step 3: Originality Check Before Coding

Ask two quick questions before implementing:
1. **Substitution test:** Could you swap the product name for a random competitor and still ship this page? If yes, sharpen the headline, hero product preview, and domain palette until it belongs unmistakably to THIS product.
2. **Attribution test:** Did you copy any literal sentences, SVG brand marks, or identical section layouts from a reference? If yes, re-compose from your own product's structure while keeping only the abstract craft principles (scale, contrast, restraint, rhythm).
