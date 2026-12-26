import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Body Fat Calculator',
  description: 'Estimate your body fat percentage',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
