import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Predict the score',
  description:
    "Call the score of upcoming matches across Europe's top leagues. 3 points for the exact score, 1 for the right result.",
  alternates: { canonical: '/predictions' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
