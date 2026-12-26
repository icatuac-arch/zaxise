import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Media Features',
  description: 'Explore all the features available for managing your social media presence.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
