import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Facts Collections',
  description: 'Browse curated collections of related facts organized by theme and topic.',
  alternates: { canonical: '/facts/collections' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
