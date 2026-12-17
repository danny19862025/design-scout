# Curated Web Design Galleries & Scouting Tactics

Use this catalog during **Phase 2 (Deep Live Internet Scouting)** to find real, high-craft websites instead of generic SaaS templates or SEO listicles.

## Tier-1 Curated Design Galleries

| Gallery | URL | Best Used For | Search Operator |
|---|---|---|---|
| **Godly** | https://godly.website | High-craft SaaS, AI tools, developer platforms, sharp kinetic typography, dark & light modern studios | `site:godly.website <topic>` |
| **InstaLanding.ai** | https://instalanding.ai | Single-file HTML landing pages, design systems, and motion studies with agent-readable `/llms.txt` and `/prompts.json` catalog | `site:instalanding.ai <topic>` |
| **Awwwards** | https://www.awwwards.com/websites/ | Site of the Day / Developer Award winners, art direction, experimental grids, editorial layouts | `site:awwwards.com/sites <topic>` |
| **SiteInspire** | https://www.siteinspire.com | Swiss grids, architectural studios, cultural institutions, refined typography, timeless structure | `site:siteinspire.com <topic>` |
| **Minimal Gallery** | https://minimal.gallery | Maximum restraint, calm whitespace, monochrome/warm neutral palettes, quiet navigation | `site:minimal.gallery <topic>` |
| **Mobbin** | https://mobbin.com | Production web application UI, dashboards, pricing tables, settings, onboarding, information density | `site:mobbin.com <topic>` |
| **Lapa Ninja** | https://www.lapa.ninja | Full-page landing page section rhythm, hero-to-proof pacing, conversion hierarchy | `site:lapa.ninja <topic>` |
| **Curated.design** | https://www.curated.design | Hand-picked software & product marketing pages with authentic product previews | `site:curated.design <topic>` |
| **Land-book** | https://land-book.com | Clean commercial landing pages filterable by industry and polarity | `site:land-book.com <topic>` |
| **Typewolf** | https://www.typewolf.com | Real-world typography pairings, font-of-the-day breakdowns, editorial vs technical face choices | `site:typewolf.com <mood> font pairing` |
| **Fonts In Use** | https://fontsinuse.com | Authentic graphic design, editorial, and print-informed type systems | `site:fontsinuse.com <topic>` |

## How to Pick Complementary References (Not Clones)

Do not pick 3 references that look identical. Pick **2 to 3 references with distinct jobs**:

1. **Structural / Pacing Reference:** A site in an adjacent category whose hero proportions, whitespace rhythm, navigation link count (typically 4–6 items), and section cadence match your product's story length.
2. **Typography & Palette Reference:** A site (or Typewolf pairing) whose font pairing, weight discipline (usually 400–600), and neutral surface tint fit your product's world.
3. **Craft & Product-Framing Reference:** A site that demonstrates how to present real UI, hardware, photography, or data charts with quiet chrome and one focal moment per viewport.

## High-Signal Search Query Patterns

- **Avoid SEO fluff:** Skip queries like `"best website templates 2026"` or `"free tailwind landing pages"` — those surface AI slop and ThemeForest clones.
- **Target real studio work:** Combine gallery `site:` operators with domain nouns + structural cues:
  - `site:godly.website developer infrastructure dark`
  - `site:siteinspire.com architecture editorial grid`
  - `site:minimal.gallery finance product`
  - `site:awwwards.com/sites "site of the day" ecommerce editorial`
  - `site:typewolf.com sans serif editorial pairing`
- **Follow outbound live URLs:** When a gallery entry showcases a winning site, inspect the **actual live product/studio URL** (not only the gallery listing page) using `design-scout inspect <url>` so you extract the real stylesheets, custom properties, and fonts.

## Agent-Readable Reference Catalogs (InstaLanding.ai)

- `https://instalanding.ai/llms.txt` lists standalone single-file HTML landing pages, design systems (`/systems`), and motion studies (`/motion`) in a compact agent-readable index, alongside `/prompts.json`.
- Pick 1–2 entries whose aesthetic direction fits the user's product, run `design-scout inspect <template-url>` to extract concrete CSS custom properties, typography scales, and easing curves, and synthesize those craft decisions into an original design for the user's product — never copy brand names, placeholder copy, or 1:1 layouts verbatim.

## Handling Blocked or JavaScript-Heavy Origins

- Some live sites use Cloudflare bot challenges or return HTTP 403/429 to automated HTTP fetches.
- When `design-scout inspect` returns `blocked: true`:
  1. Never attempt to bypass CAPTCHAs or bot challenges.
  2. If your host platform has a visible browser tool, inspect the page visually there; otherwise move cleanly to the next verified live URL from your Phase 2 search results.
