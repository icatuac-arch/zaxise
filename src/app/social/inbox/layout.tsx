import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Inbox',
  description: 'Manage all your social media messages and comments in one unified inbox.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
