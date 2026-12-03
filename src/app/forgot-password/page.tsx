'use client'

import Link from 'next/link'
import { useState } from 'react'
import { api, ApiError } from '@/lib/api'
import { SlowLoadingNote } from '@/components/ui'
import { AuthLayout, authInputCls, authLabelCls } from '@/components/auth/AuthLayout'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return setError('Enter the email you signed up with.')
    setError(null)
    setLoading(true)
    try {
      await api.requestPasswordReset(email.trim())
      setSent(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout>
      <h1 className="font-display-md text-display-md text-on-background uppercase">Reset password</h1>
      {sent ? (
        <div className="mt-md space-y-md text-on-surface-variant">
          <p>
            If an account uses <strong className="text-on-background">{email.trim()}</strong>, we&apos;ve sent it
            a link to reset your password. The link works for one hour.
          </p>
          <p className="text-[14px]">Can&apos;t see it? Check your spam folder, or try again in a minute.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-md space-y-md" noValidate>
          <p className="text-on-surface-variant">Enter your email and we&apos;ll send you a reset link.</p>
          <div>
            <label className={authLabelCls} htmlFor="email">Email</label>
            <input id="email" type="email" autoComplete="email" className={authInputCls} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          {error && <p role="alert" className="text-[14px] text-on-error-container">{error}</p>}
          <button type="submit" disabled={loading} className="w-full btn-primary py-3 rounded-full font-bold disabled:opacity-60 cursor-pointer">
            {loading ? 'Sending…' : 'Send reset link'}
          </button>
          <SlowLoadingNote loading={loading} afterMs={5000} />
        </form>
      )}
      <p className="mt-lg text-[14px] text-on-surface-variant">
        Remembered it? <Link href="/auth" className="font-semibold text-primary-container hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  )
}
