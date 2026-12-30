import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Fuel Economy Calculator',
  description: 'Calculate fuel economy in MPG and L/100km',
  alternates: { canonical: '/calc/fuel' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
