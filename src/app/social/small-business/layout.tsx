import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social for Small Business',
  description: 'Affordable social media tools designed for small business owners.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
