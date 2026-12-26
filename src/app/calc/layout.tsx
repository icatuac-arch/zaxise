import { Suspense } from 'react'
import SectionShell from '@/components/SectionShell'

export default function CalcLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="calc-section">
      <Suspense fallback={<div className="min-h-screen p-8 text-center" style={{ color: 'var(--muted)' }}>Loading calculator...</div>}>
        {children}
      </Suspense>
    </SectionShell>
  )
}
