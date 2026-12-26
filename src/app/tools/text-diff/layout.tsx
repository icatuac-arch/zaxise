import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Text Diff',
  description: 'Compare two texts and see additions, deletions, and changes highlighted.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
