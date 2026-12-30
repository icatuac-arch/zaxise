import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Weight Converter',
  description: 'Convert between kg, lbs, oz, stones, grams, and more',
  alternates: { canonical: '/calc/weight' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
