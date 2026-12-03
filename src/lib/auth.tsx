'use client'

// ── Global auth state ───────────────────────────────────────────────────
// Wraps the app (see layout.tsx). Hydrates the signed-in user from
// localStorage on mount, exposes login/register/logout, and keeps the
// cached user fresh from /users/me.

import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, tokenStore, type RegisterPayload } from '@/lib/api'
import type { AuthResponse, User } from '@/types'

interface AuthContextValue {
  user: User | null
  loading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  /** Sign in with a Google ID token. Resolves with the user and whether the account is new. */
  loginWithGoogle: (credential: string) => Promise<{ user: User; isNew: boolean }>
  logout: () => void
  refresh: () => Promise<void>
  setUser: (user: User) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  // One-off greeting shown after signing in: "Welcome" for a new account,
  // "Welcome back" for a returning one.
  const [greeting, setGreeting] = useState<string | null>(null)

  const clearGreeting = useCallback(() => setGreeting(null), [])

  const signIn = useCallback((res: AuthResponse, isNew: boolean) => {
    tokenStore.set(res.access_token, res.refresh_token, res.user)
    setUserState(res.user)
    const name = res.user.full_name?.trim().split(/\s+/)[0] || res.user.username
    setGreeting(isNew ? `Welcome, ${name}` : `Welcome back, ${name}`)
  }, [])

  // Hydrate from cache, then verify against the server.
  useEffect(() => {
    const cached = tokenStore.getUser()
    if (cached) setUserState(cached)

    if (tokenStore.get()) {
      api
        .me()
        .then((fresh) => {
          setUserState(fresh)
          tokenStore.setUser(fresh)
        })
        .catch(() => {
          // token expired / invalid — sign out silently
          tokenStore.clear()
          setUserState(null)
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const res = await api.login(email, password)
    signIn(res, false)
    return res.user
  }, [signIn])

  const register = useCallback(async (payload: RegisterPayload) => {
    const res = await api.register(payload)
    signIn(res, true)
    return res.user
  }, [signIn])

  const loginWithGoogle = useCallback(async (credential: string) => {
    const res = await api.googleLogin(credential)
    const isNew = !!res.new_user
    signIn(res, isNew)
    return { user: res.user, isNew }
  }, [signIn])

  const logout = useCallback(() => {
    tokenStore.clear()
    setUserState(null)
  }, [])

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) return
    const fresh = await api.me()
    setUserState(fresh)
    tokenStore.setUser(fresh)
  }, [])

  const setUser = useCallback((u: User) => {
    setUserState(u)
    tokenStore.setUser(u)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: !!user,
        login,
        register,
        loginWithGoogle,
        logout,
        refresh,
        setUser,
      }}
    >
      {children}
      {greeting && <Greeting text={greeting} onDone={clearGreeting} />}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>')
  return ctx
}

/** Small banner at the top of the page that fades out after a few seconds. */
function Greeting({ text, onDone }: { text: string; onDone: () => void }) {
  useEffect(() => {
    const id = setTimeout(onDone, 4000)
    return () => clearTimeout(id)
  }, [text, onDone])
  return (
    <div
      role="status"
      className="fixed top-[84px] left-1/2 -translate-x-1/2 z-[60] px-lg py-sm rounded-xl bg-surface-container-high border border-outline-variant/40 text-on-background font-headline-md text-[15px] font-bold shadow-lg animate-fade-in-up"
    >
      {text}
    </div>
  )
}
