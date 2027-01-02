import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PDF Merger',
  description: 'Combine multiple PDF files into a single document.',
  alternates: { canonical: '/tools/pdf-merge' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
