import { Suspense } from 'react'
import type { Metadata } from 'next'
import SectionShell from '@/components/SectionShell'

export const metadata: Metadata = {
  title: 'Rent or Buy Calculator — Housing Decision Tool | Jayoti',
  description:
    'Compare the true cost of renting vs. buying a home. Includes tax benefits, wealth building, opportunity cost, break-even analysis, and affordability checks.',
}

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="rob-section">
      <Suspense fallback={<div className="min-h-screen p-8 text-center" style={{ color: 'var(--muted)' }}>Loading...</div>}>
        {children}
      </Suspense>
    </SectionShell>
  )
}
