// ── Club colours ────────────────────────────────────────────────────────
// Used for card gradients behind crests. Big clubs get their real primary
// colour; any other club gets a stable colour derived from its name, so the
// same club always looks the same without maintaining a full list.

const CLUB_COLORS: Record<string, string> = {
  ARSENAL: '#EF0107', 'MANCHESTER CITY': '#6CABDD', 'MANCHESTER UNITED': '#DA291C',
  LIVERPOOL: '#C8102E', CHELSEA: '#034694', TOTTENHAM: '#132257', 'NEWCASTLE': '#241F20',
  'ASTON VILLA': '#670E36', 'REAL MADRID': '#FEBE10', BARCELONA: '#A50044',
  'ATLETICO': '#CB3524', 'BAYERN': '#DC052D', 'DORTMUND': '#FDE100', 'LEVERKUSEN': '#E32221',
  JUVENTUS: '#000000', 'INTER': '#0068A8', 'MILAN': '#FB090B', NAPOLI: '#12A0D7',
  ROMA: '#8E1F2F', 'PARIS SAINT-GERMAIN': '#004170', MARSEILLE: '#2FAEE0',
}

function hashColor(name: string): string {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360
  return `hsl(${h} 55% 38%)`
}

export function teamColor(name?: string | null): string {
  if (!name) return '#2a2a2a'
  const key = name.toUpperCase()
  const hit = Object.keys(CLUB_COLORS).find((k) => key.includes(k))
  return hit ? CLUB_COLORS[hit] : hashColor(key)
}

export function teamGradient(name?: string | null): string {
  const c = teamColor(name)
  return `linear-gradient(135deg, color-mix(in srgb, ${c} 80%, transparent) 0%, color-mix(in srgb, ${c} 20%, transparent) 50%, #0b1120 100%)`
}
