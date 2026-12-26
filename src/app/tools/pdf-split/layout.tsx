import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PDF Splitter',
  description: 'Split a PDF into separate files by page range.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
