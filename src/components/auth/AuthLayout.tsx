import Link from 'next/link'
import { Logo } from '@/components/brand/Logo'

/** Same two-column frame as the sign-in page: real photo left, form right. */
export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-on-background">
      <div className="relative hidden lg:block">
        <img
          src="/images/heroes/pitch-aerial.jpg"
          alt="A football at a player's feet on the pitch"
          className="absolute inset-0 w-full h-full object-cover object-[72%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-transparent to-background/40" />
      </div>
      <div className="flex flex-col px-gutter py-lg">
        <Link href="/" aria-label="FootballDNA home" className="self-start">
          <Logo />
        </Link>
        <main className="flex-1 flex items-center justify-center py-xl">
          <div className="w-full max-w-sm">{children}</div>
        </main>
      </div>
    </div>
  )
}

export const authInputCls =
  'w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-3 px-4 text-on-surface focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/15 transition-colors placeholder:text-on-surface-variant/50'
export const authLabelCls = 'block text-[13px] font-semibold text-on-surface-variant mb-1.5'
