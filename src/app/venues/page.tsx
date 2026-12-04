'use client'

// Watch parties anywhere in the world. Opens on the fan's own country (from
// their account, or their browser for visitors); "All countries", search and
// "Near me" let anyone find or add a venue anywhere.

import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import { SiteShell } from '@/components/layout/SiteShell'
import { CountrySelect } from '@/components/CountrySelect'
import { Skeleton, SlowLoadingNote } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { guessCountry, useCountries } from '@/lib/countries'
import type { Venue } from '@/types'

const VenueMap = dynamic(() => import('@/components/venues/VenueMap'), {
  ssr: false,
  loading: () => <div className="w-full h-full bg-surface-container-low animate-pulse" />,
})

const ALL = ''

function directionsUrl(v: Venue): string {
  if (v.lat != null && v.lng != null) {
    return `https://www.google.com/maps/dir/?api=1&destination=${v.lat},${v.lng}`
  }
  const q = encodeURIComponent(`${v.name} ${v.address ?? ''} ${v.city ?? ''} ${v.country ?? ''}`.trim())
  return `https://www.google.com/maps/search/?api=1&query=${q}`
}

const field =
  'w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-2.5 px-3 text-on-surface focus:outline-none focus:border-primary-container placeholder:text-on-surface-variant/50'

export default function VenuesPage() {
  const { user, loading: authLoading } = useAuth()
  const [country, setCountry] = useState<string | null>(null) // null = not decided yet
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [me, setMe] = useState<[number, number] | null>(null)
  const [locating, setLocating] = useState(false)
  const [venues, setVenues] = useState<Venue[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeId, setActiveId] = useState<string | null>(null)
  const [showSubmit, setShowSubmit] = useState(false)
  const countryList = useCountries()

  // Default to the fan's own country once we know who they are.
  useEffect(() => {
    if (!authLoading && country === null) setCountry(user?.country || guessCountry() || ALL)
  }, [authLoading, user?.country, country])

  useEffect(() => {
    const id = setTimeout(() => setDebounced(query.trim()), 350)
    return () => clearTimeout(id)
  }, [query])

  const load = useCallback(async () => {
    if (country === null) return
    setLoading(true)
    setError('')
    try {
      const data = await api.venues({
        q: debounced || undefined,
        country: country || undefined,
        lat: me?.[0],
        lng: me?.[1],
      })
      setVenues(data.venues)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load venues.')
    } finally {
      setLoading(false)
    }
  }, [country, debounced, me])

  useEffect(() => {
    load()
  }, [load])

  function nearMe() {
    if (!navigator.geolocation) return setError('Your browser can’t share its location.')
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMe([pos.coords.latitude, pos.coords.longitude])
        setCountry(ALL) // nearest first, wherever that is
        setLocating(false)
      },
      () => {
        setError('Location permission was denied, so venues aren’t sorted by distance.')
        setLocating(false)
      },
      { timeout: 10000 },
    )
  }

  const scope = country ? country : 'all countries'

  return (
    <SiteShell>
      <section className="px-gutter py-md border-b border-outline-variant/20">
        <div className="max-w-container-max mx-auto space-y-md">
          <div>
            <h1 className="font-display-md text-display-md text-on-background uppercase">Watch parties</h1>
            <p className="mt-xs text-on-surface-variant">
              Sports bars and fan screenings showing the big games, anywhere in the world.{' '}
              <Link href="/venues/promote" className="text-primary-container hover:underline whitespace-nowrap">
                Own a venue? Get featured
              </Link>
            </p>
          </div>
          <div className="grid gap-sm md:grid-cols-[220px_1fr_auto_auto]">
            <label className="sr-only" htmlFor="venue-country">Country</label>
            <select
              id="venue-country"
              value={country ?? ''}
              onChange={(e) => {
                setCountry(e.target.value)
                setMe(null)
              }}
              className={field}
            >
              <option value={ALL}>All countries</option>
              {country && !countryList.some((c) => c.name === country) && <option value={country}>{country}</option>}
              {countryList.map((c) => (
                <option key={c.code} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <label className="sr-only" htmlFor="venue-search">Search venues</label>
            <input
              id="venue-search"
              className={field}
              placeholder="Search by venue, city or country"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button type="button" onClick={nearMe} disabled={locating} className="filter-chip whitespace-nowrap cursor-pointer">
              {locating ? 'Locating…' : 'Near me'}
            </button>
            <button type="button" onClick={() => setShowSubmit(true)} className="btn-primary px-md py-2.5 rounded-xl font-bold whitespace-nowrap cursor-pointer">
              Add a venue
            </button>
          </div>
        </div>
      </section>

      <section className="flex flex-col-reverse md:flex-row">
        <aside className="w-full md:w-[42%] p-gutter md:border-r border-outline-variant/20 md:max-h-[calc(100vh-72px)] md:overflow-y-auto">
          <h2 className="font-headline-md text-[16px] font-bold text-on-background mb-md">
            {loading ? 'Loading…' : `${venues.length} ${venues.length === 1 ? 'venue' : 'venues'} in ${scope}`}
            {me && !loading && <span className="font-normal text-on-surface-variant">, nearest first</span>}
          </h2>
          {!loading && venues.length >= 300 && (
            <p className="-mt-sm mb-md text-[12px] text-on-surface-variant">
              Showing the first 300. Search a city or use Near me to see the rest.
            </p>
          )}

          {error && (
            <p role="alert" className="mb-md text-[14px] text-on-error-container">
              {error}
            </p>
          )}

          {loading && (
            <div aria-busy="true" aria-label="Loading venues" className="space-y-md">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-[104px]" />
              ))}
              <SlowLoadingNote loading={loading} />
            </div>
          )}

          {!loading && venues.length === 0 && (
            <div className="rounded-2xl border border-outline-variant/30 p-lg text-on-surface-variant space-y-sm">
              <p>No watch parties listed in {scope} yet.</p>
              <div className="flex flex-wrap gap-sm">
                <button type="button" onClick={() => setShowSubmit(true)} className="filter-chip filter-chip-active cursor-pointer">
                  Add the first one
                </button>
                {country !== ALL && (
                  <button type="button" onClick={() => setCountry(ALL)} className="filter-chip cursor-pointer">
                    See all countries
                  </button>
                )}
              </div>
            </div>
          )}

          <p className="mb-sm text-[11px] text-on-surface-variant">
            Some venue data &copy;{' '}
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" className="underline">
              OpenStreetMap contributors
            </a>
            , available under the ODbL.
          </p>
          <ul className={`space-y-md ${loading ? 'hidden' : ''}`}>
            {venues.map((v) => (
              <li
                key={v.id}
                onClick={() => setActiveId(v.id)}
                className={`rounded-2xl p-md cursor-pointer border transition-colors ${
                  activeId === v.id
                    ? 'border-primary-container'
                    : v.featured
                      ? 'border-primary-container/50 bg-primary-container/[0.04] hover:bg-primary-container/[0.07]'
                      : 'border-outline-variant/30 hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex justify-between items-start gap-sm">
                  <h3 className="font-headline-md text-[15px] font-bold text-on-background">{v.name}</h3>
                  <span className="flex shrink-0 gap-1">
                    {v.featured && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary-container text-on-primary-fixed font-bold">
                        Featured
                      </span>
                    )}
                    <span
                      className={`text-[11px] px-2 py-0.5 rounded-full border ${
                        v.verified ? 'border-primary-container/50 text-primary-container' : 'border-outline-variant/40 text-on-surface-variant'
                      }`}
                    >
                      {v.verified ? 'Verified' : 'Community'}
                    </span>
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-on-surface-variant">
                  {[v.area, v.city, v.country].filter(Boolean).join(', ') || v.address}
                </p>
                {v.source === 'osm' && (
                  <p className="mt-1 text-[11px] text-on-surface-variant">From OpenStreetMap</p>
                )}
                {v.deal && (
                  <p className="mt-sm text-[13px] text-on-background">
                    <span className="font-semibold text-primary-container">Fan deal:</span> {v.deal}
                  </p>
                )}
                {v.description && <p className="mt-sm text-[13px] text-on-surface-variant line-clamp-2">{v.description}</p>}
                <div className="mt-sm flex items-center justify-between">
                  <a
                    href={directionsUrl(v)}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="text-[13px] font-semibold text-primary-container hover:underline"
                  >
                    Directions
                  </a>
                  {v.distance_km != null && (
                    <span className="text-[12px] text-on-surface-variant">{v.distance_km.toFixed(1)} km away</span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </aside>

        <div className="w-full md:w-[58%] h-[320px] md:h-auto md:min-h-[calc(100vh-72px)] relative z-0">
          <VenueMap venues={venues} activeId={activeId} onSelect={setActiveId} me={me} />
        </div>
      </section>

      {showSubmit && (
        <SubmitVenue
          defaultCountry={country || user?.country || guessCountry()}
          onClose={() => setShowSubmit(false)}
        />
      )}
    </SiteShell>
  )
}

/** Suggest a venue in any country. Reviewed before it appears publicly. */
function SubmitVenue({ defaultCountry, onClose }: { defaultCountry: string; onClose: () => void }) {
  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    county: '',
    country: defaultCountry,
    description: '',
    contact: '',
  })
  const [coords, setCoords] = useState<[number, number] | null>(null)
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }))

  function useMyLocation() {
    navigator.geolocation?.getCurrentPosition(
      (pos) => setCoords([pos.coords.latitude, pos.coords.longitude]),
      () => setError('Location permission was denied. We’ll find the venue from its address instead.'),
    )
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.name.trim() || !form.address.trim() || !form.city.trim() || !form.country) {
      return setError('Name, address, city and country are required.')
    }
    setBusy(true)
    setError('')
    try {
      await api.submitVenue({
        name: form.name.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        county: form.county.trim() || undefined,
        country: form.country,
        lat: coords?.[0],
        lng: coords?.[1],
        description: form.description.trim() || undefined,
        contact: form.contact.trim() || undefined,
      })
      setDone(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not submit the venue.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[70] bg-black/60 flex items-center justify-center p-gutter" role="dialog" aria-modal="true" aria-labelledby="add-venue-title">
      <div className="w-full max-w-lg bg-surface-container border border-outline-variant/30 rounded-2xl p-lg max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-md">
          <h2 id="add-venue-title" className="font-headline-md text-[18px] font-bold text-on-background">Add a watch party venue</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-on-surface-variant hover:text-on-surface cursor-pointer">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
        {done ? (
          <div className="space-y-md">
            <p className="text-on-surface-variant">Thanks. We&apos;ll check the details and list it soon.</p>
            <button type="button" onClick={onClose} className="btn-primary w-full py-2.5 rounded-xl font-bold cursor-pointer">Done</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-sm" noValidate>
            <input className={field} placeholder="Venue name" value={form.name} onChange={(e) => set('name', e.target.value)} />
            <input className={field} placeholder="Street address" value={form.address} onChange={(e) => set('address', e.target.value)} />
            <div className="grid grid-cols-2 gap-sm">
              <input className={field} placeholder="City" value={form.city} onChange={(e) => set('city', e.target.value)} />
              <input className={field} placeholder="State / region (optional)" value={form.county} onChange={(e) => set('county', e.target.value)} />
            </div>
            <CountrySelect className={field} value={form.country} onChange={(v) => set('country', v)} required />
            <textarea className={field} rows={3} placeholder="What makes it a good place to watch? (optional)" value={form.description} onChange={(e) => set('description', e.target.value)} />
            <input className={field} placeholder="Phone or social handle (optional)" value={form.contact} onChange={(e) => set('contact', e.target.value)} />
            <button type="button" onClick={useMyLocation} className="text-[13px] text-primary-container hover:underline cursor-pointer">
              {coords ? 'Using your current location for the pin' : 'I’m at the venue: use my location for the pin'}
            </button>
            {error && <p role="alert" className="text-[13px] text-on-error-container">{error}</p>}
            <button type="submit" disabled={busy} className="btn-primary w-full py-2.5 rounded-xl font-bold disabled:opacity-60 cursor-pointer">
              {busy ? 'Sending…' : 'Submit for review'}
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
