import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Case Converter',
  description: 'Convert text between uppercase, lowercase, title case, and more.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
