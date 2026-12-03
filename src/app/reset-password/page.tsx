'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import { api, ApiError } from '@/lib/api'
import { PasswordInput, SlowLoadingNote } from '@/components/ui'
import { AuthLayout, authInputCls, authLabelCls } from '@/components/auth/AuthLayout'

function ResetForm() {
  const token = useSearchParams().get('token') || ''
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const mismatch = confirm.length > 0 && confirm !== password

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (password.length < 6) return setError('Password must be at least 6 characters.')
    if (password !== confirm) return setError('Passwords don’t match.')
    setError(null)
    setLoading(true)
    try {
      await api.confirmPasswordReset(token, password)
      setDone(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (!token) {
    return (
      <p className="mt-md text-on-surface-variant">
        This link is missing its reset code. Open the link from your email again, or{' '}
        <Link href="/forgot-password" className="text-primary-container underline">request a new one</Link>.
      </p>
    )
  }
  if (done) {
    return (
      <div className="mt-md space-y-md">
        <p className="text-on-surface-variant">Your password has been changed.</p>
        <Link href="/auth" className="block text-center w-full btn-primary py-3 rounded-full font-bold">
          Sign in
        </Link>
      </div>
    )
  }
  return (
    <form onSubmit={submit} className="mt-md space-y-md" noValidate>
      <div>
        <label className={authLabelCls} htmlFor="password">New password</label>
        <PasswordInput id="password" className={authInputCls} autoComplete="new-password" placeholder="At least 6 characters" value={password} onChange={setPassword} />
      </div>
      <div>
        <label className={authLabelCls} htmlFor="confirm">Confirm new password</label>
        <PasswordInput id="confirm" className={authInputCls} autoComplete="new-password" value={confirm} onChange={setConfirm} invalid={mismatch} />
        {mismatch && <p className="mt-1 text-[12px] text-on-error-container">Passwords don’t match.</p>}
      </div>
      {error && (
        <p role="alert" className="text-[14px] text-on-error-container">
          {error}{' '}
          {error.includes('expired') && <Link href="/forgot-password" className="underline">Get a new link</Link>}
        </p>
      )}
      <button type="submit" disabled={loading} className="w-full btn-primary py-3 rounded-full font-bold disabled:opacity-60 cursor-pointer">
        {loading ? 'Saving…' : 'Set new password'}
      </button>
      <SlowLoadingNote loading={loading} afterMs={5000} />
    </form>
  )
}

export default function ResetPasswordPage() {
  return (
    <AuthLayout>
      <h1 className="font-display-md text-display-md text-on-background uppercase">New password</h1>
      <Suspense fallback={null}>
        <ResetForm />
      </Suspense>
    </AuthLayout>
  )
}
