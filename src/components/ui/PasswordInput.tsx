'use client'

import { useState } from 'react'

interface PasswordInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  autoComplete?: 'current-password' | 'new-password'
  /** Classes for the <input>. Right padding for the eye button is added here. */
  className?: string
  /** Show the lock icon on the left (auth page style). */
  withLockIcon?: boolean
  invalid?: boolean
  id?: string
  ariaLabel?: string
}

/** Password field with a show/hide toggle. */
export function PasswordInput({
  value,
  onChange,
  placeholder,
  autoComplete = 'current-password',
  className = '',
  withLockIcon = false,
  invalid = false,
  id,
  ariaLabel,
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false)
  return (
    <div className="relative group">
      {withLockIcon && (
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/60 group-focus-within:text-primary-container transition-colors pointer-events-none">
          <LockIcon />
        </span>
      )}
      <input
        id={id}
        aria-label={ariaLabel}
        aria-invalid={invalid || undefined}
        className={`${className} !pr-12 ${invalid ? '!border-error-container' : ''}`}
        type={visible ? 'text' : 'password'}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
        className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-on-surface-variant/70 hover:text-on-surface hover:bg-white/[0.05] transition-colors cursor-pointer"
      >
        {visible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  )
}

// Inline icons so the toggle never depends on an icon font loading.
const svg = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true }

function EyeIcon() {
  return (
    <svg {...svg}>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )
}

function EyeOffIcon() {
  return (
    <svg {...svg}>
      <path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.5 6.6A17 17 0 0 0 2 12s3.6 7 10 7a10 10 0 0 0 4.5-1.1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
      <path d="M3 3l18 18" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg {...svg}>
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  )
}
