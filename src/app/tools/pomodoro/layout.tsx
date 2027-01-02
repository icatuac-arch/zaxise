import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pomodoro Timer',
  description: 'Stay focused with the Pomodoro technique — work and break intervals.',
  alternates: { canonical: '/tools/pomodoro' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
