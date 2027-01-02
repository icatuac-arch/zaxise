"use client";

import Link from "next/link";

const footerLinks = [
  { href: "/time", label: "Home" },
  { href: "/time/world-clock", label: "World Clock" },
  { href: "/time/astronomy", label: "Astronomy" },
  { href: "/time/iss-tracker", label: "ISS Tracker" },
];

export default function TimeFooter() {
  return (
    <footer className="border-t border-card-border/60 bg-dark-bg">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:justify-between">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <Link href="/time" className="flex items-center gap-2.5">
              <span className="font-heading text-lg font-extrabold text-white tracking-tight">
                Jayoti <span className="text-secondary">Time</span>
              </span>
            </Link>
            <p className="text-sm text-muted-dark">
              Free tools for time, dates, and space
            </p>
          </div>

          <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            {footerLinks.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="text-sm text-muted transition-colors hover:text-white"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 border-t border-card-border/40 pt-6 text-center space-y-2">
          <p className="text-xs text-muted-dark">
            &copy; 2027 Jayoti.com &middot; Part of{" "}
            <Link href="/" className="text-primary hover:text-primary/80 transition-colors">
              Jayoti
            </Link>
          </p>
          <p className="text-xs text-muted-dark/70">
            For informational purposes only. Not professional advice.
          </p>
        </div>
      </div>
    </footer>
  );
}
