import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Area Calculator',
  description: 'Convert between square meters, square feet, acres, hectares, and more',
  alternates: { canonical: '/calc/area' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
