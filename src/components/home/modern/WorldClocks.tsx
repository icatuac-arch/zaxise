"use client";

import { useEffect, useState } from "react";

const ZONES = [
  { label: "San Francisco", zone: "America/Los_Angeles" },
  { label: "New York", zone: "America/New_York" },
  { label: "London", zone: "Europe/London" },
  { label: "Dubai", zone: "Asia/Dubai" },
  { label: "India", zone: "Asia/Kolkata" },
  { label: "Singapore", zone: "Asia/Singapore" },
  { label: "Sydney", zone: "Australia/Sydney" },
  { label: "Toronto", zone: "America/Toronto" },
  { label: "Paris", zone: "Europe/Paris" },
];

export default function WorldClocks() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!now) return <div className="mb-6 h-[52px]" />;

  return (
    <div
      className="mb-6 flex gap-0 overflow-x-auto"
      style={{ borderTop: "1px solid var(--line)", borderBottom: "1px solid var(--line)" }}
    >
      {ZONES.map((z, i) => (
        <div
          key={z.zone}
          className="shrink-0 px-5 py-3"
          style={{ borderRight: i < ZONES.length - 1 ? "1px solid var(--line)" : undefined }}
        >
          <small className="block text-[12px]" style={{ color: "var(--muted)" }}>{z.label}</small>
          <b
            className="block text-[25px] font-[650] tabular-nums"
            style={{ letterSpacing: "-1px", color: "var(--ink)" }}
          >
            {new Intl.DateTimeFormat("en-US", { timeZone: z.zone, hour: "numeric", minute: "2-digit" }).format(now)}
          </b>
          <small className="text-[11px]" style={{ color: "var(--muted)" }}>
            {new Intl.DateTimeFormat("en-US", { timeZone: z.zone, weekday: "short", month: "short", day: "numeric" }).format(now)}
          </small>
        </div>
      ))}
    </div>
  );
}
