"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import JayotiLogo from "@/components/JayotiLogo";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "#community", label: "Events", homeOnly: true },
  { href: "/deals", label: "Deals" },
  { href: "/tools", label: "Tools" },
  { href: "/calc", label: "Calculators" },
  { href: "/travel", label: "Travel" },
  { href: "/time", label: "Time & Space" },
  { href: "/classifieds", label: "Classifieds" },
  { href: "/facts", label: "Did You Know" },
  { href: "/rent-or-buy", label: "Rent or Buy" },
  { href: "https://indianprograms.com", label: "Events ↗", external: true },
  { href: "https://tikvite.com/", label: "Ticketing ↗", external: true },
];

export default function GlobalNav() {
  const pathname = usePathname();

  // Don't render on homepage — it has its own SiteHeader
  if (pathname === "/") return null;

  return (
    <header
      className="sticky top-0 z-10 bg-white/95 backdrop-blur-[18px]"
      style={{ borderBottom: "1px solid var(--line)", boxShadow: "0 2px 22px rgba(0,0,0,0.03)" }}
    >
      <div className="mx-auto flex max-w-[1260px] items-center gap-5 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Jayoti home">
          <JayotiLogo size="sm" />
        </Link>

        <nav className="hidden flex-1 items-center gap-4 overflow-x-auto text-[13px] font-[650] md:flex">
          {NAV_LINKS.filter((l) => !l.homeOnly).map((link) =>
            link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 transition-colors"
                style={{ color: pathname === link.href ? "var(--primary)" : undefined }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = pathname === link.href ? "var(--primary)" : "")}
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.href}
                href={link.href}
                className="shrink-0 transition-colors"
                style={{
                  color: pathname.startsWith(link.href) && link.href !== "/"
                    ? "var(--primary)"
                    : undefined,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
                onMouseLeave={(e) => {
                  const isActive = pathname.startsWith(link.href) && link.href !== "/";
                  e.currentTarget.style.color = isActive ? "var(--primary)" : "";
                }}
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        {/* Search link */}
        <Link
          href="/search"
          className="hidden md:flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-[650] transition-colors"
          style={{
            background: "var(--tint)",
            color: pathname.startsWith("/search") ? "var(--primary)" : "var(--muted)",
          }}
          aria-label="Search the site"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          Search
        </Link>

        {/* Mobile: Home + Search */}
        <div className="flex flex-1 items-center justify-end gap-2 md:hidden">
          <Link
            href="/search"
            className="rounded-lg px-3 py-1.5 text-[12px] font-[700] flex items-center gap-1"
            style={{ background: "var(--tint)", color: "var(--primary)" }}
            aria-label="Search"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          </Link>
          <Link
            href="/"
            className="rounded-lg px-3 py-1.5 text-[12px] font-[700]"
            style={{ background: "var(--tint)", color: "var(--primary)" }}
          >
            ← Home
          </Link>
        </div>
      </div>
    </header>
  );
}
