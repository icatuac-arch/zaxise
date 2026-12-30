import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Shoe Size Converter',
  description: 'Convert shoe sizes between US, EU, UK, and other systems',
  alternates: { canonical: '/calc/shoe-size' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
