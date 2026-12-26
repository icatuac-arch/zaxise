import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'White Label Social Tools',
  description: 'Rebrand and resell social media management tools under your own brand.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
