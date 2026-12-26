import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Content Calendar',
  description: 'Plan and visualize your social media content schedule in a calendar view.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
