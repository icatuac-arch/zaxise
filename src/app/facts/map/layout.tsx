import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Facts Map',
  description: 'Explore facts geographically on an interactive world map.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
