import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Facts Statistics',
  description: 'View your fact-learning statistics, streaks, and progress over time.',
  alternates: { canonical: '/facts/stats' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
