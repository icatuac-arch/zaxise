import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Image Converter',
  description: 'Convert images between PNG, JPG, WebP, and other formats.',
  alternates: { canonical: '/tools/image-convert' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
