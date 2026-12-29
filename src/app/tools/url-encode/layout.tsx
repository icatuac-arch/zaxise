import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'URL Encoder/Decoder',
  description: 'Encode and decode URLs and query parameters.',
  alternates: { canonical: '/tools/url-encode' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
