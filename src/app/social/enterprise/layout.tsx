import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Enterprise Social Management',
  description: 'Enterprise-grade social media management with advanced security and compliance.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
