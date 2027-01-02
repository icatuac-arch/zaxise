import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PDF Watermark',
  description: 'Add text or image watermarks to PDF documents.',
  alternates: { canonical: '/tools/pdf-watermark' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
