export const SLOP_RULES = [
  {
    id: 'purple-gradient-slop',
    severity: 'HIGH',
    category: 'color',
    pattern: /(?:^|[\s"'`])(?:from|via)-(?:purple|violet|fuchsia|indigo)-[4-7]00[^\n"'`]{0,60}\b(?:to|via)-(?:cyan|blue|pink|fuchsia)-[3-6]00\b|(?:^|[\s"'`])(?:from|via)-(?:cyan|blue|pink)-[3-6]00[^\n"'`]{0,60}\b(?:to|via)-(?:purple|violet|fuchsia|indigo)-[4-7]00\b|linear-gradient\([^;}{]{0,160}(?:#(?:7c3aed|8b5cf6|9333ea|a855f7|6366f1)|\b(?:purple|violet)\b)[^;}{]{0,120}(?:#(?:06b6d4|3b82f6|ec4899|22d3ee)|\b(?:cyan|pink|blue)\b)/i,
    message: 'Generic AI purple/indigo-to-cyan/pink gradient surface; replace with a domain-grounded neutral ramp and restrained accent.',
  },
  {
    id: 'gradient-text-slop',
    severity: 'HIGH',
    category: 'typography',
    pattern: /\bbg-clip-text\b|-webkit-background-clip\s*:\s*text\b/i,
    message: 'Gradient text fill detected; use solid high-contrast ink and build hierarchy through scale and type pairing.',
  },
  {
    id: 'blurred-orb-blob',
    severity: 'HIGH',
    category: 'visuals',
    pattern: /\bblur-(?:2xl|3xl)\b[^"'\`\n]*\brounded-full\b|\brounded-full\b[^"'\`\n]*\bblur-(?:2xl|3xl)\b/i,
    message: 'Decorative blurred orb/blob background detected; replace filler glow orbs with authentic product imagery or calm negative space.',
  },
  {
    id: 'colored-glow-shadow',
    severity: 'HIGH',
    category: 'color',
    pattern: /\bshadow-(?:purple|violet|indigo|fuchsia|cyan|pink|blue)-[4-6]00(?:\/\d+)?\b|box-shadow\s*:\s*0\s+0\s+(?:[2-9]\d|\d{3})px\s+rgba?\(\s*(?:1[2-9]\d|2\d\d)\s*,\s*\d+\s*,\s*(?:2\d\d)/i,
    message: 'Neon/colored glow shadow detected; use crisp hairlines on dark themes or subtle neutral elevation on light themes.',
  },
  {
    id: 'sparkle-badge-slop',
    severity: 'HIGH',
    category: 'copy',
    pattern: /\b(?:New|Beta|Pro|AI|Introducing)\s*[✨🚀⚡🔥]/u,
    message: 'Cliché emoji pill badge ("New ✨" / "Beta 🚀") detected; remove decorative badges or render plain muted meta text.',
  },
  {
    id: 'emoji-ui-clutter',
    severity: 'HIGH',
    category: 'icons',
    pattern: /<(?:h[1-4]|button|a|span|li)\b[^>]*?(?<!\/)>[^<\n]*[🚀✨🔥💡⚡🎯🎉👋🌟🤖💎]/u,
    message: 'Emoji used as UI chrome/decoration; replace with a single consistent line-icon family or clean typography.',
  },
  {
    id: 'hype-copy-slop',
    severity: 'HIGH',
    category: 'copy',
    pattern: /\b(?:supercharge|revolutionize|game-changing|unlock the power|next-gen(?:eration)?\s+ai|ai-powered\s+workflow|seamlessly\s+transform|elevate\s+your\s+\w+\s+to\s+the\s+next\s+level)\b/i,
    message: 'Generic AI marketing hype copy detected; rewrite in concrete, product-specific language.',
  },
  {
    id: 'heavy-weight-heading',
    severity: 'MEDIUM',
    category: 'typography',
    pattern: /\bfont-(?:extrabold|black)\b|font-weight\s*:\s*(?:800|900)\b/i,
    message: 'Overly heavy 800/900 font weight; editorial hierarchy usually reads sharper at 400-600 with deliberate scale and tracking.',
  },
  {
    id: 'uppercase-micro-tracking',
    severity: 'MEDIUM',
    category: 'typography',
    pattern: /\btracking-(?:wider|widest)\b[^"'\`\n]*\buppercase\b|\buppercase\b[^"'\`\n]*\btracking-(?:wider|widest)\b/i,
    message: 'Widely tracked uppercase label pattern; prefer sentence case unless intentionally designed as a Swiss micro-label system.',
  },
  {
    id: 'looping-motion-slop',
    severity: 'MEDIUM',
    category: 'motion',
    pattern: /\banimate-(?:pulse|bounce|ping)\b/i,
    message: 'Looping utility animation detected; reserve continuous motion strictly for live status indicators.',
  },
  {
    id: 'catchall-transition',
    severity: 'MEDIUM',
    category: 'motion',
    pattern: /\btransition-all\b|transition\s*:\s*all\b/i,
    message: 'Catch-all `transition-all` detected; transition explicit properties (colors, opacity, transform) with one deliberate easing curve.',
  },
];

export function scanFileContent(content, relPath) {
  const lines = content.split(/\r?\n/);
  const findings = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim()) continue;
    for (const rule of SLOP_RULES) {
      if (rule.pattern.test(line)) {
        findings.push({
          ruleId: rule.id,
          severity: rule.severity,
          category: rule.category,
          file: relPath,
          line: i + 1,
          message: rule.message,
          snippet: line.trim().slice(0, 120),
        });
      }
    }
  }

  return findings;
}
