import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Calorie Calculator',
  description: 'Calculate your daily calorie needs based on activity level',
  alternates: { canonical: '/calc/calorie' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
