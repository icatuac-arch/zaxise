import { ImageResponse } from 'next/og'

export const runtime = 'edge'
export const alt = 'Jayoti - Life. Simplified.'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default function Image() {
  return new ImageResponse(
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', background: 'linear-gradient(135deg, #1a1a2e, #16213e)', color: 'white', fontFamily: 'system-ui' }}>
      <div style={{ fontSize: 72, fontWeight: 700, letterSpacing: -2 }}>Jayoti</div>
      <div style={{ fontSize: 24, opacity: 0.8, marginTop: 16 }}>Life. Simplified.</div>
    </div>
  )
}
