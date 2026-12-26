import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Checklist Maker',
  description: 'Create and manage checklists for tasks, projects, and daily routines.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
