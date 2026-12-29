import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Explore Facts',
  description: 'Discover facts through interactive exploration and surprise-me cards.',
  alternates: { canonical: '/facts/explore' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
