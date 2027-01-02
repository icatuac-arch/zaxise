import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Cron Expression Builder',
  description: 'Build and validate cron expressions with a visual editor.',
  alternates: { canonical: '/tools/cron-builder' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
