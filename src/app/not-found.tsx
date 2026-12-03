import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteShell } from '@/components/layout/SiteShell'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <SiteShell>
      <div className="max-w-xl mx-auto px-gutter py-xl text-center space-y-md">
        <p className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">404</p>
        <h1 className="font-display-md text-display-md text-on-background uppercase">Offside</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant">
          That page doesn&apos;t exist. It may have moved, or the link is wrong.
        </p>
        <div className="flex justify-center gap-md pt-sm">
          <Link href="/" className="btn-primary px-lg py-sm rounded-lg font-bold">
            Go home
          </Link>
          <Link href="/matches" className="filter-chip">
            See fixtures
          </Link>
        </div>
      </div>
    </SiteShell>
  )
}
