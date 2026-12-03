import type { UsernameState } from '@/lib/useUsernameCheck'
import { USERNAME_HINT } from '@/lib/useUsernameCheck'

/** One line under the username field: rule, checking, available, or why not. */
export function UsernameStatus({ state }: { state: UsernameState }) {
  if (state.status === 'idle') return <p className="mt-1 text-[12px] text-on-surface-variant">{USERNAME_HINT}</p>
  if (state.status === 'checking') return <p className="mt-1 text-[12px] text-on-surface-variant">Checking…</p>
  if (state.status === 'ok') return <p className="mt-1 text-[12px] text-primary-container">Available</p>
  return (
    <p role="alert" className="mt-1 text-[12px] text-on-error-container">
      {state.reason}
    </p>
  )
}
