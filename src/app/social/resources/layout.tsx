import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Media Resources',
  description: 'Guides, templates, and resources for social media marketing success.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
