import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Image Watermark',
  description: 'Add text or image watermarks to protect your photos.',
  alternates: { canonical: '/tools/image-watermark' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
