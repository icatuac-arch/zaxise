import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Dashboard',
  description: 'Your central hub for managing all social media accounts and activity.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
