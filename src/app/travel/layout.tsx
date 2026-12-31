import SectionShell from '@/components/SectionShell'

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  return (
    <SectionShell className="travel-section">
      {children}
    </SectionShell>
  )
}
