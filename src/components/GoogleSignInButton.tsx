'use client'

// Google's official "Sign in with Google" button (Google Identity Services).
// The button gives us a signed ID token; the backend verifies it with Google
// and logs the user in or creates their account. The client ID comes from the
// backend, so it is configured in one place (Render). Renders nothing until
// Google sign-in is configured.

import { useEffect, useRef, useState } from 'react'
import { api } from '@/lib/api'

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (opts: { client_id: string; callback: (r: { credential: string }) => void }) => void
          renderButton: (el: HTMLElement, opts: Record<string, unknown>) => void
        }
      }
    }
  }
}

const SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

function loadScript(): Promise<void> {
  if (window.google?.accounts) return Promise.resolve()
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`)
    const s = existing ?? document.createElement('script')
    s.addEventListener('load', () => resolve())
    s.addEventListener('error', () => reject(new Error('Google script failed to load')))
    if (!existing) {
      s.src = SCRIPT_SRC
      s.async = true
      document.head.appendChild(s)
    }
  })
}

export function GoogleSignInButton({
  onCredential,
  text = 'continue_with',
  lastUsed = false,
  onAvailable,
}: {
  onCredential: (credential: string) => void
  text?: 'signin_with' | 'signup_with' | 'continue_with'
  lastUsed?: boolean
  /** Called once we know whether Google sign-in is configured. */
  onAvailable?: (available: boolean) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [enabled, setEnabled] = useState(true)
  const callback = useRef(onCredential)
  callback.current = onCredential

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const { client_id } = await api.googleConfig()
        if (!client_id) {
          setEnabled(false)
          onAvailable?.(false)
          return
        }
        onAvailable?.(true)
        await loadScript()
        if (cancelled || !ref.current || !window.google) return
        window.google.accounts.id.initialize({
          client_id,
          callback: (r) => callback.current(r.credential),
        })
        window.google.accounts.id.renderButton(ref.current, {
          theme: 'filled_black',
          size: 'large',
          shape: 'pill',
          text,
          width: ref.current.offsetWidth || 320,
        })
      } catch {
        if (!cancelled) {
          setEnabled(false)
          onAvailable?.(false)
        }
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  if (!enabled) return null
  return (
    <div className="relative w-full">
      <div ref={ref} className="w-full flex justify-center min-h-[44px]" />
      {lastUsed && <LastUsedBadge />}
    </div>
  )
}

export function LastUsedBadge() {
  return (
    <span className="absolute -top-2 right-2 px-2 py-0.5 rounded-full bg-primary-container text-on-primary-fixed text-[10px] font-bold uppercase tracking-wider">
      Last used
    </span>
  )
}
