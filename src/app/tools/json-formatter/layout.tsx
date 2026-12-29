import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'JSON Formatter',
  description: 'Format, validate, and prettify JSON data with syntax highlighting.',
  alternates: { canonical: '/tools/json-formatter' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
