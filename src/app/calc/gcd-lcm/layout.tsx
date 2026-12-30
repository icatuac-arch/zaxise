import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'GCD & LCM Calculator',
  description: 'Find the greatest common divisor and least common multiple',
  alternates: { canonical: '/calc/gcd-lcm' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
