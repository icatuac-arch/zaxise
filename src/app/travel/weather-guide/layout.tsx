import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Best Time to Visit — Jayoti',
  description:
    'Monthly weather charts, best seasons, packing suggestions, and travel warnings for every Jayoti destination.',
}

export default function WeatherGuideLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
