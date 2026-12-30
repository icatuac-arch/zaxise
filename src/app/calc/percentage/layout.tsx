import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Percentage Calculator',
  description: 'Calculate percentages, percentage change, and ratios',
  alternates: { canonical: '/calc/percentage' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
