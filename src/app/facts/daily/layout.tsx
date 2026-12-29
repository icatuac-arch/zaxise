import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Daily Facts',
  description: 'Discover a new fascinating fact every day with our daily facts feature.',
  alternates: { canonical: '/facts/daily' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
