import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Background Remover',
  description: 'Remove image backgrounds automatically in your browser.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
