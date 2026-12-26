import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Hashtag Manager',
  description: 'Research, track, and manage hashtags to maximize your content reach.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
