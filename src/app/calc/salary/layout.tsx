import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Salary Calculator',
  description: 'Convert between hourly, weekly, monthly, and annual salary',
  alternates: { canonical: '/calc/salary' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
