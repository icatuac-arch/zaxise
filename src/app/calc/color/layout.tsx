import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Color Converter',
  description: 'Convert between HEX, RGB, HSL, and other color formats',
  alternates: { canonical: '/calc/color' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
