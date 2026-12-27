import { Suspense } from 'react'
import type { Metadata } from 'next'
import ThemeProvider from '@/components/time/ThemeProvider'
import TimeNavbar from '@/components/time/TimeNavbar'
import TimeFooter from '@/components/time/TimeFooter'

export const metadata: Metadata = {
  title: 'Time, Dates & Space — Jayoti',
  description:
    'World clocks, timezone converter, ISS tracker, eclipse calendar, sunrise/sunset times, astronomy tools, and live space data — all in one place.',
  alternates: { canonical: '/time' },
}

export default function TimeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="time-section">
      <ThemeProvider>
        <TimeNavbar />
        <main className="min-h-screen">
          <Suspense fallback={<div className="min-h-screen p-8 text-center text-muted">Loading...</div>}>
            {children}
          </Suspense>
        </main>
        <TimeFooter />
      </ThemeProvider>
    </div>
  )
}
