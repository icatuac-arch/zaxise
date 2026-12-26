import type { Metadata } from 'next'
import { Suspense } from 'react'
import ToolPageWrapper from '@/components/tools/ToolPageWrapper'
import SectionShell from '@/components/SectionShell'

export const metadata: Metadata = {
  title: {
    default: 'Free Online Tools',
    template: '%s | Jayoti Tools',
  },
  description: 'Free browser-based tools for images, PDFs, text, and developers. No uploads, no signups, 100% private.',
}

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="tools-section">
      <Suspense fallback={<div className="min-h-screen p-8 text-center" style={{ color: 'var(--muted)' }}>Loading tool...</div>}>
        <ToolPageWrapper>{children}</ToolPageWrapper>
      </Suspense>
    </SectionShell>
  )
}
