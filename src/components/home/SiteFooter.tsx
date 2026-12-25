"use client";

import JayotiLogo from "@/components/JayotiLogo";

export default function SiteFooter() {
  return (
    <footer
      className="px-6 py-8"
      style={{ background: "var(--surface)", borderTop: "1px solid var(--line)", color: "var(--muted)" }}
    >
      <div className="mx-auto flex max-w-[1208px] flex-wrap items-start justify-between gap-5">
        <div>
          <JayotiLogo size="lg" showTagline />
        </div>
        <div className="text-sm">
          <a
            href="https://indianprograms.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink transition-colors"
          >
            IndianPrograms
          </a>
          {" · "}
          <a
            href="https://tikvite.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-ink transition-colors"
          >
            Tikvite
          </a>
        </div>
        <small className="text-sm">&copy; 2026 Jayoti</small>
      </div>
    </footer>
  );
}
