import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Password Generator',
  description: 'Generate strong, secure passwords with customizable options.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
