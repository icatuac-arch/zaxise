import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Quick Notes',
  description: 'Take quick notes that stay in your browser — no account needed.',
  alternates: { canonical: '/tools/notes' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
