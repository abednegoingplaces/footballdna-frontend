'use client'

// Venue owners ask to be featured. Requests are handled by hand: FootballDNA
// replies with rates and invoices over M-Pesa. No prices are shown here.

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { SiteShell } from '@/components/layout/SiteShell'
import { CountrySelect } from '@/components/CountrySelect'
import { SlowLoadingNote } from '@/components/ui'
import { api, ApiError } from '@/lib/api'
import { useAuth } from '@/lib/auth'
import { guessCountry } from '@/lib/countries'

const field =
  'w-full bg-surface-container-lowest border border-outline-variant/40 rounded-xl py-2.5 px-3 text-on-surface focus:outline-none focus:border-primary-container placeholder:text-on-surface-variant/50'
const label = 'block text-[13px] font-semibold text-on-surface-variant mb-1.5'

const WHAT_YOU_GET = [
  ['Top of the list', 'Your venue is shown first on Watch Parties for your country, above everyone else.'],
  ['Featured badge', 'A clear “Featured” label and a highlighted pin on the map.'],
  ['Your fan deal', 'Your offer for FootballDNA fans (a free drink, a discount on match nights) shown on your listing.'],
]

export default function PromotePage() {
  const { user } = useAuth()
  const [form, setForm] = useState({ venue_name: '', city: '', country: '', contact_name: '', contact: '', deal: '', message: '' })
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }))

  useEffect(() => {
    setForm((f) => (f.country ? f : { ...f, country: user?.country || guessCountry() }))
  }, [user?.country])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const missing = !form.venue_name.trim() || !form.city.trim() || !form.country || !form.contact_name.trim() || !form.contact.trim()
    if (missing) return setError('Venue name, city, country, your name and a phone or email are required.')
    setBusy(true)
    setError('')
    try {
      await api.requestPromotion({
        venue_name: form.venue_name.trim(),
        city: form.city.trim(),
        country: form.country,
        contact_name: form.contact_name.trim(),
        contact: form.contact.trim(),
        deal: form.deal.trim() || undefined,
        message: form.message.trim() || undefined,
      })
      setSent(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send your request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <SiteShell>
      <div className="max-w-container-max mx-auto px-gutter py-xl grid gap-xl lg:grid-cols-2">
        <section className="space-y-md">
          <h1 className="font-display-md text-display-md text-on-background uppercase">Feature your venue</h1>
          <p className="text-on-surface-variant max-w-prose">
            Fans use FootballDNA to find where to watch the big games. Featuring puts your sports bar or fan zone in
            front of the fans in your country.
          </p>
          <ul className="space-y-md">
            {WHAT_YOU_GET.map(([title, body]) => (
              <li key={title} className="rounded-2xl border border-outline-variant/30 p-md">
                <h2 className="font-headline-md text-[16px] font-bold text-on-background">{title}</h2>
                <p className="mt-1 text-[14px] text-on-surface-variant">{body}</p>
              </li>
            ))}
          </ul>
          <p className="text-[14px] text-on-surface-variant">
            Send the form and we&apos;ll contact you with rates. Not listed yet?{' '}
            <Link href="/venues" className="text-primary-container hover:underline">Add your venue</Link> first, it&apos;s free.
          </p>
        </section>

        <section className="rounded-2xl border border-outline-variant/30 p-lg">
          {sent ? (
            <div className="space-y-md">
              <h2 className="font-headline-md text-[18px] font-bold text-on-background">Thanks, we&apos;ve got it</h2>
              <p className="text-on-surface-variant">
                We&apos;ll contact you on {form.contact.trim()} with rates and next steps.
              </p>
              <Link href="/venues" className="inline-block btn-primary px-lg py-2.5 rounded-xl font-bold">Back to Watch Parties</Link>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-md" noValidate>
              <h2 className="font-headline-md text-[18px] font-bold text-on-background">Request to be featured</h2>
              <div>
                <label className={label} htmlFor="venue_name">Venue name</label>
                <input id="venue_name" className={field} value={form.venue_name} onChange={(e) => set('venue_name', e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-sm">
                <div>
                  <label className={label} htmlFor="city">City</label>
                  <input id="city" className={field} value={form.city} onChange={(e) => set('city', e.target.value)} />
                </div>
                <div>
                  <label className={label} htmlFor="country">Country</label>
                  <CountrySelect id="country" className={field} value={form.country} onChange={(v) => set('country', v)} required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-sm">
                <div>
                  <label className={label} htmlFor="contact_name">Your name</label>
                  <input id="contact_name" className={field} autoComplete="name" value={form.contact_name} onChange={(e) => set('contact_name', e.target.value)} />
                </div>
                <div>
                  <label className={label} htmlFor="contact">Phone or email</label>
                  <input id="contact" className={field} value={form.contact} onChange={(e) => set('contact', e.target.value)} />
                </div>
              </div>
              <div>
                <label className={label} htmlFor="deal">Deal for fans <span className="font-normal">(optional)</span></label>
                <input id="deal" className={field} placeholder="e.g. Free soda with any meal on match days" value={form.deal} onChange={(e) => set('deal', e.target.value)} />
              </div>
              <div>
                <label className={label} htmlFor="message">Anything else <span className="font-normal">(optional)</span></label>
                <textarea id="message" rows={3} className={field} value={form.message} onChange={(e) => set('message', e.target.value)} />
              </div>
              {error && <p role="alert" className="text-[13px] text-on-error-container">{error}</p>}
              <button type="submit" disabled={busy} className="w-full btn-primary py-3 rounded-xl font-bold disabled:opacity-60 cursor-pointer">
                {busy ? 'Sending…' : 'Send request'}
              </button>
              <SlowLoadingNote loading={busy} afterMs={5000} />
              <p className="text-[12px] text-on-surface-variant">
                We only use these details to reply to you. See our <Link href="/privacy" className="underline">Privacy policy</Link>.
              </p>
            </form>
          )}
        </section>
      </div>
    </SiteShell>
  )
}
