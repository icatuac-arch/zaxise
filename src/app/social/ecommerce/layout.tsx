import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Commerce',
  description: 'Sell products directly through your social media channels.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
