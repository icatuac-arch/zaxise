import { Suspense } from 'react'
import type { Metadata } from 'next'
import SectionShell from '@/components/SectionShell'

export const metadata: Metadata = {
  title: 'DateZonely — World Clock, Astronomy & Space',
  description:
    'World clocks, timezone converter, ISS tracker, eclipse calendar, sunrise/sunset times, astronomy tools, and live space data — all in one place.',
  alternates: { canonical: '/time' },
}

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="time-section">
      <Suspense fallback={<div className="min-h-screen p-8 text-center" style={{ color: 'var(--muted)' }}>Loading...</div>}>
        {children}
      </Suspense>
    </SectionShell>
  )
}
