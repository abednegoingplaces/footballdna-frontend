// ── FootballDNA API client ──────────────────────────────────────────────
// Single typed gateway to the FastAPI backend. Handles Bearer-token auth,
// JSON (de)serialization, and consistent error surfacing. Every page imports
// from here — never call fetch() against the backend directly elsewhere.

import type {
  AuthResponse,
  SeasonStats,
  ImportStatus,
  PendingVenue,
  PromotionRequest,
  Competition,
  GroupStanding,
  Leaderboard,
  Match,
  MatchList,
  Prediction,
  PredictionList,
  ScorerList,
  Shot,
  StatsCompetition,
  StatsMatch,
  StatsSource,
  Team,
  User,
  VenueList,
} from '@/types'

export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE?.replace(/\/$/, '') ||
  'https://footballdna-backend.onrender.com/api/v1'

const TOKEN_KEY = 'wcdna_token'
const REFRESH_KEY = 'wcdna_refresh'
const USER_KEY = 'wcdna_user'

// ── Token storage (client-only; guarded for SSR) ────────────────────────
export const tokenStore = {
  get(): string | null {
    if (typeof window === 'undefined') return null
    return window.localStorage.getItem(TOKEN_KEY)
  },
  getRefresh(): string | null {
    if (typeof window === 'undefined') return null
    return window.localStorage.getItem(REFRESH_KEY)
  },
  getUser(): User | null {
    if (typeof window === 'undefined') return null
    const raw = window.localStorage.getItem(USER_KEY)
    if (!raw) return null
    try {
      return JSON.parse(raw) as User
    } catch {
      return null
    }
  },
  set(access: string, refresh: string, user: User) {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(TOKEN_KEY, access)
    window.localStorage.setItem(REFRESH_KEY, refresh)
    window.localStorage.setItem(USER_KEY, JSON.stringify(user))
  },
  setUser(user: User) {
    if (typeof window === 'undefined') return
    window.localStorage.setItem(USER_KEY, JSON.stringify(user))
  },
  clear() {
    if (typeof window === 'undefined') return
    window.localStorage.removeItem(TOKEN_KEY)
    window.localStorage.removeItem(REFRESH_KEY)
    window.localStorage.removeItem(USER_KEY)
  },
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

interface RequestOptions {
  method?: string
  body?: unknown
  auth?: boolean // attach Bearer token
  query?: Record<string, string | number | boolean | undefined | null>
}

function buildUrl(path: string, query?: RequestOptions['query']): string {
  const url = `${API_BASE}${path}`
  if (!query) return url
  const params = new URLSearchParams()
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== '') params.set(k, String(v))
  }
  const qs = params.toString()
  return qs ? `${url}?${qs}` : url
}

async function request<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}
  if (opts.body !== undefined) headers['Content-Type'] = 'application/json'
  if (opts.auth) {
    const token = tokenStore.get()
    if (token) headers['Authorization'] = `Bearer ${token}`
  }

  let res: Response
  try {
    res = await fetch(buildUrl(path, opts.query), {
      method: opts.method || 'GET',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    })
  } catch {
    throw new ApiError('Network error. Could not reach the server.', 0)
  }

  if (res.status === 204) return undefined as T

  let data: unknown = null
  const text = await res.text()
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!res.ok) {
    throw new ApiError(extractError(data, res.status), res.status)
  }
  return data as T
}

function extractError(data: unknown, status: number): string {
  if (data && typeof data === 'object' && 'detail' in data) {
    const detail = (data as { detail: unknown }).detail
    if (typeof detail === 'string') return detail
    // FastAPI validation errors arrive as an array of {msg, loc}
    if (Array.isArray(detail) && detail.length) {
      const first = detail[0]
      if (first && typeof first === 'object' && 'msg' in first) {
        return String((first as { msg: unknown }).msg)
      }
    }
  }
  if (status === 401) return 'Invalid credentials.'
  if (status === 0) return 'Network error.'
  return `Request failed (${status}).`
}

// ── Auth ────────────────────────────────────────────────────────────────
export interface RegisterPayload {
  username: string
  email: string
  password: string
  full_name?: string
  country?: string
  favorite_team?: string
  tactical_style?: string
  rivalry_level?: number
}

/** League code (PL, CL, PD, SA, BL1, FL1). Omit for all leagues. */
type League = string | undefined

export const api = {
  // auth
  register: (payload: RegisterPayload) =>
    request<AuthResponse>('/auth/register', { method: 'POST', body: payload }),
  usernameAvailable: (username: string) =>
    request<{ available: boolean; reason: string | null }>('/auth/username-available', {
      query: { username },
    }),
  authFeatures: () =>
    request<{ google_client_id: string | null; password_reset: boolean }>('/auth/features'),
  requestPasswordReset: (email: string) =>
    request<{ message: string }>('/auth/password-reset/request', { method: 'POST', body: { email } }),
  confirmPasswordReset: (token: string, new_password: string) =>
    request<{ message: string }>('/auth/password-reset/confirm', {
      method: 'POST',
      body: { token, new_password },
    }),
  googleConfig: () => request<{ client_id: string | null }>('/auth/google/config'),
  googleLogin: (credential: string) =>
    request<AuthResponse>('/auth/google', { method: 'POST', body: { credential } }),
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: { email, password } }),

  // users
  me: () => request<User>('/users/me', { auth: true }),
  updateMe: (payload: Partial<User>) =>
    request<User>('/users/me', { method: 'PATCH', body: payload, auth: true }),
  deleteMe: () => request<void>('/users/me', { method: 'DELETE', auth: true }),
  updateInterests: (payload: {
    favorite_team?: string
    favorite_team_crest?: string | null
    favorite_competition?: string
    country?: string
    tactical_style?: string
    rivalry_level?: number
  }) => request<User>('/users/me/interests', { method: 'PUT', body: payload, auth: true }),

  // competitions & matches
  competitions: () => request<Competition[]>('/matches/competitions'),
  teams: (league: string) => request<Team[]>(`/matches/competitions/${league}/teams`),
  matches: (filters?: {
    competition?: string
    stage?: string
    status?: string
    group?: string
    matchday?: number
  }) => request<MatchList>('/matches/', { query: filters }),
  today: (league?: League) =>
    request<MatchList>('/matches/today', { query: { competition: league } }),
  recent: (days = 3, league?: League) =>
    request<MatchList>('/matches/recent', { query: { days, competition: league } }),
  upcoming: (limit = 12, league?: League) =>
    request<MatchList>('/matches/upcoming', { query: { limit, competition: league } }),
  live: (league?: League) =>
    request<MatchList>('/matches/live', { query: { competition: league } }),
  standings: (league?: League) =>
    request<GroupStanding[]>('/matches/standings', { query: { competition: league } }),
  match: (id: string) => request<Match>(`/matches/${id}`),

  // predictions
  myPredictions: () => request<PredictionList>('/predictions/me', { auth: true }),
  predict: (match_id: string, predicted_home: number, predicted_away: number) =>
    request<Prediction>('/predictions/', {
      method: 'POST',
      body: { match_id, predicted_home, predicted_away },
      auth: true,
    }),
  updatePrediction: (id: string, predicted_home: number, predicted_away: number) =>
    request<Prediction>(`/predictions/${id}`, {
      method: 'PATCH',
      body: { predicted_home, predicted_away },
      auth: true,
    }),
  deletePrediction: (id: string) =>
    request<void>(`/predictions/${id}`, { method: 'DELETE', auth: true }),

  // leaderboard
  leaderboard: (limit = 100, league?: League) =>
    request<Leaderboard>('/leaderboard/', {
      query: { limit, competition: league },
      auth: !!tokenStore.get(),
    }),

  // venues
  venues: (params?: {
    q?: string
    city?: string
    county?: string
    country?: string
    lat?: number
    lng?: number
    radius_km?: number
  }) => request<VenueList>('/venues/', { query: params }),
  submitVenue: (payload: {
    name: string
    address: string
    city: string
    county?: string
    country?: string
    lat?: number
    lng?: number
    description?: string
    contact?: string
  }) => request<unknown>('/venues/submit', { method: 'POST', body: payload }),

  requestPromotion: (payload: {
    venue_name: string
    city: string
    country: string
    contact_name: string
    contact: string
    deal?: string
    message?: string
  }) => request<{ id: string; status: string }>('/venues/promote', { method: 'POST', body: payload, auth: !!tokenStore.get() }),

  // admin (needs an admin account)
  adminPromotions: () => request<PromotionRequest[]>('/admin/promotions', { auth: true }),
  adminPromotionStatus: (id: string, status: string) =>
    request<{ id: string; status: string }>(`/admin/promotions/${id}`, { method: 'PATCH', query: { status }, auth: true }),
  adminFeatureVenue: (id: string, days: number, deal?: string) =>
    request<unknown>(`/admin/venues/${id}/feature`, { method: 'PATCH', body: { days, deal }, auth: true }),
  adminVerifyVenue: (id: string, verified: boolean) =>
    request<unknown>(`/admin/venues/${id}/verify`, { method: 'PATCH', body: { verified }, auth: true }),
  adminImportVenues: (countries: { code: string; name: string; full: boolean }[]) =>
    request<ImportStatus>('/admin/venues/import-osm', { method: 'POST', body: countries, auth: true }),
  adminImportStatus: () => request<ImportStatus>('/admin/venues/import-osm', { auth: true }),
  adminPendingVenues: () =>
    request<{ submissions: PendingVenue[]; total: number }>('/admin/venues/pending', { auth: true }),
  adminApproveVenue: (id: string) => request<unknown>(`/admin/venues/${id}/approve`, { method: 'POST', auth: true }),
  adminRejectVenue: (id: string) => request<unknown>(`/admin/venues/${id}/reject`, { method: 'POST', auth: true }),

  // players
  playerPhoto: (name: string, team?: string | null, nationality?: string | null) =>
    request<{ photo: string | null }>(`/players/photo/${encodeURIComponent(name)}`, {
      query: { team, nationality },
    }),
  scorers: (limit = 20, league?: League) =>
    request<ScorerList>('/players/scorers', { query: { limit, competition: league } }),

  // stats (StatsBomb advanced analytics)
  seasonStats: (league?: string, season?: number) =>
    request<SeasonStats>('/stats/season', { query: { competition: league, season } }),
  statsSource: () => request<StatsSource>('/stats/source'),
  statsCompetitions: () => request<StatsCompetition[]>('/stats/competitions'),
  statsMatches: (competitionId: number, seasonId: number) =>
    request<StatsMatch[]>(`/stats/competitions/${competitionId}/seasons/${seasonId}/matches`),
  statsShots: (matchId: number) => request<Shot[]>(`/stats/matches/${matchId}/shots`),
}
