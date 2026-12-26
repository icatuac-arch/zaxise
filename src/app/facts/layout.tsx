import { Suspense } from 'react'
import type { Metadata } from 'next'
import SectionShell from '@/components/SectionShell'

export const metadata: Metadata = {
  title: 'Did You Know — Facts, Quizzes & Trivia',
  description:
    'Explore 40,000+ fascinating facts across 40 categories. Daily trivia, interactive quizzes, fact chains, and surprise-me cards — learn something new every day.',
  alternates: { canonical: '/facts' },
}

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="facts-section">
      <Suspense fallback={<div className="min-h-screen p-8 text-center" style={{ color: 'var(--muted)' }}>Loading...</div>}>
        {children}
      </Suspense>
    </SectionShell>
  )
}
