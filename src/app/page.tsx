'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { SiteHeader, MobileNav } from '@/components/layout/SiteShell'
import { PlayerAvatar, TeamCrest } from '@/components/ui'
import { teamGradient } from '@/lib/teamColors'
import { leagueName, matchLabel, useLeague } from '@/lib/league'
import { api } from '@/lib/api'
import { matchTime } from '@/lib/format'
import type { Match, Scorer } from '@/types'


export default function Home() {
  const [countdown, setCountdown] = useState({ days: '00', hours: '00', minutes: '00', seconds: '00' })
  const [live, setLive] = useState(false)
  // Countdown targets the next scheduled fixture in any league we follow.
  const [nextMatch, setNextMatch] = useState<Match | null>(null)

  useEffect(() => {
    api
      .upcoming(1)
      .then((res) => setNextMatch(res.matches[0] ?? null))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const kickoff = nextMatch?.match_date ? new Date(nextMatch.match_date) : null
    const tick = () => {
      if (!kickoff) return
      const diff = kickoff.getTime() - Date.now()
      if (diff <= 0) {
        setLive(true)
        setCountdown({ days: '00', hours: '00', minutes: '00', seconds: '00' })
        return
      }
      const days = Math.floor(diff / 86400000)
      const hours = Math.floor((diff % 86400000) / 3600000)
      const minutes = Math.floor((diff % 3600000) / 60000)
      const seconds = Math.floor((diff % 60000) / 1000)
      setCountdown({
        days: String(days).padStart(2, '0'),
        hours: String(hours).padStart(2, '0'),
        minutes: String(minutes).padStart(2, '0'),
        seconds: String(seconds).padStart(2, '0'),
      })
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [nextMatch])

  return (
    <div className="flex flex-col min-h-screen pb-16 md:pb-0 bg-background text-on-background">
      <SiteHeader />

      <main className="pt-[72px]">
        {/* ─── Hero ─── */}
        <section className="relative w-full min-h-[90vh] flex items-center overflow-hidden">
          {/* Background layers */}
          <div className="absolute inset-0 z-0">
            <img alt="Stadium under the lights" className="w-full h-full object-cover" src="/images/heroes/hero-stadium.jpg" />
            <div className="absolute inset-0 bg-background/55" />
            <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-transparent to-background" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(10,10,10,0.65)_100%)]" />
          </div>

          <div className="relative z-10 w-full max-w-container-max mx-auto px-gutter py-xl">
            <div className="max-w-2xl mx-auto text-center flex flex-col items-center space-y-lg animate-fade-in-up">
              <p className="font-label-caps text-label-caps text-on-surface-variant uppercase tracking-widest">
                {live ? 'Matches live now' : 'Season 2026/27'}
              </p>

              {/* Title */}
              <h1 className="font-display-lg text-display-lg text-on-background leading-[1.05]">
                {"What's Your"} <br />
                <span className="text-primary-container">Football DNA?</span>
              </h1>

              {/* Subtitle */}
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl leading-relaxed">
                Pick your club. Predict every matchday across the Premier League, Champions League
                and Europe&apos;s top leagues. Climb the leaderboard all season long.
              </p>

              {/* CTA buttons */}
              <div className="flex flex-wrap gap-md pt-sm">
                <Link
                  href="/profile/build"
                  className="bg-primary-container text-on-primary-fixed px-lg py-md rounded-xl font-headline-md text-headline-md font-extrabold glow-gold transition-all duration-300 active:scale-95 text-center"
                >
                  Build My DNA
                </Link>
                <Link
                  href="/matches"
                  className="glass-card text-on-background px-lg py-md rounded-xl font-headline-md text-headline-md font-bold hover:bg-white/8 transition-all duration-300 text-center flex items-center gap-sm"
                >
                                    Fixtures
                </Link>
              </div>


            </div>
          </div>
        </section>

        {/* ─── Live / Today strip ─── */}
        <LiveStrip />

        {/* ─── Feature Cards ─── */}
        <section className="py-xl">
          <div className="max-w-container-max mx-auto px-gutter">
            <div className="flex items-end justify-between mb-lg">
              <div>
                <h2 className="font-display-md text-display-md text-on-background font-black uppercase tracking-tight">
                  Your <span className="text-primary-container">Toolkit</span>
                </h2>
                <p className="font-body-lg text-body-lg text-on-surface-variant mt-xs">
                  Everything you need to follow your club all season
                </p>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-md">
              <FeatureCard
                href="/profile/build"
                title="Fan DNA Profile"
                body="Your club, how you like the game played, and how much the rivalry matters to you."
                cta="Build your profile"
                accent="gold"
                delay={1}
              />
              <FeatureCard
                href="/predictions"
                title="Match Predictions"
                body="Call the score before kick-off. 3 points for the exact result, 1 for the right outcome."
                cta="Make Picks"
                accent="green"
                delay={2}
              />
              <FeatureCard
                href="/venues"
                title="Watch Party Finder"
                body="Find sports bars and fan screenings showing the big games near you."
                cta="Find a Zone"
                accent="gold"
                delay={3}
              />
            </div>
          </div>
        </section>

        {/* ─── Top scorers (live data) ─── */}
        <TopScorers />

        {/* ─── Countdown / CTA ─── */}
        <section className="relative py-xl overflow-hidden">
          {/* Background grid */}
          <div className="absolute inset-0 opacity-[0.04]">
            <div className="grid grid-cols-8 h-full">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="border-r border-on-background/30" />
              ))}
            </div>
          </div>
          {/* Ambient glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-primary-container/5 rounded-full blur-[120px] pointer-events-none" />

          <div className="relative z-10 max-w-container-max mx-auto px-gutter text-center space-y-lg">
            <div className="space-y-sm">
              <h2 className="font-display-md text-display-md text-on-background font-black">
                {live || !nextMatch ? (
                  <>Every matchday, <span className="text-secondary-fixed">all season</span></>
                ) : (
                  <>
                    Next <span className="text-primary-container">kick-off</span>
                    <span className="block font-headline-lg text-headline-lg text-on-background normal-case mt-sm">
                      {nextMatch.home_team} v {nextMatch.away_team}
                    </span>
                  </>
                )}
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-lg mx-auto">
                {nextMatch && !live
                  ? `${leagueName(nextMatch.competition_code)}. Get your prediction in before kick-off.`
                  : 'Catch every match as it happens.'}
              </p>
            </div>
            {!live && nextMatch && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-md md:gap-lg max-w-2xl mx-auto">
                {(['days', 'hours', 'minutes', 'seconds'] as const).map((unit) => (
                  <div key={unit} className="flex flex-col items-center gap-xs">
                    <div className="glass-card px-lg py-md rounded-2xl w-full">
                      <span className="font-display-lg text-display-md text-on-background font-black tabular-nums block text-center">
                        {countdown[unit]}
                      </span>
                    </div>
                    <span className="font-label-caps text-label-caps text-on-surface-variant uppercase">{unit}</span>
                  </div>
                ))}
              </div>
            )}
            <div className="pt-md">
              <Link
                href="/matches"
                className="inline-flex items-center gap-sm bg-primary-container text-on-primary-fixed px-lg py-md rounded-xl font-label-caps text-label-caps font-black tracking-widest uppercase transition-all active:scale-95"
              >
                <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                {live ? "See Today's Matches" : 'View Fixtures'}
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* ─── Footer ─── */}
      <footer className="w-full py-xl bg-surface-container-lowest border-t border-outline-variant/20">
        <div className="max-w-container-max mx-auto px-gutter">
          <div className="flex flex-col md:flex-row justify-between items-center gap-lg">
            <div className="flex flex-col items-center md:items-start gap-xs">
              <span className="font-headline-md text-headline-md text-primary-container font-black">FootballDNA</span>
              <p className="font-body-md text-body-md text-on-surface-variant">
                © 2026 FootballDNA. All Rights Reserved.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-md">
              <Link className="font-body-md text-[13px] text-on-surface-variant hover:text-secondary-fixed transition-colors" href="#">Terms of Service</Link>
              <Link className="font-body-md text-[13px] text-on-surface-variant hover:text-secondary-fixed transition-colors" href="#">Privacy Policy</Link>
              <Link className="font-body-md text-[13px] text-on-surface-variant hover:text-secondary-fixed transition-colors" href="#">Fan Support</Link>
            </div>
          </div>
        </div>
      </footer>

      <MobileNav />
    </div>
  )
}

/* ─── Sub-components ────────────────────────────────────────────── */

function FeatureCard({
  href,
  title,
  body,
  cta,
  accent,
  delay,
}: {
  href: string
  title: string
  body: string
  cta: string
  accent: 'gold' | 'green'
  delay: number
}) {
  const glowClass = accent === 'gold' ? 'glow-gold' : 'glow-green'
  return (
    <Link
      href={href}
      className={`glass-card group p-lg rounded-2xl flex flex-col gap-md transition-all duration-500 hover:-translate-y-2 ${glowClass} animate-fade-in-up-delay-${delay}`}
    >
      <h3 className="font-headline-lg text-headline-lg text-on-background">{title}</h3>
      <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed flex-1">{body}</p>
      <div className="mt-auto pt-sm flex items-center text-primary-container font-bold font-label-caps text-label-caps uppercase gap-xs group-hover:gap-sm transition-all">
        {cta}
        <span className="material-symbols-outlined text-[18px] group-hover:translate-x-0.5 transition-transform">chevron_right</span>
      </div>
    </Link>
  )
}

/** Pulls live/today fixtures from the backend; renders nothing if there's
 *  no data or the API is unreachable, so the homepage degrades gracefully. */
function LiveStrip() {
  const [matches, setMatches] = useState<Match[]>([])
  const [anyLive, setAnyLive] = useState(false)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const liveRes = await api.live()
        let list = liveRes?.matches ?? []
        let isLive = list.length > 0
        if (list.length === 0) {
          const today = await api.today()
          list = today?.matches ?? []
          isLive = false
        }
        if (!cancelled) {
          setMatches(list.slice(0, 8))
          setAnyLive(isLive)
        }
      } catch {
        /* ignore — strip stays hidden */
      }
    }
    load()
    const id = setInterval(load, 60000)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [])

  if (matches.length === 0) return null

  return (
    <section className="border-y border-outline-variant/15 bg-surface-container-low/30">
      <div className="max-w-container-max mx-auto px-gutter py-md">
        <div className="flex items-center gap-sm mb-sm">
          <span className={anyLive ? 'badge-live' : 'badge-scheduled'}>{anyLive ? 'Live now' : 'Today'}</span>
          <Link href="/matches" className="ml-auto font-label-caps text-[11px] text-primary-container uppercase hover:underline flex items-center gap-xs">
            All matches <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
          </Link>
        </div>
        <div className="flex gap-md overflow-x-auto no-scrollbar pb-1">
          {matches.map((m) => {
            const showScore = m.status === 'live' || m.status === 'finished'
            return (
              <Link
                key={m.id}
                href="/matches"
                className="shrink-0 glass-card rounded-xl p-md flex flex-col gap-sm min-w-[280px] hover:bg-white/[0.04] transition-colors"
              >
                {/* Home Team */}
                <div className="flex items-center justify-between gap-md">
                  <div className="flex items-center gap-sm min-w-0">
                    <TeamCrest name={m.home_team} crest={m.home_team_crest} size={22} />
                    <span className="font-headline-md text-[14px] font-bold text-on-background truncate">{m.home_team}</span>
                  </div>
                  <span className="font-stats-number text-[14px] text-on-background font-black tabular-nums">
                    {showScore ? (m.home_score ?? 0) : ''}
                  </span>
                </div>
                {/* Away Team */}
                <div className="flex items-center justify-between gap-md">
                  <div className="flex items-center gap-sm min-w-0">
                    <TeamCrest name={m.away_team} crest={m.away_team_crest} size={22} />
                    <span className="font-headline-md text-[14px] font-bold text-on-background truncate">{m.away_team}</span>
                  </div>
                  <span className="font-stats-number text-[14px] text-on-background font-black tabular-nums">
                    {showScore ? (m.away_score ?? 0) : ''}
                  </span>
                </div>
                {/* Status/Time Footer */}
                <div className="flex justify-between items-center font-label-caps text-[9px] text-on-surface-variant uppercase border-t border-outline-variant/10 pt-xs mt-xs">
                  <span className="truncate">{m.status === 'live' ? 'LIVE' : matchLabel(m)}</span>
                  <span className="text-secondary-fixed font-bold">{showScore ? '' : matchTime(m.match_date)}</span>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}


/** Top scorers in the selected league, with real headshots and club crests. */
function TopScorers() {
  const { league } = useLeague()
  const [scorers, setScorers] = useState<Scorer[]>([])

  useEffect(() => {
    let live = true
    api
      .scorers(6, league)
      .then((res) => live && setScorers(res.scorers))
      .catch(() => live && setScorers([]))
    return () => {
      live = false
    }
  }, [league])

  if (scorers.length === 0) return null

  return (
    <section className="py-xl bg-surface-container-lowest/50">
      <div className="max-w-container-max mx-auto px-gutter space-y-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-md">
          <div className="space-y-xs">
            <h2 className="font-display-md text-display-md text-on-background uppercase">
              Top <span className="text-primary-container">scorers</span>
            </h2>
            <p className="font-body-lg text-body-lg text-on-surface-variant">{leagueName(league)}, this season</p>
          </div>
          <Link
            href="/stats"
            className="font-label-caps text-label-caps uppercase tracking-wider text-primary-container hover:underline"
          >
            More stats →
          </Link>
        </div>
        <ol className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-md">
          {scorers.map((s) => (
            <li key={s.player_id ?? s.player} className="ds-card overflow-hidden border border-outline-variant/30">
              <div
                className="relative h-40 flex items-end justify-center overflow-hidden"
                style={{ background: teamGradient(s.team) }}
              >
                <PlayerAvatar name={s.player} team={s.team} nationality={s.nationality} size={150} className="relative" />
                <span className="absolute top-2 left-3 font-display-md text-[28px] text-white/90">{s.rank}</span>
              </div>
              <div className="p-sm space-y-xs">
                <p className="font-headline-md text-[14px] font-bold text-on-background truncate">{s.player}</p>
                <div className="flex items-center justify-between gap-xs">
                  <span className="flex items-center gap-xs min-w-0">
                    <TeamCrest name={s.team ?? ''} crest={s.team_crest} size={16} />
                    <span className="text-[12px] text-on-surface-variant truncate">{s.team}</span>
                  </span>
                  <span className="text-[13px] font-bold text-on-background tabular-nums shrink-0">
                    {s.goals} <span className="text-on-surface-variant font-normal">goals</span>
                  </span>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
