import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SVG to PNG Converter',
  description: 'Convert SVG vector graphics to PNG raster images at any size.',
  alternates: { canonical: '/tools/svg-to-png' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
