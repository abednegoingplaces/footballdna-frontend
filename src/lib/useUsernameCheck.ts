'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

// Same rule as the backend (app/modules/users/usernames.py).
export const USERNAME_RE = /^[A-Za-z0-9_]{3,20}$/
export const USERNAME_HINT = '3 to 20 characters: letters, numbers and _ only.'

export type UsernameState =
  | { status: 'idle' }
  | { status: 'checking' }
  | { status: 'ok' }
  | { status: 'bad'; reason: string }

/** Checks format instantly and availability after a short pause in typing. */
export function useUsernameCheck(username: string): UsernameState {
  const [state, setState] = useState<UsernameState>({ status: 'idle' })

  useEffect(() => {
    const name = username.trim()
    if (!name) {
      setState({ status: 'idle' })
      return
    }
    if (!USERNAME_RE.test(name)) {
      setState({ status: 'bad', reason: USERNAME_HINT })
      return
    }
    setState({ status: 'checking' })
    let cancelled = false
    const id = setTimeout(() => {
      api
        .usernameAvailable(name)
        .then((r) => {
          if (!cancelled) setState(r.available ? { status: 'ok' } : { status: 'bad', reason: r.reason ?? 'That username is taken.' })
        })
        .catch(() => !cancelled && setState({ status: 'idle' }))
    }, 400)
    return () => {
      cancelled = true
      clearTimeout(id)
    }
  }, [username])

  return state
}
