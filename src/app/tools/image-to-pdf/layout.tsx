import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Image to PDF',
  description: 'Convert one or more images into a single PDF document.',
  alternates: { canonical: '/tools/image-to-pdf' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
