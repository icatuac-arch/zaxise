import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Fraction Calculator',
  description: 'Add, subtract, multiply, and divide fractions',
  alternates: { canonical: '/calc/fraction' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
