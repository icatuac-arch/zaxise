import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Media ROI',
  description: 'Measure and optimize the return on investment of your social media efforts.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
