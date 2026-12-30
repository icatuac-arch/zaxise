import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Home Loan Calculator',
  description: 'Calculate monthly mortgage payments, interest, and amortization',
  alternates: { canonical: '/calc/home-loan' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
