import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Tools Pricing',
  description: 'Compare plans and pricing for social media management tools.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
