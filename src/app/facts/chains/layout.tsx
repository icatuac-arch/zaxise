import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Facts Chains',
  description: 'Follow chains of connected facts that link one topic to another.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
