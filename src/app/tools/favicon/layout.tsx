import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Favicon Generator',
  description: 'Generate favicons in all required sizes from a single image.',
  alternates: { canonical: '/tools/favicon' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
