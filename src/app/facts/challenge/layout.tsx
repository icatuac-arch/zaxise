import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Facts Challenge',
  description: 'Test your knowledge with timed fact challenges and compete for high scores.',
  alternates: { canonical: '/facts/challenge' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
