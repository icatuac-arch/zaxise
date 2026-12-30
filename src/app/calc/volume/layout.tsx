import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Volume Converter',
  description: 'Convert between liters, gallons, cups, fluid ounces, and more',
  alternates: { canonical: '/calc/volume' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
