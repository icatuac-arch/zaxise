import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Marketing Blog',
  description: 'Tips, strategies, and insights for growing your social media presence.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
