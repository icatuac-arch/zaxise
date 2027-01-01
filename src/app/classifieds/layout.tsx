import type { Metadata } from 'next'
import SectionShell from '@/components/SectionShell'

export const metadata: Metadata = {
  title: 'Classifieds',
}

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="classifieds-section">
      {children}
    </SectionShell>
  )
}
