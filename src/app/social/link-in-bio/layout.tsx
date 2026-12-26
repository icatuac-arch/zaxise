import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Link in Bio',
  description: 'Create a customizable link-in-bio page to share across your social profiles.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
