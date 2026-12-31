import { Suspense } from 'react'
import SectionShell from '@/components/SectionShell'

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="travel-section">
      <Suspense fallback={
        <div className="min-h-screen p-8">
          <h1 className="text-4xl font-bold mb-4" style={{ color: 'var(--ink)' }}>Explore the World</h1>
          <p className="text-lg mb-8" style={{ color: 'var(--muted)' }}>Travel guides for 63 countries, 900+ attractions, visa info, and more.</p>
          <div className="animate-pulse grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-48 rounded-xl" style={{ background: 'var(--line)' }} />)}
          </div>
        </div>
      }>
        {children}
      </Suspense>
    </SectionShell>
  )
}
