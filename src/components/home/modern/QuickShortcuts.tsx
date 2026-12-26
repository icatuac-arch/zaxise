"use client";

import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";

export default function QuickShortcuts() {
  const { metro, metroLabel } = useMetro();

  // Build metro-aware shortcuts
  const eventsUrl = metro
    ? `https://indianprograms.com/?metro=${encodeURIComponent(metroLabel)}`
    : "https://indianprograms.com/";

  const SHORTCUTS = [
    { label: metro ? `Events in ${metroLabel}` : "Events this weekend", href: eventsUrl, external: true },
    { label: "Indian groceries", href: "/near-me/groceries" },
    { label: "Veg / Jain food", href: "/near-me/veg-food" },
    { label: "OCI & passport", href: "/life/documents" },
    { label: "India time", href: "/time" },
    { label: "Send money to India", href: "/life/money" },
  ];

  return (
    <div className="mb-7 flex gap-[9px] overflow-x-auto pb-1">
      {SHORTCUTS.map((s, i) =>
        s.external ? (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 whitespace-nowrap rounded-full px-[15px] py-[9px] text-[13px] font-[600]"
            style={
              i === 0
                ? { background: "var(--dark)", color: "white", border: "1px solid var(--dark)" }
                : { border: "1px solid var(--line)", color: "var(--ink)" }
            }
          >
            {s.label}
          </a>
        ) : (
          <Link
            key={s.label}
            href={s.href}
            className="shrink-0 whitespace-nowrap rounded-full px-[15px] py-[9px] text-[13px] font-[600]"
            style={{ border: "1px solid var(--line)", color: "var(--ink)" }}
          >
            {s.label}
          </Link>
        )
      )}
    </div>
  );
}
