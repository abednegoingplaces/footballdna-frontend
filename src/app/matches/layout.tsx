import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Fixtures, live scores and tables',
  description:
    'Premier League, Champions League, La Liga, Serie A, Bundesliga and Ligue 1 fixtures, live scores, results and league tables.',
  alternates: { canonical: '/matches' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
