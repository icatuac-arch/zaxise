import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Best Time to Visit',
  description:
    'Monthly weather charts, best seasons, packing suggestions, and travel warnings for every Jayoti destination.',
  alternates: { canonical: '/travel/weather-guide' },
}

export default function WeatherGuideLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
