import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Language & Communication Guide',
  description:
    'Essential phrases, translation apps, SIM card tips, and communication guidance for traveling in Japan, Italy, Thailand, France, and India.',
  alternates: { canonical: '/travel/language-guide' },
}

export default function LanguageGuideLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
