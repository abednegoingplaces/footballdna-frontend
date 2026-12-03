import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Watch parties',
  description:
    'Find sports bars and fan screenings showing the big games near you.',
  alternates: { canonical: '/venues' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
