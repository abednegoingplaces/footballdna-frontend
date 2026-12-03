'use client'

import { useEffect, useState } from 'react'

/** Grey placeholder block shaped like the content that's coming. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-xl bg-surface-container-high/70 ${className}`} />
}

/**
 * Shown under a loading state that's taking a while. The API runs on Render's
 * free plan, which sleeps when idle; the first request can take ~30-50s.
 */
export function SlowLoadingNote({ loading, afterMs = 6000 }: { loading: boolean; afterMs?: number }) {
  const [slow, setSlow] = useState(false)
  useEffect(() => {
    if (!loading) {
      setSlow(false)
      return
    }
    const id = setTimeout(() => setSlow(true), afterMs)
    return () => clearTimeout(id)
  }, [loading, afterMs])
  if (!slow) return null
  return (
    <p role="status" className="text-[13px] text-on-surface-variant">
      Waking up the server. The first load after a quiet spell can take up to a minute.
    </p>
  )
}
