import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PDF Compressor',
  description: 'Reduce PDF file size while preserving document quality.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
