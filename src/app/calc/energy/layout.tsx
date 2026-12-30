import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Energy Converter',
  description: 'Convert between joules, calories, kWh, and other energy units',
  alternates: { canonical: '/calc/energy' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
