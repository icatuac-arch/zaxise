import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PDF Rotate',
  description: 'Rotate individual or all pages in a PDF document.',
  alternates: { canonical: '/tools/pdf-rotate' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
