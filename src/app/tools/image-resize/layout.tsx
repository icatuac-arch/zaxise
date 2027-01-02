import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Image Resizer',
  description: 'Resize images to exact pixel dimensions or percentages.',
  alternates: { canonical: '/tools/image-resize' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
