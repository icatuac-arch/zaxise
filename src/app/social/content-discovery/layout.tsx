import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Content Discovery',
  description: 'Find trending content and inspiration for your social media posts.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
