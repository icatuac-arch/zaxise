import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Browse Facts',
  description: 'Browse and search through thousands of fascinating facts across dozens of categories.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
