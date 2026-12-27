'use client'

import { usePathname } from 'next/navigation'
import { AdLeaderboard, AdMobile } from '@/components/AdBanner'

// Pages where ads should NOT show (admin, advertiser portal, login)
const NO_ADS = ['/admin', '/advertiser', '/login', '/signup']

export default function GlobalAds() {
  const pathname = usePathname()

  // Skip ads on admin/portal pages and homepage (homepage has its own ad placements)
  if (pathname === '/') return null
  if (NO_ADS.some(p => pathname.startsWith(p))) return null

  return (
    <>
      {/* Leaderboard above footer — desktop only */}
      <div className="hidden md:block max-w-7xl mx-auto px-4 py-6">
        <AdLeaderboard />
      </div>

      {/* Mobile sticky banner */}
      <AdMobile />
    </>
  )
}
