import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Find & Replace',
  description: 'Find and replace text with support for regular expressions.',
  alternates: { canonical: '/tools/find-replace' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
