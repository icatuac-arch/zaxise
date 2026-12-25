"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import JayotiLogo from "@/components/JayotiLogo";

export default function GlobalFooter() {
  const pathname = usePathname();

  // Don't render on homepage — it has its own SiteFooter
  if (pathname === "/") return null;

  return (
    <footer
      className="mt-auto"
      style={{ background: "var(--surface)", borderTop: "1px solid var(--line)", color: "var(--muted)" }}
    >
      <div className="mx-auto flex max-w-[1260px] flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
        <Link href="/" aria-label="Jayoti home">
          <JayotiLogo size="sm" />
        </Link>
        <nav className="flex flex-wrap items-center gap-4 text-[12px]">
          <Link href="/deals" className="hover:text-ink transition-colors">Deals</Link>
          <Link href="/tools" className="hover:text-ink transition-colors">Tools</Link>
          <Link href="/calc" className="hover:text-ink transition-colors">Calculators</Link>
          <Link href="/travel" className="hover:text-ink transition-colors">Travel</Link>
          <Link href="/rent-or-buy" className="hover:text-ink transition-colors">Rent or Buy</Link>
          <a href="https://indianprograms.com" target="_blank" rel="noopener noreferrer" className="hover:text-ink transition-colors">IndianPrograms</a>
          <a href="https://tikvite.com" target="_blank" rel="noopener noreferrer" className="hover:text-ink transition-colors">Tikvite</a>
        </nav>
        <small className="text-[11px]">&copy; 2026 Jayoti</small>
      </div>
    </footer>
  );
}
