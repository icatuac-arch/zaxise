import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Tools for Creators',
  description: 'Specialized social media tools for content creators and influencers.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
