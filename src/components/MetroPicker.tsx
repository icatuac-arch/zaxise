"use client";

import { useState, useEffect, useRef } from "react";

const METROS = [
  { id: "bay-area", label: "Bay Area, CA", state: "CA" },
  { id: "los-angeles", label: "Los Angeles, CA", state: "CA" },
  { id: "new-york", label: "New York, NY", state: "NY" },
  { id: "chicago", label: "Chicago, IL", state: "IL" },
  { id: "houston", label: "Houston, TX", state: "TX" },
  { id: "dallas", label: "Dallas, TX", state: "TX" },
  { id: "seattle", label: "Seattle, WA", state: "WA" },
  { id: "atlanta", label: "Atlanta, GA", state: "GA" },
  { id: "boston", label: "Boston, MA", state: "MA" },
  { id: "washington-dc", label: "Washington DC", state: "DC" },
  { id: "miami", label: "Miami, FL", state: "FL" },
  { id: "phoenix", label: "Phoenix, AZ", state: "AZ" },
  { id: "denver", label: "Denver, CO", state: "CO" },
  { id: "philadelphia", label: "Philadelphia, PA", state: "PA" },
  { id: "san-diego", label: "San Diego, CA", state: "CA" },
  { id: "austin", label: "Austin, TX", state: "TX" },
  { id: "detroit", label: "Detroit, MI", state: "MI" },
  { id: "minneapolis", label: "Minneapolis, MN", state: "MN" },
  { id: "portland", label: "Portland, OR", state: "OR" },
  { id: "charlotte", label: "Charlotte, NC", state: "NC" },
  { id: "raleigh", label: "Raleigh, NC", state: "NC" },
  { id: "nashville", label: "Nashville, TN", state: "TN" },
  { id: "columbus", label: "Columbus, OH", state: "OH" },
  { id: "pittsburgh", label: "Pittsburgh, PA", state: "PA" },
];

const STORAGE_KEY = "jayoti_metro";

interface Props {
  onSelect?: (metro: string | null) => void;
  compact?: boolean;
}

export default function MetroPicker({ onSelect, compact = false }: Props) {
  const [selected, setSelected] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setSelected(saved);
      onSelect?.(saved);
    }
  }, [onSelect]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSelect = (id: string | null) => {
    setSelected(id);
    if (id) {
      localStorage.setItem(STORAGE_KEY, id);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
    onSelect?.(id);
    setOpen(false);
    setSearch("");
  };

  const filtered = METROS.filter(
    (m) => m.label.toLowerCase().includes(search.toLowerCase()) || m.id.includes(search.toLowerCase())
  );

  const selectedLabel = selected ? METROS.find((m) => m.id === selected)?.label : null;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-[600] transition-colors"
        style={{
          border: "1px solid var(--line)",
          background: selected ? "var(--tint)" : "var(--surface)",
          color: selected ? "var(--primary)" : "var(--muted)",
        }}
      >
        <span>⌖</span>
        {compact ? (selectedLabel?.split(",")[0] || "Metro") : (selectedLabel || "Choose metro")}
      </button>

      {open && (
        <div
          className="absolute right-0 top-full z-50 mt-2 w-[280px] rounded-xl border shadow-lg"
          style={{ borderColor: "var(--line)", background: "var(--surface)" }}
        >
          <div className="p-2">
            <input
              autoFocus
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search metros..."
              className="w-full rounded-lg border px-3 py-2 text-[13px] outline-none"
              style={{ borderColor: "var(--line)" }}
            />
          </div>
          <div className="max-h-[280px] overflow-y-auto px-1 pb-1">
            {selected && (
              <button
                onClick={() => handleSelect(null)}
                className="w-full rounded-lg px-3 py-2 text-left text-[13px] transition-colors"
                style={{ color: "var(--muted)" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--tint)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "")}
              >
                ✕ Clear selection (national)
              </button>
            )}
            {filtered.map((m) => (
              <button
                key={m.id}
                onClick={() => handleSelect(m.id)}
                className="w-full rounded-lg px-3 py-2 text-left text-[13px] font-[500] transition-colors"
                style={{
                  color: m.id === selected ? "var(--primary)" : "var(--ink)",
                  fontWeight: m.id === selected ? 700 : 500,
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = "var(--tint)")}
                onMouseLeave={(e) => (e.currentTarget.style.background = "")}
              >
                {m.label}
                {m.id === selected && " ✓"}
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="px-3 py-2 text-[12px]" style={{ color: "var(--muted)" }}>
                No metros match &ldquo;{search}&rdquo;
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
