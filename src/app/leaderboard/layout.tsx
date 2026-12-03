import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Leaderboard',
  description:
    'See how FootballDNA fans rank, overall and league by league.',
  alternates: { canonical: '/leaderboard' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
