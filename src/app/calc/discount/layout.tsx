import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Discount Calculator',
  description: 'Calculate sale prices and savings from percentage discounts',
  alternates: { canonical: '/calc/discount' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
