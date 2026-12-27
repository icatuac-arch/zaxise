"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Clock,
  Globe,
  CalendarDays,
  Telescope,
  Satellite,
  Sparkles,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useTheme } from "@/components/time/ThemeProvider";

interface NavLink {
  href: string;
  label: string;
}

interface NavGroup {
  label: string;
  icon: typeof Clock;
  links: NavLink[];
}

const PREFIX = "/time";

const navGroups: NavGroup[] = [
  {
    label: "Clocks & Timers",
    icon: Clock,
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
    icon: Globe,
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
    icon: CalendarDays,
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
    icon: Telescope,
    links: [
      { href: `${PREFIX}/astronomy`, label: "Astronomy" },
      { href: `${PREFIX}/solar-system`, label: "Solar System" },
      { href: `${PREFIX}/full-moon`, label: "Full Moon" },
      { href: `${PREFIX}/eclipses`, label: "Eclipses" },
      { href: `${PREFIX}/meteor-showers`, label: "Meteor Showers" },
      { href: `${PREFIX}/constellations`, label: "Constellations" },
      { href: `${PREFIX}/dark-sky`, label: "Dark Sky" },
      { href: `${PREFIX}/solar-weather`, label: "Aurora & Solar" },
      { href: `${PREFIX}/planetary-hours`, label: "Planetary Hours" },
    ],
  },
  {
    label: "Space",
    icon: Satellite,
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
    icon: Sparkles,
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
];

function findActiveGroup(pathname: string): NavGroup | null {
  for (const group of navGroups) {
    if (group.links.some((link) => link.href === pathname)) {
      return group;
    }
  }
  return null;
}

function DropdownMenu({ group, isActive }: { group: NavGroup; isActive: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const Icon = group.icon;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        onMouseEnter={() => setOpen(true)}
        className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
          isActive
            ? "bg-primary/20 text-primary"
            : open
            ? "bg-card-bg text-white"
            : "text-muted hover:bg-card-bg/60 hover:text-white"
        }`}
      >
        <Icon className="h-4 w-4" />
        <span>{group.label}</span>
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          onMouseLeave={() => setOpen(false)}
          className="absolute left-0 top-full mt-1 min-w-[220px] rounded-xl border border-card-border/60 bg-dark-bg/95 backdrop-blur-xl shadow-2xl py-2 z-50"
        >
          {group.links.map(({ href, label }) => {
            const isCurrent = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm transition-colors ${
                  isCurrent
                    ? "bg-primary/20 text-primary font-medium"
                    : "text-muted hover:bg-card-bg hover:text-white"
                }`}
              >
                {isCurrent && (
                  <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                )}
                <span>{label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SubNav({ group }: { group: NavGroup }) {
  const pathname = usePathname();
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!scrollRef.current) return;
    const active = scrollRef.current.querySelector("[data-active='true']");
    if (active) {
      active.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [pathname]);

  const Icon = group.icon;

  return (
    <div className="w-full border-b border-card-border/40 bg-dark-bg/60 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 py-1">
          <div className="flex items-center gap-1.5 shrink-0 pr-3 border-r border-card-border/40">
            <Icon className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold uppercase tracking-wider text-primary">
              {group.label}
            </span>
          </div>
          <div
            ref={scrollRef}
            className="flex items-center gap-1 overflow-x-auto py-1"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {group.links.map(({ href, label }) => {
              const isCurrent = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  data-active={isCurrent}
                  className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                    isCurrent
                      ? "bg-primary text-white shadow-sm shadow-primary/30"
                      : "text-muted hover:bg-card-bg/80 hover:text-white"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TimeNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, cycleTheme } = useTheme();
  const pathname = usePathname();
  const activeGroup = findActiveGroup(pathname);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-card-border/60 bg-dark-bg/80 backdrop-blur-xl">
        <nav className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center justify-between">
            {/* Logo — Jayoti branding */}
            <Link href="/time" className="flex items-center gap-2.5 shrink-0">
              <span className="font-heading text-lg sm:text-xl font-extrabold text-white tracking-tight">
                Jayoti <span className="text-secondary">Time</span>
              </span>
            </Link>

            {/* Desktop dropdown menus */}
            <div className="hidden lg:flex items-center gap-1">
              {navGroups.map((group) => (
                <DropdownMenu
                  key={group.label}
                  group={group}
                  isActive={activeGroup?.label === group.label}
                />
              ))}
            </div>

            {/* Theme toggle + Mobile toggle */}
            <div className="flex items-center gap-2">
              <button
                onClick={cycleTheme}
                className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-muted hover:bg-card-bg/60 hover:text-white transition-colors"
                title={`Theme: ${theme}`}
              >
                <span className="text-sm">
                  {theme === "default" ? "🌙" : theme === "galaxy" ? "🌌" : theme === "aurora" ? "🌈" : "🔴"}
                </span>
              </button>
              <Link
                href="/"
                className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs text-muted hover:bg-card-bg/60 hover:text-white transition-colors"
              >
                Jayoti Home
              </Link>
              <button
                onClick={() => setMobileOpen(!mobileOpen)}
                className="lg:hidden flex items-center justify-center rounded-lg p-2 text-muted hover:bg-card-bg hover:text-white transition-colors"
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </div>
        </nav>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-card-border/60 bg-dark-bg/95 backdrop-blur-xl max-h-[80vh] overflow-y-auto">
            <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
              {navGroups.map((group) => {
                const Icon = group.icon;
                const isGroupActive = activeGroup?.label === group.label;
                return (
                  <div key={group.label} className="mb-4">
                    <div
                      className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider ${
                        isGroupActive ? "text-primary" : "text-muted/60"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {group.label}
                    </div>
                    <div className="grid grid-cols-2 gap-1 mt-1">
                      {group.links.map(({ href, label }) => {
                        const isCurrent = pathname === href;
                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setMobileOpen(false)}
                            className={`rounded-lg px-3 py-2 text-sm transition-colors ${
                              isCurrent
                                ? "bg-primary/20 text-primary font-medium"
                                : "text-muted hover:bg-card-bg hover:text-white"
                            }`}
                          >
                            {isCurrent && (
                              <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary mr-1.5 align-middle" />
                            )}
                            {label}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {activeGroup && <SubNav group={activeGroup} />}
    </>
  );
}
