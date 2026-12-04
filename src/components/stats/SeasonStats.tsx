'use client'

// This season's and last season's real league numbers (football-data.org):
// top scorers with assists and per-game rates, and team attack/defence rates.

import { useEffect, useState } from 'react'
import { LeagueSwitcher } from '@/components/layout/LeagueSwitcher'
import { Skeleton, SlowLoadingNote, TeamCrest } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { leagueName, useLeague } from '@/lib/league'
import type { SeasonStats as Stats } from '@/types'

type Which = 'current' | 'last'

function Tile({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="rounded-2xl border border-outline-variant/30 p-md">
      <p className="text-[12px] text-on-surface-variant">{label}</p>
      <p className="mt-1 font-headline-md text-[20px] font-bold text-on-background truncate">{value ?? '-'}</p>
    </div>
  )
}

function Form({ form }: { form?: string | null }) {
  if (!form) return <span className="text-on-surface-variant">-</span>
  return (
    <span className="flex gap-0.5">
      {form.split(',').map((r, i) => (
        <span
          key={i}
          title={r === 'W' ? 'Win' : r === 'D' ? 'Draw' : 'Loss'}
          className={`w-5 h-5 rounded text-[10px] font-bold flex items-center justify-center ${
            r === 'W' ? 'bg-primary-container text-on-primary-fixed' : r === 'D' ? 'bg-surface-variant text-on-surface' : 'bg-error-container text-on-error-container'
          }`}
        >
          {r}
        </span>
      ))}
    </span>
  )
}

export function SeasonStats() {
  const { league } = useLeague()
  const [which, setWhich] = useState<Which>('current')
  const [current, setCurrent] = useState<number | null>(null) // start year of the current season
  const [data, setData] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let live = true
    setLoading(true)
    setError('')
    const season = which === 'last' && current ? current - 1 : undefined
    api
      .seasonStats(league, season)
      .then((d) => {
        if (!live) return
        setData(d)
        if (which === 'current' && d.season_start_year) setCurrent(d.season_start_year)
      })
      .catch((e) => live && setError(e instanceof ApiError ? e.message : 'Could not load season stats.'))
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [league, which, current])

  const seasonLabel = (w: Which) =>
    current ? (w === 'current' ? `${current}/${String(current + 1).slice(2)}` : `${current - 1}/${String(current).slice(2)}`) : w === 'current' ? 'This season' : 'Last season'

  return (
    <section className="space-y-md" aria-busy={loading}>
      <div className="flex flex-wrap items-end justify-between gap-md">
        <div>
          <h2 className="font-display-md text-[28px] text-on-background uppercase">Season stats</h2>
          <p className="text-on-surface-variant text-[14px]">
            {leagueName(league)}, {data?.season ?? seasonLabel(which)}. {which === 'current' ? 'Updated through the season.' : 'Final numbers.'}
          </p>
        </div>
        <div className="flex gap-xs" role="tablist" aria-label="Season">
          {(['current', 'last'] as Which[]).map((w) => (
            <button
              key={w}
              role="tab"
              aria-selected={which === w}
              onClick={() => setWhich(w)}
              className={`px-md py-1.5 rounded-full border text-[13px] cursor-pointer ${
                which === w ? 'bg-primary-container text-on-primary-fixed border-primary-container font-bold' : 'border-outline-variant/40 text-on-surface-variant'
              }`}
            >
              {w === 'current' ? 'This season' : 'Last season'} ({seasonLabel(w)})
            </button>
          ))}
        </div>
      </div>
      <LeagueSwitcher />

      {error && <p role="alert" className="text-on-error-container text-[14px]">{error}</p>}

      {loading ? (
        <div className="space-y-md">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
          </div>
          <Skeleton className="h-72" />
          <SlowLoadingNote loading />
        </div>
      ) : data ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
            <Tile label="Goals" value={data.summary.total_goals.toLocaleString()} />
            <Tile label="Goals per match" value={data.summary.goals_per_match} />
            <Tile label="Best attack (per game)" value={data.summary.best_attack} />
            <Tile label="Best defence (per game)" value={data.summary.best_defence} />
          </div>

          <div className="grid gap-lg lg:grid-cols-2">
            <div className="rounded-2xl border border-outline-variant/30 overflow-x-auto">
              <h3 className="px-md pt-md font-headline-md text-[16px] font-bold text-on-background">Top scorers</h3>
              <table className="w-full text-left text-[13px]">
                <thead className="text-on-surface-variant">
                  <tr>
                    <th className="p-sm pl-md">#</th><th className="p-sm">Player</th><th className="p-sm text-right">G</th>
                    <th className="p-sm text-right">A</th><th className="p-sm text-right">Pen</th><th className="p-sm text-right">Apps</th>
                    <th className="p-sm pr-md text-right">G/game</th>
                  </tr>
                </thead>
                <tbody>
                  {data.scorers.map((s) => (
                    <tr key={s.rank + s.player} className="border-t border-outline-variant/15">
                      <td className="p-sm pl-md text-on-surface-variant">{s.rank}</td>
                      <td className="p-sm">
                        <span className="flex items-center gap-xs min-w-0">
                          <TeamCrest name={s.team ?? ''} crest={s.team_crest} size={18} />
                          <span className="truncate text-on-background">{s.player}</span>
                        </span>
                      </td>
                      <td className="p-sm text-right font-bold text-on-background">{s.goals}</td>
                      <td className="p-sm text-right">{s.assists ?? 0}</td>
                      <td className="p-sm text-right">{s.penalties ?? 0}</td>
                      <td className="p-sm text-right">{s.played}</td>
                      <td className="p-sm pr-md text-right">{s.goals_per_game ?? '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="rounded-2xl border border-outline-variant/30 overflow-x-auto">
              <h3 className="px-md pt-md font-headline-md text-[16px] font-bold text-on-background">Teams</h3>
              <table className="w-full text-left text-[13px]">
                <thead className="text-on-surface-variant">
                  <tr>
                    <th className="p-sm pl-md">#</th><th className="p-sm">Team</th><th className="p-sm text-right">Pts/game</th>
                    <th className="p-sm text-right">Scored/game</th><th className="p-sm text-right">Conceded/game</th><th className="p-sm pr-md">Form</th>
                  </tr>
                </thead>
                <tbody>
                  {data.teams.map((t) => (
                    <tr key={(t.group ?? '') + t.team} className="border-t border-outline-variant/15">
                      <td className="p-sm pl-md text-on-surface-variant">{t.position}</td>
                      <td className="p-sm">
                        <span className="flex items-center gap-xs min-w-0">
                          <TeamCrest name={t.team} crest={t.crest} size={18} />
                          <span className="truncate text-on-background">{t.team}</span>
                        </span>
                      </td>
                      <td className="p-sm text-right font-bold text-on-background">{t.points_per_game ?? '-'}</td>
                      <td className="p-sm text-right">{t.scored_per_game ?? '-'}</td>
                      <td className="p-sm text-right">{t.conceded_per_game ?? '-'}</td>
                      <td className="p-sm pr-md"><Form form={t.form} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-[12px] text-on-surface-variant">Data: football-data.org. G = goals, A = assists, Apps = appearances.</p>
        </>
      ) : null}
    </section>
  )
}
