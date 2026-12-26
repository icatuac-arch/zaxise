import { Suspense } from 'react'
import SectionShell from '@/components/SectionShell'

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="travel-section">
      <Suspense fallback={<div className="min-h-screen p-8 text-center" style={{ color: 'var(--muted)' }}>Loading...</div>}>
        {children}
      </Suspense>
    </SectionShell>
  )
}
