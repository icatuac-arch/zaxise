import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Data Storage Converter',
  description: 'Convert between bytes, KB, MB, GB, TB, and more',
  alternates: { canonical: '/calc/data-storage' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
