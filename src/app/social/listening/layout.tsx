import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Listening',
  description: 'Monitor brand mentions, keywords, and sentiment across social platforms.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
