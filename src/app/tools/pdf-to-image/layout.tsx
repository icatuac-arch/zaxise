import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'PDF to Image',
  description: 'Convert PDF pages into high-quality PNG or JPG images.',
  alternates: { canonical: '/tools/pdf-to-image' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
