'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { teamColor, teamGradient } from '@/lib/teamColors'
import { leagueName, LEAGUES } from '@/lib/league'
import { PasswordInput, TeamCrest } from '@/components/ui'
import { UsernameStatus } from '@/components/auth/UsernameStatus'
import { useUsernameCheck } from '@/lib/useUsernameCheck'
import { CountrySelect } from '@/components/CountrySelect'
import { guessCountry } from '@/lib/countries'
import type { Team } from '@/types'
import { useAuth } from '@/lib/auth'
import { api, ApiError } from '@/lib/api'

const TACTICS = [
  { id: 'TIKI-TAKA', desc: 'Pass, move, dominate' },
  { id: 'ROUTE ONE', desc: 'Direct and physical' },
  { id: 'GEGENPRESSING', desc: 'High intensity, press everything' },
  { id: 'COUNTER ATTACK', desc: 'Defend deep, strike fast' },
]

export default function BuildProfilePage() {
  const router = useRouter()
  const { user, isAuthenticated, loading: authLoading, register, setUser } = useAuth()

  // Authenticated users skip the account step (they already have one).
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dnaCode, setDnaCode] = useState('')

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    favorite_team: '',
    favorite_team_crest: '' as string | null,
    favorite_competition: 'PL',
    country: '',
    tactical_style: '',
    rivalry_level: 50,
  })

  const [confirmPassword, setConfirmPassword] = useState('')
  useEffect(() => {
    setFormData((f) => (f.country ? f : { ...f, country: user?.country || guessCountry() }))
  }, [user?.country])
  const usernameState = useUsernameCheck(formData.username)
  const accountReady =
    usernameState.status === 'ok' &&
    !!formData.country &&
    !!formData.email &&
    formData.password.length >= 6 &&
    formData.password === confirmPassword
  const accountStep = !isAuthenticated // whether step 1 (account creation) applies
  const totalSteps = accountStep ? 3 : 2

  useEffect(() => {
    if (!authLoading && isAuthenticated && step === 1) setStep(2)
  }, [authLoading, isAuthenticated, step])

  // Clubs for the league chosen in step 2.
  const [teams, setTeams] = useState<Team[]>([])
  const [teamsLoading, setTeamsLoading] = useState(false)
  const [teamsError, setTeamsError] = useState('')
  useEffect(() => {
    if (step !== 2) return
    setTeamsLoading(true)
    setTeamsError('')
    api
      .teams(formData.favorite_competition)
      .then((list) =>
        setTeams([...list].sort((a, b) => (a.short_name || a.name).localeCompare(b.short_name || b.name)))
      )
      .catch(() => setTeamsError('Could not load clubs. Try again in a moment.'))
      .finally(() => setTeamsLoading(false))
  }, [step, formData.favorite_competition])

  const interests = () => ({
    favorite_team: formData.favorite_team,
    favorite_team_crest: formData.favorite_team_crest,
    favorite_competition: formData.favorite_competition,
    country: formData.country || undefined,
    tactical_style: formData.tactical_style,
    rivalry_level: formData.rivalry_level,
  })

  async function finish() {
    setLoading(true)
    setError('')
    try {
      if (isAuthenticated) {
        // Existing user — just persist their DNA choices.
        setUser(await api.updateInterests(interests()))
      } else {
        // New user — register with the DNA captured in this flow.
        await register({
          username: formData.username.trim(),
          email: formData.email.trim(),
          password: formData.password,
          country: formData.country,
          favorite_team: formData.favorite_team,
          tactical_style: formData.tactical_style,
          rivalry_level: formData.rivalry_level,
        })
        // Registration only takes the basics; save the club crest and league too.
        setUser(await api.updateInterests(interests()))
      }
      // Reveal the generated DNA badge before sending them to their profile.
      setDnaCode(`FB-DNA-${Math.floor(1000 + Math.random() * 9000)}-${formData.favorite_team.slice(0, 1).toUpperCase() || 'X'}`)
      setStep(4)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function shareBadge() {
    const text = `My Football DNA: ${formData.favorite_team} supporter · ${formData.tactical_style} · ${dnaCode} on FootballDNA`
    if (typeof navigator !== 'undefined' && navigator.share) {
      navigator.share({ title: 'My Football DNA', text }).catch(() => {})
    } else if (typeof navigator !== 'undefined') {
      navigator.clipboard?.writeText(text)
      setError('Copied your DNA to the clipboard!')
    }
  }

  const isBadge = step === 4
  const displayName = formData.username || user?.username || 'Fan'

  // progress is relative to the steps that actually apply
  const shownStep = accountStep ? step : step - 1
  const progress = isBadge ? 100 : Math.min(100, (shownStep / totalSteps) * 100)

  return (
    <div className="bg-background text-on-background min-h-screen pb-20 md:pb-0 font-inter flex flex-col">
      <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/30">
        <div className="flex justify-between items-center px-gutter py-md max-w-container-max mx-auto">
          <Link href="/" className="font-display-md text-headline-md font-black tracking-tighter text-primary-container">
            FootballDNA
          </Link>
          {!isAuthenticated && (
            <Link
              href="/auth"
              className="bg-primary-container text-on-primary-fixed px-md py-sm font-label-caps text-label-caps rounded-lg uppercase tracking-widest font-bold hover:bg-primary-fixed transition-all active:scale-95 glow-gold"
            >
              Login
            </Link>
          )}
        </div>
      </header>

      <div className="pt-[88px] flex-grow flex flex-col min-h-screen">
        <div className="w-full bg-white/5 h-1">
          <div
            className="h-full bg-primary-container transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <p className="text-center py-3 font-label-caps text-[11px] uppercase tracking-[0.2em] text-on-surface-variant">
          {isBadge ? 'Done' : `Step ${shownStep} of ${totalSteps}`}
        </p>

        <div className="flex-1 flex flex-col items-center px-gutter py-8 md:py-12 relative justify-center">
          {step === 1 && accountStep && (
            <div className="w-full max-w-md z-10 space-y-lg">
              <div className="text-center space-y-xs">
                <h1 className="font-display-md text-display-md font-black uppercase tracking-tight text-primary-container">
                  Join the DNA
                </h1>
                <p className="text-on-surface-variant font-body-md">Create your fan profile to begin.</p>
              </div>
              <div className="flex flex-col gap-md">
                {(['username', 'email'] as const).map((field) => (
                  <div key={field} className="space-y-xs">
                    <label className="block font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider pl-1">
                      {field}
                    </label>
                    <input
                      type={field === 'email' ? 'email' : 'text'}
                      className="input-ds w-full px-4 py-3 font-body-md rounded-lg bg-surface-container/60 border border-outline-variant/30 focus:border-primary-container"
                      placeholder={`Enter your ${field}`}
                      value={formData[field]}
                      maxLength={field === 'username' ? 20 : undefined}
                      onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                    />
                    {field === 'username' && <UsernameStatus state={usernameState} />}
                  </div>
                ))}
                <div className="space-y-xs">
                  <label htmlFor="country" className="block font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider pl-1">
                    country
                  </label>
                  <CountrySelect
                    id="country"
                    className="input-ds w-full px-4 py-3 font-body-md rounded-lg bg-surface-container/60 border border-outline-variant/30 focus:border-primary-container"
                    value={formData.country}
                    onChange={(v) => setFormData({ ...formData, country: v })}
                    required
                  />
                </div>
                {(['password', 'confirm'] as const).map((field) => (
                  <div key={field} className="space-y-xs">
                    <label className="block font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider pl-1">
                      {field === 'password' ? 'password' : 'confirm password'}
                    </label>
                    <PasswordInput
                      className="input-ds w-full px-4 py-3 font-body-md rounded-lg bg-surface-container/60 border border-outline-variant/30 focus:border-primary-container"
                      placeholder={field === 'password' ? 'At least 6 characters' : 'Type it again'}
                      autoComplete="new-password"
                      value={field === 'password' ? formData.password : confirmPassword}
                      onChange={(v) =>
                        field === 'password' ? setFormData({ ...formData, password: v }) : setConfirmPassword(v)
                      }
                      invalid={field === 'confirm' && confirmPassword.length > 0 && confirmPassword !== formData.password}
                      ariaLabel={field === 'password' ? 'Password' : 'Confirm password'}
                    />
                  </div>
                ))}
                {confirmPassword.length > 0 && confirmPassword !== formData.password && (
                  <p className="pl-1 -mt-sm text-[12px] text-on-error-container">Passwords don’t match.</p>
                )}
                <button
                  onClick={() => {
                    if (accountReady) setStep(2)
                  }}
                  disabled={!accountReady}
                  className={`w-full py-4 mt-md font-montserrat uppercase tracking-wider rounded-lg font-bold text-sm ${
                    accountReady
                      ? 'btn-primary glow-gold active:scale-[0.98]'
                      : 'bg-surface-variant/40 text-on-surface-variant/45 cursor-not-allowed border border-outline-variant/20'
                  }`}
                >
                  Continue
                </button>
                <p className="text-center font-body-md text-body-md text-on-surface-variant">
                  Already have an account?{' '}
                  <Link href="/auth" className="text-primary-container hover:underline">
                    Sign in
                  </Link>
                </p>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="w-full max-w-5xl z-10 flex flex-col h-full">
              <div className="text-center mb-8 space-y-xs">
                <h1 className="font-display-md text-display-md font-black uppercase tracking-tight text-white">
                  Who Do You Ride With?
                </h1>
                <p className="text-primary-container font-montserrat text-xs uppercase tracking-widest font-black">
                  Pick Your League, Then Your Club
                </p>
              </div>

              <div className="flex gap-xs overflow-x-auto no-scrollbar justify-start md:justify-center mb-6">
                {LEAGUES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setFormData({ ...formData, favorite_competition: l.code })}
                    className={`shrink-0 px-md py-xs rounded-full border font-label-caps text-[11px] uppercase tracking-wider transition-all ${
                      formData.favorite_competition === l.code
                        ? 'bg-primary-container text-on-primary-fixed border-primary-container font-bold'
                        : 'border-outline-variant/30 text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {leagueName(l.code)}
                  </button>
                ))}
              </div>

              {teamsError && <p className="text-on-error-container text-center text-sm mb-4">{teamsError}</p>}

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 flex-grow overflow-y-auto pb-28 max-h-[60vh] no-scrollbar">
                {teamsLoading
                  ? Array.from({ length: 8 }).map((_, i) => (
                      <div key={i} className="ds-card h-[120px] animate-pulse border border-outline-variant/20" />
                    ))
                  : teams.map((t) => {
                      const isSelected = formData.favorite_team === t.name
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() =>
                            setFormData({ ...formData, favorite_team: t.name, favorite_team_crest: t.crest ?? null })
                          }
                          className={`ds-card relative overflow-hidden text-left transition-all border border-outline-variant/30 ${
                            isSelected
                              ? 'ring-2 ring-primary-container border-primary-container'
                              : 'hover:bg-white/[0.02]'
                          }`}
                        >
                          <div className="h-20 flex items-center justify-center relative" style={{ background: teamGradient(t.name) }}>
                            <TeamCrest name={t.name} crest={t.crest} size={48} className="relative z-10 drop-shadow" />
                          </div>
                          <div className="p-3 bg-surface-container/40">
                            <p className="font-montserrat text-xs font-black uppercase text-white truncate">
                              {t.short_name || t.name}
                            </p>
                            <p className="font-label-caps text-[10px] text-on-surface-variant truncate mt-0.5">
                              {leagueName(formData.favorite_competition)}
                            </p>
                          </div>
                          {isSelected && (
                            <div className="absolute top-2 right-2 w-6 h-6 bg-primary-container rounded-full flex items-center justify-center text-black text-xs font-black shadow-lg">
                              ✓
                            </div>
                          )}
                        </button>
                      )
                    })}
              </div>

              <div className="fixed bottom-16 md:bottom-0 left-0 right-0 p-gutter bg-background/95 backdrop-blur-md border-t border-outline-variant/30 flex flex-col items-center gap-sm z-40">
                <button
                  onClick={() => formData.favorite_team && setStep(3)}
                  disabled={!formData.favorite_team}
                  className={`w-full max-w-md py-4 font-montserrat uppercase tracking-wider rounded-lg font-bold text-sm ${
                    formData.favorite_team
                      ? 'btn-primary glow-gold active:scale-[0.98]'
                      : 'bg-surface-variant/40 text-on-surface-variant/45 cursor-not-allowed border border-outline-variant/20'
                  }`}
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="w-full max-w-xl z-10 space-y-lg">
              <div className="text-center space-y-xs">
                <h1 className="font-display-md text-display-md font-black uppercase tracking-tight text-white">
                  Tactical Identity
                </h1>
                <p className="text-on-surface-variant font-body-md">Define how you watch the game.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {TACTICS.map((t) => {
                  const isSelected = formData.tactical_style === t.id
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, tactical_style: t.id })}
                      className={`glass-card p-6 text-center cursor-pointer transition-all border ${
                        isSelected
                          ? 'border-primary-container bg-[rgba(198,255,61,0.08)]'
                          : 'border-outline-variant/30 hover:bg-white/[0.04]'
                      }`}
                    >
                      <p
                        className={`font-montserrat font-black uppercase tracking-wider text-xs mb-2 ${
                          isSelected ? 'text-primary-container' : 'text-on-surface'
                        }`}
                      >
                        {t.id}
                      </p>
                      <p className="font-body-md text-[11px] text-on-surface-variant leading-relaxed">{t.desc}</p>
                    </button>
                  )
                })}
              </div>

              {isAuthenticated && !user?.country && (
                <div className="bg-surface-container/40 p-md rounded-xl border border-outline-variant/20 space-y-sm">
                  <label htmlFor="country-late" className="block text-center font-montserrat font-bold uppercase text-white tracking-widest text-xs">
                    Your country
                  </label>
                  <CountrySelect
                    id="country-late"
                    className="input-ds w-full px-4 py-3 font-body-md rounded-lg bg-surface-container/60 border border-outline-variant/30"
                    value={formData.country}
                    onChange={(v) => setFormData({ ...formData, country: v })}
                  />
                  <p className="text-center text-[12px] text-on-surface-variant">Used to show watch parties near you.</p>
                </div>
              )}

              <div className="bg-surface-container/40 p-md rounded-xl border border-outline-variant/20 space-y-md">
                <p className="text-center font-montserrat font-bold uppercase text-white tracking-widest text-xs">
                  Rivalry Intensity
                </p>
                <div className="flex items-center gap-4">
                  <span className="text-[11px] font-label-caps uppercase text-on-surface-variant w-14">Casual</span>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={formData.rivalry_level}
                    onChange={(e) => setFormData({ ...formData, rivalry_level: parseInt(e.target.value) })}
                    className="flex-1 accent-primary-container h-1 bg-surface-variant rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="text-[11px] font-label-caps uppercase text-on-surface-variant w-14 text-right">Die-hard</span>
                </div>
              </div>

              {error && <p className="text-on-error-container text-center text-sm font-label-caps">{error}</p>}

              <button
                onClick={finish}
                disabled={loading || !formData.tactical_style}
                className={`w-full py-5 font-montserrat text-md uppercase tracking-wider rounded-lg font-black ${
                  formData.tactical_style
                    ? 'btn-primary glow-gold active:scale-[0.98]'
                    : 'bg-surface-variant/40 text-on-surface-variant/45 cursor-not-allowed border border-outline-variant/20'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-xs">
                    <span className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
                    Saving…
                  </span>
                ) : (
                  'Create my fan card'
                )}
              </button>

              <button
                onClick={() => setStep(2)}
                className="w-full text-on-surface-variant text-sm hover:text-primary-container transition-colors underline font-label-caps uppercase tracking-wider block text-center"
              >
                Back
              </button>
            </div>
          )}

          {step === 4 && (
            <div className="w-full max-w-md z-10 text-center space-y-lg">
              <div className="space-y-xs">
                <h1 className="font-display-md text-display-md font-black uppercase tracking-tight text-white">
                  Your fan card
                </h1>
                <p className="text-on-surface-variant font-body-md">
                  Here’s your fan card. Share it, or head to your profile.
                </p>
              </div>

              {/* Badge card */}
              <div className="relative rounded-3xl border border-primary-container/30 bg-gradient-to-b from-surface-container/80 to-surface-container-lowest/90 p-lg overflow-hidden">
                <div className="absolute inset-0 opacity-[0.06] bg-[radial-gradient(circle_at_top,#c6ff3d,transparent_60%)] pointer-events-none" />
                <div className="relative space-y-md">
                  <div
                    className="w-20 h-20 mx-auto rounded-full border-2 flex items-center justify-center font-black text-2xl text-white uppercase"
                    style={{ background: teamGradient(formData.favorite_team), borderColor: teamColor(formData.favorite_team) }}
                  >
                    {formData.favorite_team_crest ? (
                      <TeamCrest name={formData.favorite_team} crest={formData.favorite_team_crest} size={52} />
                    ) : (
                      displayName.slice(0, 2)
                    )}
                  </div>
                  <div>
                    <p className="font-display-md text-headline-lg font-black text-white">{displayName}</p>
                    <p className="font-label-caps text-[11px] text-primary-container uppercase tracking-wider mt-1">
                      {formData.favorite_team} Supporter
                    </p>
                  </div>
                  <div className="flex justify-center items-stretch gap-lg pt-sm">
                    <div className="space-y-1">
                      <p className="font-label-caps text-[9px] text-on-surface-variant uppercase tracking-wider">Tactical Style</p>
                      <p className="font-montserrat text-sm font-bold text-white">{formData.tactical_style || 'Not set'}</p>
                    </div>
                    <div className="w-px bg-outline-variant/30" />
                    <div className="space-y-1">
                      <p className="font-label-caps text-[9px] text-on-surface-variant uppercase tracking-wider">Rivalry Level</p>
                      <p className="font-montserrat text-sm font-bold text-white">{Math.max(1, Math.round(formData.rivalry_level / 10))} / 10</p>
                    </div>
                  </div>
                  <div className="pt-sm border-t border-outline-variant/20">
                    <p className="font-label-caps text-[10px] tracking-[0.25em] text-on-surface-variant/70">{dnaCode}</p>
                  </div>
                </div>
              </div>

              {error && <p className="text-secondary-fixed text-center text-sm font-label-caps">{error}</p>}

              <div className="flex gap-md">
                <button
                  onClick={shareBadge}
                  className="flex-1 glass-card py-4 rounded-xl font-montserrat uppercase tracking-wider text-sm font-bold text-white flex items-center justify-center gap-2 hover:bg-white/[0.05] transition-colors"
                >
                  <span className="material-symbols-outlined text-[18px]">share</span>
                  Share
                </button>
                <button
                  onClick={() => router.push('/profile')}
                  className="flex-1 btn-primary py-4 rounded-xl font-montserrat uppercase tracking-wider text-sm font-black active:scale-[0.98]"
                >
                  View Profile
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
