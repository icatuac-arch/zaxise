import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Image Collage Maker',
  description: 'Combine multiple images into a beautiful collage layout.',
  alternates: { canonical: '/tools/image-collage' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
