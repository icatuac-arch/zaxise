import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Monthly Calendar with Moon Phases & Astronomical Events | Jayoti',
  description:
    'Beautiful monthly calendar with moon phase icons, astronomical events, week numbers, and mini 3-month navigation. Track eclipses, meteor showers, and full moons.',
  keywords: [
    'monthly calendar',
    'moon phases',
    'astronomical events',
    'week numbers',
    'eclipse calendar',
    'meteor shower dates',
    'Jayoti',
  ],
  openGraph: {
    title: 'Monthly Calendar — Jayoti',
    description:
      'Monthly calendar with moon phases, astronomical events, week numbers, and mini 3-month view.',
    type: 'website',
  },
  alternates: { canonical: '/time/calendar' },
}

export default function CalendarLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
