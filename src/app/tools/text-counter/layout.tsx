import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Text Counter',
  description: 'Count characters, words, sentences, and paragraphs in your text.',
  alternates: { canonical: '/tools/text-counter' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
