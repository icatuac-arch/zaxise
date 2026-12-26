import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Post Scheduler',
  description: 'Schedule posts across multiple social platforms at the optimal times.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
