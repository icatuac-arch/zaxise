import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Pressure Converter',
  description: 'Convert between PSI, bar, atm, and other pressure units',
  alternates: { canonical: '/calc/pressure' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
