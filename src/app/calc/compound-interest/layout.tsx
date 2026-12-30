import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Compound Interest Calculator',
  description: 'Calculate compound interest growth over time',
  alternates: { canonical: '/calc/compound-interest' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
