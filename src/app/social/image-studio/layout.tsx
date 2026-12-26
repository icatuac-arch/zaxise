import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Social Image Studio',
  description: 'Create eye-catching images and graphics for your social media posts.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
