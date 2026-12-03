import { SiteShell } from '@/components/layout/SiteShell'

/** Simple, readable layout for policy pages. */
export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string
  updated: string
  children: React.ReactNode
}) {
  return (
    <SiteShell>
      <article className="max-w-3xl mx-auto px-gutter py-xl">
        <h1 className="font-display-md text-display-md text-on-background uppercase">{title}</h1>
        <p className="mt-xs text-[13px] text-on-surface-variant">Last updated {updated}</p>
        <div className="mt-lg space-y-md text-on-surface-variant leading-relaxed [&_h2]:font-headline-md [&_h2]:text-[18px] [&_h2]:font-bold [&_h2]:text-on-background [&_h2]:pt-md [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_a]:text-primary-container [&_a]:underline">
          {children}
        </div>
      </article>
    </SiteShell>
  )
}
