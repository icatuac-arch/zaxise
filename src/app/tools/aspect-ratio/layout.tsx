import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Aspect Ratio Calculator',
  description: 'Calculate and convert aspect ratios for images, video, and displays.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
