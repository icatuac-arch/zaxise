import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Image Cropper',
  description: 'Crop images to exact dimensions or aspect ratios.',
  alternates: { canonical: '/tools/image-crop' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
