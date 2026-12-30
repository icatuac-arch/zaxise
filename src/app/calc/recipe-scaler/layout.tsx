import type { Metadata } from 'next'
import ToolWrapper from '@/components/calc/ToolWrapper'

export const metadata: Metadata = {
  title: 'Recipe Scaler',
  description: 'Scale recipe ingredients up or down by servings',
  alternates: { canonical: '/calc/recipe-scaler' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ToolWrapper>{children}</ToolWrapper>
}
