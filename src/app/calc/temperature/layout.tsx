import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Temperature Converter',
  description: 'Convert between Celsius, Fahrenheit, and Kelvin',
  alternates: { canonical: '/calc/temperature' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
