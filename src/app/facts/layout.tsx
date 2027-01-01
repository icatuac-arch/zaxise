import { Suspense } from 'react'
import type { Metadata } from 'next'
import SectionShell from '@/components/SectionShell'

export const metadata: Metadata = {
  title: 'Did You Know — Facts, Quizzes & Trivia',
  description:
    'Explore 42,000+ fascinating facts across 60+ categories. Daily trivia, interactive quizzes, fact chains, and surprise-me cards — learn something new every day.',
  alternates: { canonical: '/facts' },
}

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="facts-section">
      <Suspense fallback={<div className="min-h-screen p-8"><h1 className="text-3xl font-bold mb-2" style={{ color: 'var(--ink)' }}>Did You Know — Facts &amp; Trivia</h1><p className="text-sm" style={{ color: 'var(--muted)' }}>42,000+ fascinating facts across 60+ categories.</p></div>}>
        {children}
      </Suspense>
    </SectionShell>
  )
}
