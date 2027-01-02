import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'UUID Generator',
  description: 'Generate unique UUIDs (v4) for use in databases and applications.',
  alternates: { canonical: '/tools/uuid-generator' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
