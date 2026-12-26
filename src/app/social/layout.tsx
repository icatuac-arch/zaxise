import { Suspense } from 'react'
import type { Metadata } from 'next'
import SectionShell from '@/components/SectionShell'

export const metadata: Metadata = {
  title: 'SocialMarketly — Free Social Media Management | Jayoti',
  description:
    'Schedule posts, track analytics, and grow your audience across every platform — completely free. No credit card, no trial period.',
}

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="social-section">
      <Suspense fallback={<div className="min-h-screen p-8 text-center" style={{ color: 'var(--muted)' }}>Loading...</div>}>
        {children}
      </Suspense>
    </SectionShell>
  )
}
