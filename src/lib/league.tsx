'use client'

// ── Selected league ─────────────────────────────────────────────────────
// One league is "active" across the whole site (matches, predictions, tables,
// leaderboard). The choice is remembered in localStorage so it survives
// reloads. The league list comes from the backend; LEAGUES is a fallback so
// the switcher still renders if that request fails.

import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '@/lib/api'
import type { Competition, Match } from '@/types'

export const LEAGUES: Competition[] = [
  { code: 'PL', name: 'Premier League' },
  { code: 'CL', name: 'Champions League' },
  { code: 'PD', name: 'La Liga' },
  { code: 'SA', name: 'Serie A' },
  { code: 'BL1', name: 'Bundesliga' },
  { code: 'FL1', name: 'Ligue 1' },
]

/** Short, familiar names (football-data calls La Liga "Primera Division"). */
export const SHORT_NAME: Record<string, string> = {
  PL: 'Premier League',
  CL: 'Champions League',
  PD: 'La Liga',
  SA: 'Serie A',
  BL1: 'Bundesliga',
  FL1: 'Ligue 1',
  WC: 'World Cup 2026',
}

export function leagueName(code?: string | null): string {
  if (!code) return ''
  return SHORT_NAME[code] ?? code
}

/** "Matchday 14" for league games; stage name for cup knockouts. */
export function matchLabel(m: Match): string {
  const league = leagueName(m.competition_code)
  const knockout = m.stage && !/regular|league/i.test(m.stage)
  const detail = knockout ? m.stage : m.matchday ? `Matchday ${m.matchday}` : m.stage
  return [league, detail].filter(Boolean).join(' · ')
}

const STORAGE_KEY = 'fdna_league'

interface LeagueState {
  league: string
  setLeague: (code: string) => void
  leagues: Competition[]
  current?: Competition
}

const LeagueContext = createContext<LeagueState | null>(null)

export function LeagueProvider({ children }: { children: React.ReactNode }) {
  const [league, setLeagueState] = useState('PL')
  const [leagues, setLeagues] = useState<Competition[]>(LEAGUES)

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved) setLeagueState(saved)
    api
      .competitions()
      .then((list) => list.length && setLeagues(list))
      .catch(() => {})
  }, [])

  const setLeague = (code: string) => {
    setLeagueState(code)
    window.localStorage.setItem(STORAGE_KEY, code)
  }

  const current = leagues.find((l) => l.code === league)
  return (
    <LeagueContext.Provider value={{ league, setLeague, leagues, current }}>
      {children}
    </LeagueContext.Provider>
  )
}

export function useLeague(): LeagueState {
  const ctx = useContext(LeagueContext)
  if (!ctx) throw new Error('useLeague must be used inside <LeagueProvider>')
  return ctx
}
