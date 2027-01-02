import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Lorem Ipsum Generator',
  description: 'Generate placeholder text in paragraphs, sentences, or words.',
  alternates: { canonical: '/tools/lorem-ipsum' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
