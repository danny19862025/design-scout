# AI-Slop Diagnostic Rubric & Agency-Craft Replacements

Use this rubric alongside `design-scout audit --strict` during **Phase 1 (Audit)** and **Phase 5 (Rebuild & Verify)**.

## Primary AI Slop (First-Generation Vibecoded Tells)

| Slop Tell | Why It Reads Amateur | Agency-Craft Replacement |
|---|---|---|
| Purple/indigo-to-cyan/pink gradients (`from-purple-600 to-cyan-500`) | Default LLM hero/button palette; immediately signals generated UI | One tinted neutral ramp (canvas -> raised surface -> hairline border -> 3 ink levels) + 1 deliberate accent with >= 4.5:1 contrast |
| Gradient text (`bg-clip-text text-transparent`) | Low contrast, gimmicky, competes with real content | Solid primary ink; build visual authority through scale contrast, tight display tracking, and crisp pairing |
| Decorative blurred glow orbs (`blur-3xl rounded-full`) | Visual filler hiding lack of a real hero concept | Calm negative space framing one authentic focal moment (real product UI preview, photography, crisp diagram, or tactile object) |
| Neon/colored glow shadows (`shadow-purple-500/40`) | Muddy surfaces and fake depth | On dark themes: 1px translucent hairlines + subtle surface steps. On light themes: restrained neutral shadows |
| Emoji chrome (`🚀`, `✨`, `🔥` in headings/buttons/badges) | Breaks typographic voice and alignment | One consistent line-icon set (e.g., Lucide, Phosphor, Heroicons) at one uniform size and stroke weight, inheriting text ink |
| Cliché pill badges (`New ✨`, `Beta 🚀`, `AI-Powered 2.0`) | Noisy decoration above every hero headline | Drop decorative pills entirely, or render quiet inline metadata text without pill borders or sparkles |
| Empty hype copy (`Supercharge`, `Revolutionize`, `Seamless`, `Unlock the power`) | Could describe any product; destroys trust | Concrete, factual headline naming what the product does and for whom, grounded strictly in real product facts |
| 3 identical centered icon cards in a row | Cookie-cutter template cadence | Asymmetric proportions: lead with one dominant product view or feature, pair with compact supporting details, vary rhythm between sections |
| Gratuitous `animate-pulse`, `animate-bounce`, `transition-all` | Distracting motion and janky repaints | Explicit `transition-colors` / `transition-[transform,opacity]` on a single easing curve (`cubic-bezier(0.22, 1, 0.36, 1)`); no idle loops |

## Secondary AI Slop (Watch Out for New Clichés!)

Even when avoiding purple neon, agents frequently fall into a **second template** if they skip live internet scouting:
- Defaulting every single website to warm beige `#F4F2ED` + vermilion `#D94826` + `Instrument Serif` italic + `Inter` + `JetBrains Mono` + `01 / 02 / 03` hairline grids.
- Stuffing unverified badges (`SOC2 Type II`, `99.99% SLA`, `Trusted by 10,000+ teams`) into every hero.
- Overusing `uppercase tracking-widest` mono eyebrows above every section heading.

**The antidote:** Let the **live inspected references** and the **actual product's domain** dictate polarity (light vs dark vs high-contrast editorial), typeface personality, accent hue, and structural grid.

## Craft Verification Checklist

- [ ] `design-scout audit <dir> --strict` exits `0` with zero `HIGH` and zero `MEDIUM` findings
- [ ] Every spacing step sits on a consistent 4px/8px scale; section gaps are clearly larger than intra-group gaps
- [ ] Navigation is quiet (logo/wordmark + 3–6 links + at most 1 primary CTA button)
- [ ] Palette uses 1 cohesive neutral ramp, 3 ink roles (primary, secondary, muted), and 1 accent meeting WCAG AA contrast (>= 4.5:1)
- [ ] Typography uses at most 2 intentional families (loaded cleanly), weights 400–600, `tabular-nums` on numbers, and fluid `clamp()` display sizing where appropriate
- [ ] Zero fabricated product claims, zero renamed brands, zero placeholder `[Lorem ipsum]` or `123,456` noise
- [ ] Mobile (`390px`) and desktop (`1440px`) viewports stack cleanly with zero horizontal overflow
