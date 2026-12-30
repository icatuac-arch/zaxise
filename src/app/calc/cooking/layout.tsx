import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Cooking Converter',
  description: 'Convert between cups, tablespoons, teaspoons, and other cooking units',
  alternates: { canonical: '/calc/cooking' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
