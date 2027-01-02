"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function GlobalFooter() {
  const pathname = usePathname();

  // Don't render on homepage or sections with their own footers
  if (pathname === "/") return null;
  if (pathname.startsWith("/time") || pathname.startsWith("/calc") || pathname.startsWith("/tools")) return null;

  return (
    <footer
      className="mt-auto px-4 py-8 sm:px-6"
      style={{ background: "var(--dark)", color: "rgba(255,255,255,0.7)" }}
    >
      <div className="mx-auto max-w-[1260px]">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-2">
            <img src="/brand/logo-full.png" alt="Jayoti" className="h-8 w-auto brightness-0 invert" />
          </div>

          <nav className="flex flex-wrap gap-x-4 gap-y-1 text-[12px]">
            <Link href="/privacy" className="hover:text-white transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link href="/about" className="hover:text-white transition-colors">About</Link>
            <Link href="/corrections" className="hover:text-white transition-colors">Corrections</Link>
            <Link href="/contact" className="hover:text-white transition-colors">Contact</Link>
          </nav>
        </div>

        <div className="mt-5 border-t pt-3" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
          <small className="text-[11px]" style={{ color: "rgba(255,255,255,0.35)" }}>
            &copy; 2027 Jayoti. All rights reserved.
          </small>
        </div>
      </div>
    </footer>
  );
}
