import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Screenshot Mockup',
  description: 'Place screenshots into device mockups for presentations and marketing.',
  alternates: { canonical: '/tools/screenshot-mockup' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
