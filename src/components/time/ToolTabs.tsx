'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

// Must match navGroups in Navbar.tsx exactly
const PREFIX = '/time'

const GROUPS: { label: string; links: { href: string; label: string }[] }[] = [
  {
    label: "Clocks & Timers",
    links: [
      { href: `${PREFIX}/world-clock`, label: "World Clock" },
      { href: `${PREFIX}/alarm`, label: "Alarm" },
      { href: `${PREFIX}/timer`, label: "Timer" },
      { href: `${PREFIX}/stopwatch`, label: "Stopwatch" },
      { href: `${PREFIX}/pomodoro`, label: "Pomodoro" },
      { href: `${PREFIX}/countdown`, label: "Countdown" },
      { href: `${PREFIX}/atomic-clock`, label: "Exact Time" },
    ],
  },
  {
    label: "Time Zones",
    links: [
      { href: `${PREFIX}/timezone-map`, label: "TZ Map" },
      { href: `${PREFIX}/timezone-compare`, label: "TZ Compare" },
      { href: `${PREFIX}/meeting-planner`, label: "Meeting Planner" },
      { href: `${PREFIX}/call-planner`, label: "Call Planner" },
      { href: `${PREFIX}/day-night-map`, label: "Day / Night" },
      { href: `${PREFIX}/sunrise-sunset`, label: "Sunrise & Sunset" },
      { href: `${PREFIX}/daylight-hours`, label: "Daylight Hours" },
      { href: `${PREFIX}/weather`, label: "Weather" },
      { href: `${PREFIX}/continents`, label: "Countries" },
      { href: `${PREFIX}/flight-time`, label: "Flight Time" },
    ],
  },
  {
    label: "Dates & Calculators",
    links: [
      { href: `${PREFIX}/calendar`, label: "Calendar" },
      { href: `${PREFIX}/date-difference`, label: "Date Difference" },
      { href: `${PREFIX}/age-calculator`, label: "Age Calculator" },
      { href: `${PREFIX}/week-number`, label: "Week Number" },
      { href: `${PREFIX}/leap-year`, label: "Leap Year" },
      { href: `${PREFIX}/unix-timestamp`, label: "Unix Timestamp" },
      { href: `${PREFIX}/julian-date`, label: "Julian Date" },
      { href: `${PREFIX}/roman-numerals`, label: "Roman Numerals" },
      { href: `${PREFIX}/population-clock`, label: "Population Clock" },
    ],
  },
  {
    label: "Astronomy",
    links: [
      { href: `${PREFIX}/astronomy`, label: "Astronomy" },
      { href: `${PREFIX}/astro-calendar`, label: "Sky Calendar" },
      { href: `${PREFIX}/solar-system`, label: "Solar System" },
      { href: `${PREFIX}/full-moon`, label: "Full Moon" },
      { href: `${PREFIX}/eclipses`, label: "Eclipses" },
      { href: `${PREFIX}/meteor-showers`, label: "Meteor Showers" },
      { href: `${PREFIX}/constellations`, label: "Constellations" },
      { href: `${PREFIX}/dark-sky`, label: "Dark Sky" },
      { href: `${PREFIX}/solar-weather`, label: "Aurora & Solar" },
      { href: `${PREFIX}/planetary-hours`, label: "Planetary Hours" },
      { href: `${PREFIX}/zodiac`, label: "Zodiac" },
    ],
  },
  {
    label: "Space",
    links: [
      { href: `${PREFIX}/news`, label: "Space News" },
      { href: `${PREFIX}/launches`, label: "Launches" },
      { href: `${PREFIX}/iss-tracker`, label: "ISS Tracker" },
      { href: `${PREFIX}/iss-passes`, label: "See ISS" },
      { href: `${PREFIX}/space-missions`, label: "Missions" },
      { href: `${PREFIX}/space-timeline`, label: "Timeline" },
      { href: `${PREFIX}/satellites`, label: "Satellites" },
      { href: `${PREFIX}/voyager-tracker`, label: "Voyager" },
      { href: `${PREFIX}/space-gallery`, label: "Gallery" },
      { href: `${PREFIX}/space-sounds`, label: "Sounds" },
      { href: `${PREFIX}/space-units`, label: "Units" },
    ],
  },
  {
    label: "Fun & Quizzes",
    links: [
      { href: `${PREFIX}/quiz`, label: "Quizzes" },
      { href: `${PREFIX}/timezone-quiz`, label: "TZ Quiz" },
      { href: `${PREFIX}/planet-age`, label: "Planet Age" },
      { href: `${PREFIX}/speed-of-light`, label: "Light Speed" },
      { href: `${PREFIX}/doomsday-clock`, label: "Doomsday Clock" },
      { href: `${PREFIX}/this-day-in-space`, label: "Today in Space" },
      { href: `${PREFIX}/space-industry`, label: "Careers" },
      { href: `${PREFIX}/time-capsule`, label: "Time Capsule" },
      { href: `${PREFIX}/share-time`, label: "Share Time" },
      { href: `${PREFIX}/embed`, label: "Embed Widget" },
    ],
  },
]

/** Find which group the current path belongs to */
function findGroup(pathname: string) {
  return GROUPS.find((g) => g.links.some((l) => l.href === pathname)) ?? null
}

export default function ToolTabs() {
  const pathname = usePathname()
  const group = findGroup(pathname)

  if (!group) return null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-2">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-primary">
          {group.label}
        </span>
      </div>
      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-dark-bg/80 border border-card-border/40">
        {group.links.map((tab) => {
          const active = pathname === tab.href
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex items-center px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                active
                  ? 'bg-primary text-white shadow-sm shadow-primary/30'
                  : 'text-muted hover:bg-card-bg/80 hover:text-white'
              }`}
            >
              {tab.label}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
