import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'CSS Gradient Generator',
  description: 'Design beautiful CSS gradients with a visual editor and copy the code.',
  alternates: { canonical: '/tools/css-gradient' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
