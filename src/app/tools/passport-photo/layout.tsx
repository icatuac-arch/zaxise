import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Passport Photo Maker',
  description: 'Create compliant passport and visa photos from any portrait.',
  alternates: { canonical: '/tools/passport-photo' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
