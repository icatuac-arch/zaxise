import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'URL Encoder/Decoder',
  description: 'Encode and decode URLs and query parameters.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
