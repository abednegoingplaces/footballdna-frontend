import { ImageResponse } from 'next/og'

export const alt = 'FootballDNA: score predictions for Europe’s top leagues'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

// Share card shown when a FootballDNA link is posted (WhatsApp, X, etc.).
export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#070b14',
          color: '#eef2ff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: 18,
              background: '#c6ff3d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#070b14',
              fontSize: 40,
              fontWeight: 800,
            }}
          >
            F
          </div>
          <div style={{ fontSize: 40, fontWeight: 800 }}>FootballDNA</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05 }}>Call the score.</div>
          <div style={{ fontSize: 76, fontWeight: 800, lineHeight: 1.05, color: '#c6ff3d' }}>
            Beat other fans.
          </div>
        </div>
        <div style={{ fontSize: 28, color: '#9aa6c4' }}>
          Premier League · Champions League · La Liga · Serie A · Bundesliga · Ligue 1
        </div>
      </div>
    ),
    size,
  )
}
