import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PDF to Text',
  description: 'Extract text content from PDF documents.',
  alternates: { canonical: '/tools/pdf-to-text' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
