import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Facts Compare',
  description: 'Compare facts side by side to see surprising differences and similarities.',
  alternates: { canonical: '/facts/compare' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
