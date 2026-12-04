import type { Metadata } from 'next'
import Link from 'next/link'
import { LegalPage } from '@/components/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'What FootballDNA collects, why, where it is stored and how to delete it.',
  alternates: { canonical: '/privacy' },
}

const ISSUES = 'https://github.com/abednegoingplaces/footballdna-frontend/issues'

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="4 December 2026">
      <p>
        FootballDNA is a free football prediction site. This page explains what we collect when you use
        it, why, and what you can do about it. We keep it short because we collect very little.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Your account:</strong> username, email address, country and, if you give it, your name.
          Your country is used to show watch parties near you. Your
          password is stored only as a one-way hash (bcrypt), never in readable form.
        </li>
        <li>
          <strong>Your fan profile:</strong> favourite club and league, playing style and rivalry level,
          if you set them.
        </li>
        <li>
          <strong>Your predictions</strong> and the points they earn, which appear on public leaderboards
          next to your username.
        </li>
        <li>
          <strong>Watch-party suggestions</strong> you choose to submit (venue name, address, contact).
        </li>
        <li>
          <strong>Requests to feature a venue:</strong> venue name, city, country, contact name and the phone or
          email you give, used only to reply to you.
        </li>
        <li>
          <strong>Your location</strong>, only if you press &quot;Near me&quot; or choose to pin a venue
          you&apos;re at. &quot;Near me&quot; uses it in your browser to sort venues and doesn&apos;t store it; a
          venue pin is saved with that venue.
        </li>
      </ul>

      <h2>What we don&apos;t do</h2>
      <ul>
        <li>
          No ad networks, no ad trackers and no analytics cookies. Venues can pay to be featured on Watch Parties;
          those listings are labelled &quot;Featured&quot; and use no tracking.
        </li>
        <li>We don&apos;t sell or share your data with anyone for marketing.</li>
      </ul>

      <h2>Stored on your device</h2>
      <p>
        Your browser keeps your sign-in tokens and your last-chosen league in local storage so you stay
        signed in. Signing out removes the sign-in tokens.
      </p>

      <h2>Where your data lives</h2>
      <p>
        The site is hosted on Vercel and the API on Render. Account and prediction data is stored in a
        PostgreSQL database run by Neon in the United States. Fixtures and results come from
        football-data.org and player photos from TheSportsDB; we don&apos;t send them your personal data. The
        map uses OpenStreetMap, and addresses of suggested venues are looked up with OpenStreetMap&apos;s
        Nominatim service to place them on the map. Password-reset emails are sent through Brevo.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li>You can edit your profile at any time from <Link href="/profile">your profile</Link>.</li>
        <li>
          You can delete your account from your profile. This permanently removes your account and
          predictions.
        </li>
        <li>
          For any other request, including a copy of your data, open an issue at{' '}
          <a href={ISSUES} target="_blank" rel="noopener noreferrer">
            our GitHub page
          </a>
          .
        </li>
      </ul>

      <h2>Children</h2>
      <p>FootballDNA is not intended for children under 13.</p>

      <h2>Changes</h2>
      <p>If this policy changes, the date at the top of this page will change too.</p>
    </LegalPage>
  )
}
