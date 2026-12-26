import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Analytics',
  description: 'Track engagement, growth, and performance across all your social media accounts.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
