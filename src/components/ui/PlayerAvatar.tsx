'use client'

import { useEffect, useState } from 'react'
import { api } from '@/lib/api'

interface PlayerAvatarProps {
  name: string
  /** Club name, so a namesake at another club never supplies the photo. */
  team?: string | null
  /** Used when the photo source only lists the player's national team. */
  nationality?: string | null
  /** Pixel size of the square image. */
  size?: number
  className?: string
}

// Photos come from the backend's TheSportsDB lookup and are cached per name
// for the session, so a player shown in several places is fetched once.
const cache = new Map<string, Promise<string | null>>()

function lookup(name: string, team?: string | null, nationality?: string | null): Promise<string | null> {
  const key = `${name}|${team ?? ''}|${nationality ?? ''}`
  if (!cache.has(key)) {
    cache.set(
      key,
      api
        .playerPhoto(name, team, nationality)
        .then((r) => r.photo)
        .catch(() => null),
    )
  }
  return cache.get(key)!
}

/** Real player headshot, with plain initials if no photo exists. */
export function PlayerAvatar({ name, team, nationality, size = 64, className = '' }: PlayerAvatarProps) {
  const [photo, setPhoto] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  const [looking, setLooking] = useState(true)

  useEffect(() => {
    let live = true
    setLooking(true)
    lookup(name, team, nationality).then((p) => {
      if (!live) return
      setPhoto(p)
      setLooking(false)
    })
    return () => {
      live = false
    }
  }, [name, team, nationality])

  const box = { width: size, height: size }
  // Still finding the photo: show a placeholder, not initials (which read as "no photo").
  if (looking) {
    return <div aria-hidden style={box} className={`animate-pulse rounded-lg bg-white/10 ${className}`} />
  }
  if (photo && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photo}
        alt={name}
        style={box}
        onError={() => setFailed(true)}
        className={`object-cover object-top ${className}`}
      />
    )
  }
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return (
    <div
      style={box}
      className={`flex items-center justify-center text-white/70 font-bold ${className}`}
      title={name}
    >
      <span style={{ fontSize: size * 0.32 }}>{initials}</span>
    </div>
  )
}
