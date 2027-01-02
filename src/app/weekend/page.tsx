import { Metadata } from "next";
import Link from "next/link";
import { METROS } from "@/data/classifieds";

export const metadata: Metadata = {
  title: "Weekend Highlights — Jayoti",
  description: "Events, deals, and highlights happening this weekend near you. Choose your metro to see what's on.",
  alternates: { canonical: "/weekend" },
};

export default function WeekendIndexPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:py-14">
      <Link href="/" className="inline-block text-[13px] font-[600] mb-4" style={{ color: "var(--primary)" }}>
        &larr; Home
      </Link>

      <h1 className="text-[28px] sm:text-[34px] font-[700]" style={{ letterSpacing: "-1px", color: "var(--ink)" }}>
        This Weekend
      </h1>
      <p className="mt-2 text-[15px]" style={{ color: "var(--muted)" }}>
        Events, deals, and highlights near you. Pick your metro.
      </p>

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        {METROS.map((m) => (
          <Link
            key={m.slug}
            href={`/weekend/${m.slug}`}
            className="flex items-center gap-3 rounded-xl border p-4 transition-all hover:shadow-md"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <div
              className="flex h-10 w-10 items-center justify-center rounded-full text-[16px] font-[700] text-white"
              style={{ background: "var(--primary)" }}
            >
              {m.name.charAt(0)}
            </div>
            <div>
              <p className="text-[14px] font-[600]" style={{ color: "var(--ink)" }}>{m.name}</p>
              <p className="text-[11px]" style={{ color: "var(--muted)" }}>{m.states.join(", ")}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
