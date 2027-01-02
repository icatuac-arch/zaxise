import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Diff Checker',
  description: 'Compare two texts side by side and highlight the differences.',
  alternates: { canonical: '/tools/diff-checker' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
