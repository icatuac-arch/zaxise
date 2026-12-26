import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Media Solutions',
  description: 'Tailored social media management solutions for every business size.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
