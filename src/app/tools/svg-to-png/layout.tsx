import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'SVG to PNG Converter',
  description: 'Convert SVG vector graphics to PNG raster images at any size.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
