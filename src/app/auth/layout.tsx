import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sign in',
  description:
    'Sign in or create a free FootballDNA account to start predicting.',
  alternates: { canonical: '/auth' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
