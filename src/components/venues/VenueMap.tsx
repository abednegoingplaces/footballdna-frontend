'use client'

// Real map (OpenStreetMap tiles via Leaflet). Loaded client-only from the
// venues page because Leaflet needs `window`.

import 'leaflet/dist/leaflet.css'
import { useEffect } from 'react'
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet'
import type { Venue } from '@/types'

function FitTo({ venues, me }: { venues: Venue[]; me: [number, number] | null }) {
  const map = useMap()
  useEffect(() => {
    const pts = venues
      .filter((v) => v.lat != null && v.lng != null)
      .map((v) => [v.lat as number, v.lng as number] as [number, number])
    if (me) pts.push(me)
    if (pts.length === 0) map.setView([20, 0], 2) // nothing to show: whole world
    else if (pts.length === 1) map.setView(pts[0], 12)
    else if (pts.length > 1) map.fitBounds(pts, { padding: [40, 40], maxZoom: 13 })
  }, [venues, me, map])
  return null
}

export default function VenueMap({
  venues,
  activeId,
  onSelect,
  me,
}: {
  venues: Venue[]
  activeId: string | null
  onSelect: (id: string) => void
  me: [number, number] | null
}) {
  return (
    <MapContainer center={[20, 0]} zoom={2} scrollWheelZoom className="w-full h-full" worldCopyJump>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <FitTo venues={venues} me={me} />
      {me && (
        <CircleMarker center={me} radius={7} pathOptions={{ color: '#38e1ff', fillColor: '#38e1ff', fillOpacity: 0.9 }}>
          <Tooltip>You are here</Tooltip>
        </CircleMarker>
      )}
      {venues
        .filter((v) => v.lat != null && v.lng != null)
        .map((v) => (
          <CircleMarker
            key={v.id}
            center={[v.lat as number, v.lng as number]}
            radius={activeId === v.id ? 11 : v.featured ? 10 : 8}
            eventHandlers={{ click: () => onSelect(v.id) }}
            pathOptions={{
              color: v.featured ? '#c6ff3d' : '#070b14',
              weight: v.featured ? 3 : 2,
              fillColor: v.verified ? '#c6ff3d' : '#9aa6c4',
              fillOpacity: 1,
            }}
          >
            <Tooltip>{v.name}</Tooltip>
          </CircleMarker>
        ))}
    </MapContainer>
  )
}
