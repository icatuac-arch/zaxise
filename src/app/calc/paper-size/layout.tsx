import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Paper Size Reference',
  description: 'Reference for A-series, letter, legal, and other paper sizes',
  alternates: { canonical: '/calc/paper-size' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
