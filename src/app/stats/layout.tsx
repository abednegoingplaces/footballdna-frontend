import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Match stats',
  description:
    'Shot maps and expected goals (xG) from StatsBomb match data.',
  alternates: { canonical: '/stats' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
