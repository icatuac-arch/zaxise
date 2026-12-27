"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import JayotiLogo from "@/components/JayotiLogo";
import MetroPicker from "@/components/MetroPicker";
import ThemeSwitcher from "@/components/ThemeSwitcher";

interface Props {
  searchQuery: string;
  onSearch: (query: string) => void;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/deals", label: "Deals" },
  { href: "/internships", label: "Internships" },
  { href: "https://indianprograms.com/", label: "Events", external: true },
  { href: "/near-me", label: "Near me" },
  { href: "/tools", label: "Tools" },
  { href: "/calc", label: "Calculators" },
  { href: "/time", label: "Time & Space" },
  { href: "/travel", label: "Travel" },
  { href: "/life", label: "Life" },
  { href: "/explore", label: "Explore" },
];

export default function SiteHeader({ searchQuery, onSearch }: Props) {
  const router = useRouter();
  const [localQuery, setLocalQuery] = useState(searchQuery);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && localQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(localQuery.trim())}`);
    }
  };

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
          id="primary-nav"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((link) =>
            link.external ? (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="whitespace-nowrap transition-colors"
                style={{ color: "var(--muted)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--muted)")}
                aria-label={`${link.label} (opens indianprograms.com)`}
              >
                {link.label} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <Link
                key={link.label}
                href={link.href}
                className="transition-colors"
                style={{ color: "var(--muted)" }}
                onMouseEnter={(e) => (e.currentTarget.style.color = "var(--primary)")}
                onMouseLeave={(e) => (e.currentTarget.style.color = "var(--muted)")}
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        {/* Metro + Theme + Search */}
        <div className="ml-auto hidden items-center gap-3 lg:flex">
          <MetroPicker compact />
          <ThemeSwitcher />
        </div>
        {/* Search button removed — search bar is in the hero section below */}

        {/* Mobile menu toggle */}
        <button
          className="ml-auto rounded-lg p-2 text-[20px] lg:hidden"
          style={{ border: "1px solid var(--line)", background: "var(--surface)" }}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
          aria-expanded={menuOpen}
          aria-controls="primary-nav"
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
