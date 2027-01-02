import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Stopwatch',
  description: 'A simple online stopwatch with lap timing support.',
  alternates: { canonical: '/tools/stopwatch' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
