import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Deep stats',
  description:
    "This season and last season in Europe's top leagues: top scorers, assists, team attack and defence, plus historical xG shot maps.",
  alternates: { canonical: '/stats' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
