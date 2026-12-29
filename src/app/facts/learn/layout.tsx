import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Learn Facts',
  description: 'Explore curated learning paths to master facts across science, history, geography, and more.',
  alternates: { canonical: '/facts/learn' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
