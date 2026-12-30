import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Time Converter',
  description: 'Convert between hours, minutes, seconds, and other time units',
  alternates: { canonical: '/calc/time-converter' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
