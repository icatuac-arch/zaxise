'use client'

import { useState, useEffect, useRef } from 'react'

interface TargetedAd {
  creative_id: string
  advertiser_id: string
  business_name: string
  image_url: string
  alt_text: string
  click_url: string
  width: number
  height: number
  size: string
  track_impression_url: string
  track_click_url: string
}

interface AdContext {
  metro?: string
  category?: string
  page?: 'listing' | 'event_detail' | 'homepage'
}

// Proxy muse.ai images to avoid cross-origin blocking
function proxyImg(url: string): string {
  if (!url) return ''
  try {
    const parsed = new URL(url)
    if (parsed.hostname.endsWith('muse.ai')) {
      return `/api/img?url=${encodeURIComponent(url)}`
    }
  } catch {}
  return url
}

// Legacy fallback ads (CJ affiliate) — only used when cj_ads flag is enabled
// HTML populated dynamically from server response; empty when CJ disabled
const FALLBACK_HTML: Record<string, string> = {
  skyscraper: '',
  rectangle: '',
  leaderboard: '',
  mobile: '',
}

// Master switch — set to false to disable all banner ads site-wide
const ADS_ENABLED = true

function useTargetedAd(size: string, context: AdContext = {}) {
  const [ad, setAd] = useState<TargetedAd | null>(null)
  const [fallbackHtml, setFallbackHtml] = useState('')
  const [loaded, setLoaded] = useState(!ADS_ENABLED)
  const tracked = useRef(false)

  useEffect(() => {
    if (!ADS_ENABLED) return

    // Reset on context change so stale ads don't persist
    setAd(null)
    setFallbackHtml('')
    setLoaded(false)
    tracked.current = false

    const params = new URLSearchParams({ size })
    if (context.metro) params.set('metro', context.metro)
    if (context.category) params.set('category', context.category)
    if (context.page) params.set('page', context.page)

    params.set('_t', Date.now().toString())
    fetch(`/api/ads/serve?${params.toString()}`)
      .then(r => r.json())
      .then(data => {
        if (data.ads?.length > 0) {
          setAd(data.ads[0])
        } else if (data.cj_html) {
          // Server returned a CJ banner from the DB as fallback
          setFallbackHtml(data.cj_html)
        }
        setLoaded(true)
      })
      .catch(() => {
        // On error, don't show any fallback — we can't check the flag
        setLoaded(true)
      })
  }, [size, context.metro, context.category, context.page])

  // Track impression once
  useEffect(() => {
    if (ad && !tracked.current) {
      tracked.current = true
      const img = new Image()
      img.src = ad.track_impression_url + `&metro=${context.metro || ''}&page=${context.page || ''}`
    }
  }, [ad, context.metro, context.page])

  return { ad, fallbackHtml, loaded }
}

function AdWrapper({ ad, fallbackHtml, label = 'Sponsored' }: { ad: TargetedAd | null; fallbackHtml: string; label?: string }) {
  if (ad) {
    return (
      <div>
        <a
          href={`/api/ads/track?creative_id=${ad.creative_id}&type=click`}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className="block rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
        >
          <img
            src={proxyImg(ad.image_url)}
            alt={ad.alt_text}
            width={ad.width}
            height={ad.height}
            loading="lazy"
            className="block"
          />
        </a>
        <p className="text-[9px] text-center mt-1" style={{ color: '#B8A898' }}>{label}</p>
      </div>
    )
  }

  if (fallbackHtml) {
    return (
      <div>
        <div dangerouslySetInnerHTML={{ __html: fallbackHtml }} className="rounded-lg overflow-hidden shadow-sm" />
        <p className="text-[9px] text-center mt-1" style={{ color: '#B8A898' }}>{label}</p>
      </div>
    )
  }

  return null
}

// ═══════════════════════════════════════════════════════
// Exported components — same API as before, now with targeting
// ═══════════════════════════════════════════════════════

/** Vertical sidebar ad — hidden on mobile, sticky on desktop */
export function AdSidebar({ metro, category, page }: AdContext = {}) {
  const { ad, fallbackHtml, loaded } = useTargetedAd('skyscraper', { metro, category, page })
  if (!loaded || (!ad && !fallbackHtml)) return null
  return (
    <div className="hidden lg:block sticky top-24 self-start">
      <AdWrapper ad={ad} fallbackHtml={fallbackHtml} />
    </div>
  )
}

/** Inline ad — single ad between content sections */
export function AdInline({ metro, category, page }: AdContext = {}) {
  const { ad, fallbackHtml, loaded } = useTargetedAd('skyscraper', { metro, category, page })
  if (!loaded || (!ad && !fallbackHtml)) return null
  return (
    <div className="flex justify-center py-6">
      <AdWrapper ad={ad} fallbackHtml={fallbackHtml} />
    </div>
  )
}

/** Rectangle ad — 300x250 */
export function AdRectangle({ metro, category, page }: AdContext = {}) {
  const { ad, fallbackHtml, loaded } = useTargetedAd('rectangle', { metro, category, page })
  if (!loaded || (!ad && !fallbackHtml)) return null
  return (
    <div className="flex justify-center py-2">
      <AdWrapper ad={ad} fallbackHtml={fallbackHtml} />
    </div>
  )
}

/** Leaderboard ad — 728x90 horizontal banner */
export function AdLeaderboard({ metro, category, page }: AdContext = {}) {
  const { ad, fallbackHtml, loaded } = useTargetedAd('leaderboard', { metro, category, page })
  if (!loaded || (!ad && !fallbackHtml)) return null
  return (
    <div className="flex justify-center py-4">
      <AdWrapper ad={ad} fallbackHtml={fallbackHtml} />
    </div>
  )
}

/** Mobile ad — 320x50, shown only on small screens */
export function AdMobile({ metro, category, page }: AdContext = {}) {
  const { ad, fallbackHtml, loaded } = useTargetedAd('mobile', { metro, category, page })
  if (!loaded || (!ad && !fallbackHtml)) return null
  return (
    <div className="flex justify-center py-3 lg:hidden">
      <AdWrapper ad={ad} fallbackHtml={fallbackHtml} />
    </div>
  )
}
