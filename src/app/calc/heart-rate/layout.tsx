import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Heart Rate Zone Calculator',
  description: 'Calculate your target heart rate training zones',
  alternates: { canonical: '/calc/heart-rate' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
