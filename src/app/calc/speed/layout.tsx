import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Speed Converter',
  description: 'Convert between mph, km/h, m/s, knots, and more',
  alternates: { canonical: '/calc/speed' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
