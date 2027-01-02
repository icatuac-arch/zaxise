"use client";

import { useEffect, useState } from "react";

const ALL_ZONES = [
  { label: "San Francisco", zone: "America/Los_Angeles" },
  { label: "New York", zone: "America/New_York" },
  { label: "Chicago", zone: "America/Chicago" },
  { label: "London", zone: "Europe/London" },
  { label: "Paris", zone: "Europe/Paris" },
  { label: "Berlin", zone: "Europe/Berlin" },
  { label: "Dubai", zone: "Asia/Dubai" },
  { label: "India", zone: "Asia/Kolkata" },
  { label: "Singapore", zone: "Asia/Singapore" },
  { label: "Hong Kong", zone: "Asia/Hong_Kong" },
  { label: "Tokyo", zone: "Asia/Tokyo" },
  { label: "Sydney", zone: "Australia/Sydney" },
  { label: "Auckland", zone: "Pacific/Auckland" },
  { label: "Toronto", zone: "America/Toronto" },
  { label: "Nairobi", zone: "Africa/Nairobi" },
  { label: "Johannesburg", zone: "Africa/Johannesburg" },
  { label: "São Paulo", zone: "America/Sao_Paulo" },
  { label: "Mexico City", zone: "America/Mexico_City" },
  { label: "Bangkok", zone: "Asia/Bangkok" },
  { label: "Seoul", zone: "Asia/Seoul" },
  { label: "Jakarta", zone: "Asia/Jakarta" },
  { label: "Kuala Lumpur", zone: "Asia/Kuala_Lumpur" },
  { label: "Amsterdam", zone: "Europe/Amsterdam" },
  { label: "Moscow", zone: "Europe/Moscow" },
  { label: "Honolulu", zone: "Pacific/Honolulu" },
  { label: "Anchorage", zone: "America/Anchorage" },
  { label: "Dhaka", zone: "Asia/Dhaka" },
  { label: "Karachi", zone: "Asia/Karachi" },
  { label: "Kathmandu", zone: "Asia/Kathmandu" },
  { label: "Fiji", zone: "Pacific/Fiji" },
  { label: "Cairo", zone: "Africa/Cairo" },
  { label: "Buenos Aires", zone: "America/Argentina/Buenos_Aires" },
  { label: "Istanbul", zone: "Europe/Istanbul" },
  { label: "Riyadh", zone: "Asia/Riyadh" },
  { label: "Lagos", zone: "Africa/Lagos" },
  { label: "Manila", zone: "Asia/Manila" },
  { label: "Taipei", zone: "Asia/Taipei" },
  { label: "Lima", zone: "America/Lima" },
  { label: "Denver", zone: "America/Denver" },
  { label: "Colombo", zone: "Asia/Colombo" },
  { label: "Tehran", zone: "Asia/Tehran" },
  { label: "Yangon", zone: "Asia/Yangon" },
  { label: "Adelaide", zone: "Australia/Adelaide" },
  { label: "Samoa", zone: "Pacific/Apia" },
];

const DEFAULT_ZONES = ["America/Los_Angeles", "America/New_York", "Europe/London", "Asia/Dubai", "Asia/Kolkata", "Asia/Singapore", "Australia/Sydney", "America/Toronto", "Europe/Paris"];
const STORAGE_KEY = "jayoti_clocks";

export default function WorldClocks() {
  const [now, setNow] = useState<Date | null>(null);
  const [selectedZones, setSelectedZones] = useState<string[]>(DEFAULT_ZONES);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) setSelectedZones(parsed);
      }
    } catch {}
    return () => clearInterval(id);
  }, []);

  const toggleZone = (zone: string) => {
    setSelectedZones((prev) => {
      const next = prev.includes(zone) ? prev.filter((z) => z !== zone) : [...prev, zone];
      if (next.length === 0) return prev;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const displayZones = ALL_ZONES.filter((z) => selectedZones.includes(z.zone));

  if (!now) return <div className="mb-6 h-[52px]" />;

  return (
    <div className="mb-6">
      <div
        className="flex overflow-x-auto scrollbar-hide sm:grid"
        style={{
          gridTemplateColumns: `repeat(${Math.min(displayZones.length, 9)}, minmax(0, 1fr))`,
          borderTop: "1px solid var(--line)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        {displayZones.map((z, i) => (
          <div key={z.zone} className="flex-shrink-0 px-3 py-3 text-center"
            style={{ borderRight: i < displayZones.length - 1 ? "1px solid var(--line)" : undefined, minWidth: "80px" }}>
            <small className="block text-[10px] sm:text-[11px] leading-tight" style={{ color: "var(--muted)" }}>
              {z.label}
              <span className="ml-1 text-[9px] font-[600]" style={{ color: "var(--primary)" }}>
                {new Intl.DateTimeFormat("en-US", { timeZone: z.zone, timeZoneName: "short" }).format(now).split(", ").pop()?.split(" ").pop() || ""}
              </span>
            </small>
            <b className="block text-[clamp(16px,2vw,25px)] font-[650] tabular-nums"
              style={{ letterSpacing: "-1px", color: "var(--ink)" }}>
              {new Intl.DateTimeFormat("en-US", { timeZone: z.zone, hour: "numeric", minute: "2-digit" }).format(now)}
            </b>
            <small className="text-[10px] hidden sm:block" style={{ color: "var(--muted)" }}>
              {new Intl.DateTimeFormat("en-US", { timeZone: z.zone, weekday: "short", month: "short", day: "numeric" }).format(now)}
            </small>
          </div>
        ))}
      </div>

      <div className="flex justify-end mt-1">
        <button onClick={() => setEditing(!editing)}
          className="text-[11px] font-[600] px-2 py-1 rounded"
          style={{ color: "var(--primary)" }}>
          {editing ? "Done ✓" : "Customize clocks ⚙"}
        </button>
      </div>

      {editing && (
        <div className="mt-2 rounded-[14px] border p-4" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <p className="text-[12px] mb-3" style={{ color: "var(--muted)" }}>
            Select cities ({selectedZones.length} selected):
          </p>
          <div className="flex flex-wrap gap-2">
            {ALL_ZONES.map((z) => {
              const active = selectedZones.includes(z.zone);
              return (
                <button key={z.zone} onClick={() => toggleZone(z.zone)}
                  className="rounded-full px-3 py-1 text-[12px] transition-all"
                  style={{
                    border: `1px solid ${active ? "var(--primary)" : "var(--line)"}`,
                    background: active ? "var(--tint)" : "var(--surface)",
                    color: active ? "var(--primary)" : "var(--ink)",
                    fontWeight: active ? 700 : 500,
                  }}>
                  {active ? "✓ " : ""}{z.label}{" "}
                  <span style={{ opacity: 0.6, fontSize: "10px" }}>
                    {now ? new Intl.DateTimeFormat("en-US", { timeZone: z.zone, timeZoneName: "short" }).format(now).split(" ").pop() : ""}
                  </span>
                </button>
              );
            })}
          </div>
          <button onClick={() => { setSelectedZones(DEFAULT_ZONES); localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ZONES)); }}
            className="mt-3 text-[11px] font-[600]" style={{ color: "var(--muted)" }}>
            Reset to defaults
          </button>
        </div>
      )}
    </div>
  );
}
