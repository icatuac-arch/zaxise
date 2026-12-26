import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'URL Slug Generator',
  description: 'Convert titles and text into clean URL-friendly slugs.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
