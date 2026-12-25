import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 py-16 text-center">
      <div
        className="mb-6 flex h-20 w-20 items-center justify-center rounded-full text-[36px]"
        style={{ background: "var(--tint)", color: "var(--primary)" }}
      >
        ?
      </div>
      <h1 className="text-[32px] font-[700]" style={{ letterSpacing: "-1.2px", color: "var(--ink)" }}>
        Page not found
      </h1>
      <p className="mt-2 text-[16px]" style={{ color: "var(--muted)" }}>
        We couldn&apos;t find that page. It may have moved or no longer exists.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full px-5 py-2.5 text-[14px] font-[650] text-white"
          style={{ background: "var(--primary)" }}
        >
          Go home
        </Link>
        <Link
          href="/search"
          className="rounded-full border px-5 py-2.5 text-[14px] font-[650]"
          style={{ borderColor: "var(--line)", color: "var(--ink)" }}
        >
          Search Jayoti
        </Link>
      </div>

      <div className="mt-10 grid gap-3 text-left sm:grid-cols-2">
        {[
          { label: "Tools & Calculators", href: "/tools-savings" },
          { label: "Life in America", href: "/life" },
          { label: "Travel", href: "/travel" },
          { label: "Explore everything", href: "/explore" },
          { label: "Events", href: "https://indianprograms.com/" },
          { label: "Report an issue", href: "/corrections" },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-lg border px-4 py-3 text-[14px] font-[500] transition-all hover:shadow-sm"
            style={{ borderColor: "var(--line)" }}
          >
            {l.label} →
          </Link>
        ))}
      </div>
    </div>
  );
}
