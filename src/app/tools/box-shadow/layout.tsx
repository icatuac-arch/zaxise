import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'CSS Box Shadow Generator',
  description: 'Create and preview CSS box shadows with a visual editor.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
