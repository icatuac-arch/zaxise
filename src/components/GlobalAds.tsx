'use client'

import { usePathname } from 'next/navigation'
import { useMetro } from '@/lib/MetroContext'
import { AdLeaderboard, AdMobile } from '@/components/AdBanner'

const NO_ADS = ['/admin', '/advertiser', '/login', '/signup']

export default function GlobalAds() {
  const pathname = usePathname()
  const { metro } = useMetro()

  if (pathname === '/') return null
  if (NO_ADS.some(p => pathname.startsWith(p))) return null

  return (
    <>
      <div className="hidden md:block max-w-7xl mx-auto px-4 py-6">
        <AdLeaderboard metro={metro || undefined} page="listing" />
      </div>
      <AdMobile metro={metro || undefined} page="listing" />
    </>
  )
}
