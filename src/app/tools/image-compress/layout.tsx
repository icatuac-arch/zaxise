import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Image Compressor',
  description: 'Compress images to reduce file size while maintaining quality.',
  alternates: { canonical: '/tools/image-compress' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
