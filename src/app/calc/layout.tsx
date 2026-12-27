import { Suspense } from 'react'
import type { Metadata } from 'next'
import CalcFooter from '@/components/calc/CalcFooter'

export const metadata: Metadata = {
  title: 'Calculators & Converters — Jayoti',
  description:
    'Free calculator and unit converter tools. BMI, mortgage, percentage, length, weight, temperature, and 35+ more tools — all free, fast, and mobile-friendly.',
  alternates: { canonical: '/calc' },
}

export default function CalcLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="calc-section" style={{ background: '#FFFFFF', color: '#374151', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
      <Suspense fallback={<div className="min-h-screen p-8 text-center text-[#6B7280]">Loading calculator...</div>}>
        {children}
      </Suspense>
      <CalcFooter />
    </div>
  )
}
