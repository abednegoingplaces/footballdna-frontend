'use client'

// Sign in / sign up. One column, no tabs: Google first (once configured),
// email behind a button, a "Last used" badge on the method used last time,
// and the legal links at the bottom.

import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { useAuth } from '@/lib/auth'
import { api, ApiError } from '@/lib/api'
import { PasswordInput, SlowLoadingNote } from '@/components/ui'
import { Logo } from '@/components/brand/Logo'
import { GoogleSignInButton, LastUsedBadge } from '@/components/GoogleSignInButton'
import { UsernameStatus } from '@/components/auth/UsernameStatus'
import { useUsernameCheck } from '@/lib/useUsernameCheck'
import { CountrySelect } from '@/components/CountrySelect'
import { guessCountry } from '@/lib/countries'

type Mode = 'login' | 'signup'
type Method = 'email' | 'google'
const LAST_METHOD_KEY = 'fdna_last_method'

const inputCls =
  'w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-3 px-4 text-on-surface focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-primary-container/15 transition-colors placeholder:text-on-surface-variant/50'
const labelCls = 'block text-[13px] font-semibold text-on-surface-variant mb-1.5'

function AuthForm() {
  const router = useRouter()
  const params = useSearchParams()
  const next = params.get('next') || '/profile'
  const { login, register, loginWithGoogle } = useAuth()

  const [mode, setMode] = useState<Mode>(params.get('mode') === 'signup' ? 'signup' : 'login')
  const [showEmail, setShowEmail] = useState(false)
  const [googleAvailable, setGoogleAvailable] = useState(false)
  const [lastMethod, setLastMethod] = useState<Method | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [country, setCountry] = useState('')

  // Pre-select the visitor's country from their browser (they can change it).
  useEffect(() => {
    setCountry((c) => c || guessCountry())
  }, [])

  const [resetAvailable, setResetAvailable] = useState(false)
  useEffect(() => {
    api
      .authFeatures()
      .then((f) => setResetAvailable(f.password_reset))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const saved = window.localStorage.getItem(LAST_METHOD_KEY)
    if (saved === 'email' || saved === 'google') setLastMethod(saved)
  }, [])

  // Without Google configured, email is the only option, so show the form straight away.
  const emailOpen = showEmail || !googleAvailable

  function remember(method: Method) {
    window.localStorage.setItem(LAST_METHOD_KEY, method)
  }

  function switchMode(m: Mode) {
    setMode(m)
    setError(null)
    setConfirm('')
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (mode === 'login') {
      if (!email || !password) return setError('Enter your email and password.')
    } else {
      if (!username || !email || !password) return setError('Username, email and password are required.')
      if (usernameState.status === 'bad') return setError(usernameState.reason)
      if (!country) return setError('Choose your country.')
      if (password.length < 6) return setError('Password must be at least 6 characters.')
      if (password !== confirm) return setError('Passwords don’t match.')
    }
    setLoading(true)
    try {
      if (mode === 'login') {
        await login(email.trim(), password)
        remember('email')
        router.push(next)
      } else {
        await register({
          username: username.trim(),
          email: email.trim(),
          password,
          full_name: fullName.trim() || undefined,
          country,
        })
        remember('email')
        router.push('/profile/build')
      }
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : mode === 'login' ? 'Could not sign in.' : 'Could not create your account.',
      )
    } finally {
      setLoading(false)
    }
  }

  async function google(credential: string) {
    setError(null)
    setLoading(true)
    try {
      const { isNew } = await loginWithGoogle(credential)
      remember('google')
      router.push(isNew ? '/profile/build' : next)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Google sign-in failed.')
    } finally {
      setLoading(false)
    }
  }

  const mismatch = mode === 'signup' && confirm.length > 0 && confirm !== password
  const usernameState = useUsernameCheck(mode === 'signup' ? username : '')

  return (
    <div className="w-full max-w-sm">
      <h1 className="font-display-md text-display-md text-on-background uppercase">
        {mode === 'login' ? 'Sign in' : 'Create account'}
      </h1>
      <p className="mt-xs text-on-surface-variant">
        {mode === 'login' ? 'Sign in to make your predictions.' : 'Create a free account to start predicting.'}
      </p>

      <div className="mt-lg space-y-sm">
        <GoogleSignInButton
          text={mode === 'login' ? 'signin_with' : 'signup_with'}
          lastUsed={lastMethod === 'google'}
          onAvailable={setGoogleAvailable}
          onCredential={google}
        />

        {googleAvailable && !showEmail && (
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEmail(true)}
              className="w-full py-3 rounded-full border border-outline-variant/50 text-on-background font-semibold hover:bg-white/[0.04] transition-colors cursor-pointer"
            >
              Continue with email
            </button>
            {lastMethod === 'email' && <LastUsedBadge />}
          </div>
        )}
      </div>

      {emailOpen && (
        <form onSubmit={submit} className="mt-md space-y-md" noValidate>
          {mode === 'signup' && (
            <>
              <div>
                <label className={labelCls} htmlFor="username">Username</label>
                <input
                  id="username"
                  className={inputCls}
                  autoComplete="username"
                  maxLength={20}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  aria-invalid={usernameState.status === 'bad' || undefined}
                />
                <UsernameStatus state={usernameState} />
              </div>
              <div>
                <label className={labelCls} htmlFor="country">Country</label>
                <CountrySelect id="country" className={inputCls} value={country} onChange={setCountry} required />
                <p className="mt-1 text-[12px] text-on-surface-variant">Used to show watch parties near you.</p>
              </div>
              <div>
                <label className={labelCls} htmlFor="fullname">Name <span className="font-normal">(optional)</span></label>
                <input id="fullname" className={inputCls} autoComplete="name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
            </>
          )}
          <div>
            <label className={labelCls} htmlFor="email">Email</label>
            <input id="email" type="email" className={inputCls} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <div className="flex items-baseline justify-between">
              <label className={labelCls} htmlFor="password">Password</label>
              {mode === 'login' && resetAvailable && (
                <Link href="/forgot-password" className="text-[13px] text-primary-container hover:underline">
                  Forgot password?
                </Link>
              )}
            </div>
            <PasswordInput
              id="password"
              className={inputCls}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              placeholder={mode === 'signup' ? 'At least 6 characters' : undefined}
              value={password}
              onChange={setPassword}
            />
          </div>
          {mode === 'signup' && (
            <div>
              <label className={labelCls} htmlFor="confirm">Confirm password</label>
              <PasswordInput id="confirm" className={inputCls} autoComplete="new-password" value={confirm} onChange={setConfirm} invalid={mismatch} />
              {mismatch && <p className="mt-1 text-[12px] text-on-error-container">Passwords don’t match.</p>}
            </div>
          )}

          {error && (
            <p role="alert" className="text-[14px] text-on-error-container">
              {error}
            </p>
          )}

          <div className="relative">
            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3 rounded-full font-bold disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}
            </button>
            <SlowLoadingNote loading={loading} afterMs={5000} />
            {!googleAvailable && lastMethod === 'email' && <LastUsedBadge />}
          </div>
        </form>
      )}

      <p className="mt-lg text-[14px] text-on-surface-variant">
        {mode === 'login' ? 'New here? ' : 'Already have an account? '}
        <button
          type="button"
          onClick={() => switchMode(mode === 'login' ? 'signup' : 'login')}
          className="font-semibold text-primary-container hover:underline cursor-pointer"
        >
          {mode === 'login' ? 'Create an account' : 'Sign in'}
        </button>
      </p>

      <p className="mt-xl text-[12px] text-on-surface-variant">
        By continuing you agree to our <Link href="/terms" className="underline hover:text-on-surface">Terms of service</Link> and{' '}
        <Link href="/privacy" className="underline hover:text-on-surface">Privacy policy</Link>.
      </p>
    </div>
  )
}

export default function AuthPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-background text-on-background">
      {/* Real photo, desktop only */}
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
          <Suspense
            fallback={
              <div className="w-full max-w-sm">
                <h1 className="font-display-md text-display-md text-on-background uppercase">Sign in</h1>
                <p className="mt-xs text-on-surface-variant">Sign in to make your predictions.</p>
              </div>
            }
          >
            <AuthForm />
          </Suspense>
        </main>
      </div>
    </div>
  )
}
