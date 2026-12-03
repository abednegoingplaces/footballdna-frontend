import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Your profile',
  description:
    'Your club, your predictions and your rank.',
  alternates: { canonical: '/profile' },
  robots: { index: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
