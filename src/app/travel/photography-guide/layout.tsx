import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Travel Photography Guide',
  description:
    'Photo spots, golden hour tips, drone regulations, ethical photography guidelines, and gear advice for every destination.',
  alternates: { canonical: '/travel/photography-guide' },
}

export default function PhotographyGuideLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
