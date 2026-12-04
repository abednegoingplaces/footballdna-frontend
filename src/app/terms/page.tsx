import type { Metadata } from 'next'
import { LegalPage } from '@/components/legal/LegalPage'

export const metadata: Metadata = {
  title: 'Terms of service',
  description: 'The rules for using FootballDNA.',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service" updated="4 December 2026">
      <p>By creating an account or using FootballDNA you agree to these terms.</p>

      <h2>The game</h2>
      <ul>
        <li>FootballDNA is free. There is no betting, no stake and no prize money.</li>
        <li>
          Predictions lock at kick-off. An exact score earns 3 points and the correct result (win, draw
          or loss) earns 1.
        </li>
        <li>
          Scores come from football-data.org. If a result is corrected there, points may be recalculated.
        </li>
      </ul>

      <h2>Your account</h2>
      <ul>
        <li>One account per person. Keep your password to yourself.</li>
        <li>
          Your username is shown publicly on leaderboards. Don&apos;t choose one that is offensive or
          impersonates someone else.
        </li>
        <li>We may suspend accounts that cheat, spam or abuse the service.</li>
      </ul>

      <h2>Content you submit</h2>
      <p>
        If you suggest a watch-party venue, make sure the details are accurate and that you&apos;re
        allowed to share them. We may edit or remove submissions.
      </p>

      <h2>Featured venues and fan deals</h2>
      <p>
        Venues can pay to be featured on Watch Parties. Featured venues are labelled &quot;Featured&quot; and shown
        first. Fan deals are offered by the venues themselves, on their own terms; FootballDNA doesn&apos;t sell or
        guarantee them, so check the details with the venue.
      </p>

      <h2>No warranty</h2>
      <p>
        The service is provided as is. Match data can be delayed or wrong, and the site may be
        unavailable at times. We aren&apos;t responsible for decisions you make based on it.
      </p>

      <h2>Not affiliated</h2>
      <p>
        FootballDNA is an independent fan project. It is not affiliated with or endorsed by any league,
        club or player. Club names and crests belong to their owners.
      </p>

      <h2>Changes</h2>
      <p>We may update these terms. The date at the top of this page shows when they last changed.</p>
    </LegalPage>
  )
}
