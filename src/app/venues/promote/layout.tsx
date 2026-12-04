import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Feature your venue',
  description: 'Put your sports bar or fan zone at the top of FootballDNA Watch Parties in your country, with a deal for fans.',
  alternates: { canonical: '/venues/promote' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
