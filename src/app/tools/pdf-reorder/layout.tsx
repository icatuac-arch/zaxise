import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PDF Page Reorder',
  description: 'Rearrange pages in a PDF by dragging and dropping.',
  alternates: { canonical: '/tools/pdf-reorder' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
