import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'HTML to Markdown',
  description: 'Convert HTML markup to clean Markdown syntax.',
  alternates: { canonical: '/tools/html-to-markdown' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
