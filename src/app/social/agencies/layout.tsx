import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Media for Agencies',
  description: 'Manage multiple client accounts, collaborate with your team, and deliver results at scale.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
