import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Markdown Preview',
  description: 'Write Markdown and see a live rendered preview side by side.',
  alternates: { canonical: '/tools/markdown-preview' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
