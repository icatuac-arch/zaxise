import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AI Social Writer',
  description: 'Generate engaging social media posts with AI-powered writing assistance.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
