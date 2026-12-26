import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'CSV to JSON Converter',
  description: 'Convert between CSV and JSON formats instantly in your browser.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
