"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import JayotiLogo from "@/components/JayotiLogo";
import MetroPicker from "@/components/MetroPicker";
import ThemeSwitcher from "@/components/ThemeSwitcher";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/deals", label: "Deals" },
  { href: "/internships", label: "Internships" },
  { href: "https://indianprograms.com", label: "Events ↗", external: true },
  { href: "/near-me", label: "Near me" },
  { href: "/travel", label: "Travel" },
  { href: "/life", label: "Life in America" },
  { href: "/tools", label: "Tools" },
  { href: "/calc", label: "Calculators" },
  { href: "/time", label: "Time & Space" },
  { href: "/explore", label: "Explore" },
];

export default function GlobalNav() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  // Don't render on homepage (has SiteHeader) or sections with their own navbars
  if (pathname === "/") return null;
  if (pathname.startsWith("/time") || pathname.startsWith("/calc") || pathname.startsWith("/tools")) return null;

  return (
    <header
      className="sticky top-0 z-30 bg-white/95 backdrop-blur-[18px]"
      style={{ borderBottom: "1px solid var(--line)" }}
    >
      <div className="mx-auto flex max-w-[1512px] items-center gap-6 px-5 py-0 sm:px-10" style={{ height: 72 }}>
        <Link href="/" aria-label="Jayoti home">
          <JayotiLogo size="lg" showTagline />
        </Link>

        <nav
          className="hidden flex-1 items-center gap-6 text-[14px] font-[550] lg:flex"
          id="global-nav"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) =>
            link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 transition-colors"
                style={{ color: "var(--muted)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--muted)")}
                aria-label={`${link.label} (opens indianprograms.com)`}
              >
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="shrink-0 transition-colors"
                style={{
                  color: pathname.startsWith(link.href) && link.href !== "/"
                    ? "var(--primary)"
                    : "var(--muted)",
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
                onMouseLeave={(e) => {
                  const isActive = pathname.startsWith(link.href) && link.href !== "/";
                  e.currentTarget.style.color = isActive ? "var(--primary)" : "var(--muted)";
                }}
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        {/* Metro + Search */}
        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <MetroPicker compact />
          <ThemeSwitcher />
        </div>
        <Link
          href="/search"
          className="hidden shrink-0 items-center gap-2 rounded-full px-[18px] py-[11px] text-[14px] lg:flex"
          style={{ background: "var(--tint)", color: "var(--muted)" }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          Search
        </Link>

        {/* Mobile menu toggle */}
        <button
          className="ml-auto rounded-lg p-2 text-[20px] lg:hidden"
          style={{ border: "1px solid var(--line)", background: "var(--surface)" }}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls="global-nav"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile nav */}
      {menuOpen && (
        <nav
          className="border-t px-5 py-4 lg:hidden"
          style={{ borderColor: "var(--line)", background: "var(--surface)" }}
        >
          {NAV_LINKS.map((link) =>
            link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="block py-2.5 text-[15px] font-[550]"
                onClick={() => setMenuOpen(false)}
                aria-label={`${link.label} (opens indianprograms.com)`}
              >
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                className="block py-2.5 text-[15px] font-[550]"
                style={{
                  color: pathname.startsWith(link.href) && link.href !== "/"
                    ? "var(--primary)" : undefined,
                }}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </Link>
            )
          )}
          <Link
            href="/search"
            className="mt-2 block rounded-lg px-4 py-2.5 text-center text-[14px] font-[600]"
            style={{ background: "var(--tint)", color: "var(--primary)" }}
            onClick={() => setMenuOpen(false)}
          >
            Search Jayoti
          </Link>
        </nav>
      )}
    </header>
  );
}
