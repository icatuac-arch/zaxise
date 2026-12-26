import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Bulk Upload',
  description: 'Upload and schedule dozens of social media posts at once from a spreadsheet.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
