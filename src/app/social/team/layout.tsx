import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Team Collaboration',
  description: 'Collaborate with your team on social media content, approvals, and workflows.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
