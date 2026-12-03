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
        <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/60 group-focus-within:text-primary-container transition-colors text-[20px] pointer-events-none">
          lock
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
        <span className="material-symbols-outlined text-[20px]">{visible ? 'visibility_off' : 'visibility'}</span>
      </button>
    </div>
  )
}
