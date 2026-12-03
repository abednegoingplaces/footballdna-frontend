'use client'

// Pill row for picking the active league. Scrolls sideways on small screens.

import { leagueName, useLeague } from '@/lib/league'

export function LeagueSwitcher({ className = '' }: { className?: string }) {
  const { league, setLeague, leagues } = useLeague()
  return (
    <div className={`flex gap-xs overflow-x-auto no-scrollbar ${className}`}>
      {leagues.map((l) => {
        const active = l.code === league
        return (
          <button
            key={l.code}
            onClick={() => setLeague(l.code)}
            className={`flex items-center gap-xs shrink-0 px-md py-xs rounded-full border font-label-caps text-[11px] uppercase tracking-wider transition-all cursor-pointer ${
              active
                ? 'bg-primary-container text-on-primary-fixed border-primary-container font-bold'
                : 'border-outline-variant/30 text-on-surface-variant hover:text-on-surface hover:bg-white/[0.04]'
            }`}
          >
            {l.emblem && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={l.emblem} alt="" className="w-4 h-4 object-contain" />
            )}
            {leagueName(l.code)}
          </button>
        )
      })}
    </div>
  )
}
