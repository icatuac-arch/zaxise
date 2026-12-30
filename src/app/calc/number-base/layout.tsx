import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Number Base Converter',
  description: 'Convert between binary, decimal, octal, and hexadecimal',
  alternates: { canonical: '/calc/number-base' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
