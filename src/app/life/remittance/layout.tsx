import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Sending Money to India — Remittance Guide | Life in America',
  description: 'Compare remittance providers, fees, and exchange rates for sending money to India.',
  alternates: { canonical: '/life/remittance' },
}

export default function RemittanceLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
