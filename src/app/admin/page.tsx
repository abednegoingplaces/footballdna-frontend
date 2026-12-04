'use client'

// Admin tools for featured venues. The API checks admin rights on every
// request; this page only hides itself from everyone else.

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { SiteShell } from '@/components/layout/SiteShell'
import { Skeleton } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import type { ImportStatus, PendingVenue, PromotionRequest, Venue } from '@/types'
import { countries } from '@/lib/countries'

const field =
  'bg-surface-container-lowest border border-outline-variant/40 rounded-lg py-1.5 px-2 text-[13px] text-on-surface focus:outline-none focus:border-primary-container'
const STATUSES = ['new', 'contacted', 'done', 'declined']

export default function AdminPage() {
  const { user, loading } = useAuth()
  if (loading) return <SiteShell><div className="max-w-container-max mx-auto px-gutter py-xl"><Skeleton className="h-40" /></div></SiteShell>
  if (!user?.is_admin) {
    return (
      <SiteShell>
        <div className="max-w-xl mx-auto px-gutter py-xl text-on-surface-variant">
          This page is for FootballDNA admins. <Link href="/" className="text-primary-container underline">Go home</Link>
        </div>
      </SiteShell>
    )
  }
  return (
    <SiteShell>
      <div className="max-w-container-max mx-auto px-gutter py-lg space-y-xl">
        <h1 className="font-display-md text-display-md text-on-background uppercase">Admin</h1>
        <ImportVenues />
        <Promotions />
        <FeatureVenues />
        <Pending />
      </div>
    </SiteShell>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-md">
      <h2 className="font-headline-md text-[18px] font-bold text-on-background">{title}</h2>
      {children}
    </section>
  )
}

function Promotions() {
  const [rows, setRows] = useState<PromotionRequest[] | null>(null)
  const [error, setError] = useState('')
  const load = useCallback(() => {
    api.adminPromotions().then(setRows).catch((e) => setError(e instanceof ApiError ? e.message : 'Could not load requests.'))
  }, [])
  useEffect(load, [load])

  async function setStatus(id: string, status: string) {
    await api.adminPromotionStatus(id, status)
    setRows((r) => r?.map((x) => (x.id === id ? { ...x, status } : x)) ?? null)
  }

  return (
    <Section title="Requests to be featured">
      {error && <p className="text-on-error-container text-[14px]">{error}</p>}
      {!rows && !error && <Skeleton className="h-24" />}
      {rows?.length === 0 && <p className="text-on-surface-variant text-[14px]">No requests yet.</p>}
      <ul className="space-y-sm">
        {rows?.map((r) => (
          <li key={r.id} className="rounded-xl border border-outline-variant/30 p-md flex flex-wrap gap-md justify-between">
            <div className="min-w-0">
              <p className="font-bold text-on-background">{r.venue_name} <span className="font-normal text-on-surface-variant">· {r.city}, {r.country}</span></p>
              <p className="text-[13px] text-on-surface-variant">{r.contact_name} · {r.contact}</p>
              {r.deal && <p className="text-[13px]"><span className="text-primary-container font-semibold">Offered deal:</span> {r.deal}</p>}
              {r.message && <p className="text-[13px] text-on-surface-variant">{r.message}</p>}
            </div>
            <select className={field} value={r.status} onChange={(e) => setStatus(r.id, e.target.value)} aria-label={`Status for ${r.venue_name}`}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function FeatureVenues() {
  const [venues, setVenues] = useState<Venue[] | null>(null)
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')
  const load = useCallback(() => {
    api.venues({ q: q.trim() || undefined }).then((r) => setVenues(r.venues)).catch(() => setVenues([]))
  }, [q])
  useEffect(() => {
    const id = setTimeout(load, 300)
    return () => clearTimeout(id)
  }, [load])

  return (
    <Section title="Feature or verify a venue">
      <input className={`${field} w-full max-w-md py-2`} placeholder="Search venues by name, city or country" value={q} onChange={(e) => setQ(e.target.value)} />
      {msg && <p role="status" className="text-[13px] text-primary-container">{msg}</p>}
      {!venues && <Skeleton className="h-24" />}
      <ul className="space-y-sm">
        {venues?.slice(0, 50).map((v) => (
          <VenueRow key={v.id} v={v} onSaved={(m) => { setMsg(m); load() }} />
        ))}
      </ul>
    </Section>
  )
}

function VenueRow({ v, onSaved }: { v: Venue; onSaved: (msg: string) => void }) {
  const [days, setDays] = useState('30')
  const [deal, setDeal] = useState(v.deal ?? '')
  const [busy, setBusy] = useState(false)

  async function run(fn: () => Promise<unknown>, done: string) {
    setBusy(true)
    try {
      await fn()
      onSaved(done)
    } catch (e) {
      onSaved(e instanceof ApiError ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="rounded-xl border border-outline-variant/30 p-md space-y-sm">
      <div className="flex flex-wrap items-center gap-sm justify-between">
        <p className="font-bold text-on-background">
          {v.name} <span className="font-normal text-on-surface-variant">· {[v.city, v.country].filter(Boolean).join(', ')}</span>
          {v.featured && <span className="ml-2 text-[11px] px-2 py-0.5 rounded-full bg-primary-container text-on-primary-fixed">Featured</span>}
        </p>
        <button
          type="button"
          disabled={busy}
          onClick={() => run(() => api.adminVerifyVenue(v.id, !v.verified), v.verified ? `${v.name} unverified` : `${v.name} verified`)}
          className="filter-chip cursor-pointer"
        >
          {v.verified ? 'Unverify' : 'Verify'}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-sm">
        <label className="text-[13px] text-on-surface-variant">
          Feature for{' '}
          <input className={`${field} w-16`} type="number" min={0} max={366} value={days} onChange={(e) => setDays(e.target.value)} /> days
        </label>
        <input className={`${field} flex-1 min-w-[220px]`} placeholder="Fan deal (optional)" value={deal} onChange={(e) => setDeal(e.target.value)} />
        <button
          type="button"
          disabled={busy}
          onClick={() => run(() => api.adminFeatureVenue(v.id, Number(days) || 0, deal), Number(days) ? `${v.name} featured for ${days} days` : `${v.name} no longer featured`)}
          className="btn-primary px-md py-1.5 rounded-lg text-[13px] font-bold cursor-pointer"
        >
          Save
        </button>
      </div>
    </li>
  )
}

function Pending() {
  const [rows, setRows] = useState<PendingVenue[] | null>(null)
  const load = useCallback(() => {
    api.adminPendingVenues().then((r) => setRows(r.submissions)).catch(() => setRows([]))
  }, [])
  useEffect(load, [load])

  async function act(id: string, approve: boolean) {
    await (approve ? api.adminApproveVenue(id) : api.adminRejectVenue(id))
    setRows((r) => r?.filter((x) => x.id !== id) ?? null)
  }

  return (
    <Section title="Venues waiting for review">
      {!rows && <Skeleton className="h-24" />}
      {rows?.length === 0 && <p className="text-on-surface-variant text-[14px]">Nothing to review.</p>}
      <ul className="space-y-sm">
        {rows?.map((r) => (
          <li key={r.id} className="rounded-xl border border-outline-variant/30 p-md flex flex-wrap gap-md justify-between">
            <div className="min-w-0">
              <p className="font-bold text-on-background">{r.name} <span className="font-normal text-on-surface-variant">· {r.address}, {r.city}{r.country ? `, ${r.country}` : ''}</span></p>
              {r.description && <p className="text-[13px] text-on-surface-variant">{r.description}</p>}
              {r.contact && <p className="text-[13px] text-on-surface-variant">Contact: {r.contact}</p>}
            </div>
            <div className="flex gap-sm">
              <button type="button" onClick={() => act(r.id, true)} className="btn-primary px-md py-1.5 rounded-lg text-[13px] font-bold cursor-pointer">Approve</button>
              <button type="button" onClick={() => act(r.id, false)} className="filter-chip cursor-pointer">Reject</button>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  )
}

function ImportVenues() {
  const [st, setSt] = useState<ImportStatus | null>(null)
  const [error, setError] = useState('')

  const poll = useCallback(() => {
    api.adminImportStatus().then(setSt).catch(() => {})
  }, [])
  useEffect(() => {
    poll()
    const id = setInterval(poll, 10000) // also keeps the free server awake during long imports
    return () => clearInterval(id)
  }, [poll])

  async function start(list: { code: string; name: string; full: boolean }[]) {
    setError('')
    try {
      setSt(await api.adminImportVenues(list))
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not start the import.')
    }
  }

  const kenya = () => start([{ code: 'KE', name: 'Kenya', full: true }])
  const world = () => start(countries().filter((c) => c.code !== 'KE' && c.code !== 'XK').map((c) => ({ code: c.code, name: c.name, full: false })))
  const total = st?.done.reduce((n, d) => n + d.venues, 0) ?? 0

  return (
    <Section title="Import venues from OpenStreetMap">
      <p className="text-[14px] text-on-surface-variant max-w-prose">
        Kenya imports every named bar, pub and club in the country. &quot;All countries&quot; imports only football
        venues (sports bars, fan zones, places tagged for soccer) so the free database doesn&apos;t overflow. Re-running
        updates venues instead of duplicating them. Keep this page open while it runs.
      </p>
      <div className="flex flex-wrap gap-sm">
        <button type="button" disabled={st?.running} onClick={kenya} className="btn-primary px-md py-2 rounded-lg font-bold cursor-pointer disabled:opacity-50">
          Import all of Kenya
        </button>
        <button type="button" disabled={st?.running} onClick={world} className="filter-chip cursor-pointer disabled:opacity-50">
          Import football venues in all countries
        </button>
      </div>
      {error && <p className="text-[13px] text-on-error-container">{error}</p>}
      {st && (st.running || st.done.length > 0) && (
        <div className="rounded-xl border border-outline-variant/30 p-md space-y-xs text-[13px]">
          <p className="text-on-background">
            {st.running ? `Importing ${st.current?.name ?? '…'} (${st.queued} countries waiting)` : 'Finished'} · {total.toLocaleString()} venues so far
          </p>
          <ul className="max-h-48 overflow-y-auto text-on-surface-variant">
            {[...st.done].reverse().map((d) => (
              <li key={d.code + (d.error ?? '')}>
                {d.name}: {d.error ? <span className="text-on-error-container">failed ({d.error})</span> : `${d.venues} venues`}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Section>
  )
}
