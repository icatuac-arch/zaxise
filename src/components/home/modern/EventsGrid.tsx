"use client";

import { useEffect, useState } from "react";

interface Event {
  id: string;
  title: string;
  category?: string;
  date?: string;
  venue?: string;
  url?: string;
  image_url?: string;
}

const FALLBACK_EVENTS: Event[] = [
  { id: "1", title: "Concerts & live music", category: "Music", venue: "Explore listings" },
  { id: "2", title: "Community celebrations", category: "Culture", venue: "Explore listings" },
  { id: "3", title: "Indian entertainment", category: "Stage", venue: "Explore listings" },
];

const GRADIENTS = [
  "linear-gradient(150deg, var(--dark), color-mix(in srgb, var(--dark) 60%, black))",
  "linear-gradient(145deg, var(--accent), color-mix(in srgb, var(--accent) 50%, var(--dark)))",
  "linear-gradient(145deg, var(--primary), color-mix(in srgb, var(--primary) 50%, var(--dark)))",
];

// Map metro IDs to event API metro_region names
// Map metro picker IDs to event table metro_region values
const METRO_TO_REGION: Record<string, string> = {
  "bay-area": "Bay Area",
  "los-angeles": "LA",
  "new-york": "New York",
  "chicago": "Chicago",
  "houston": "Houston",
  "dallas": "Dallas",
  "seattle": "Seattle",
  "atlanta": "Atlanta",
  "boston": "Boston",
  "washington-dc": "DC",
  "miami": "Miami",
  "phoenix": "Phoenix",
  "denver": "Denver",
  "philadelphia": "Philadelphia",
  "san-diego": "San Diego",
  "austin": "Austin",
  "detroit": "Detroit",
  "minneapolis": "Minneapolis",
  "charlotte": "Charlotte",
  "raleigh": "Research Triangle",
  "nashville": "Nashville",
  "columbus": "Columbus",
  "pittsburgh": "Pittsburgh",
  "portland": "portland",
  "sacramento": "Sacramento",
  "tampa": "Tampa",
  "orlando": "Orlando",
};

export default function EventsGrid({ metro }: { metro?: string | null }) {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    // Don't fetch until metro is known — prevents showing random events on initial load
    if (!metro) {
      setEvents(FALLBACK_EVENTS);
      return;
    }
    const region = METRO_TO_REGION[metro] || metro;
    fetch(`/api/v1/events?metro=${encodeURIComponent(region)}&limit=100`)
      .then((r) => r.json())
      .then((d) => {
        const raw = d.events ?? d.data ?? [];
        // Map API response to Event interface
        const mapped: Event[] = raw.map((e: any) => ({
          id: e.id || String(Math.random()),
          title: e.title || "Event",
          category: e.category,
          date: e.date,
          venue: e.venue ? `${e.venue}${e.city ? `, ${e.city}` : ""}` : e.city || undefined,
          url: e.id ? `https://indianprograms.com/e/${e.id.replace(/-/g, '').substring(0, 7)}` : "https://indianprograms.com/",
          image_url: e.image_url,
        }));
        // Show up to 30 for auto-scroll, minimum 3
        setEvents(mapped.length >= 3 ? mapped : FALLBACK_EVENTS);
      })
      .catch(() => setEvents(FALLBACK_EVENTS));
  }, [metro]);

  const display = events.length ? events : FALLBACK_EVENTS;

  // Auto-scroll: show 6 at a time, cycle every 5 seconds
  const PAGE_SIZE = 6;
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(display.length / PAGE_SIZE));

  useEffect(() => {
    if (totalPages <= 1) return;
    const id = setInterval(() => {
      setPage((p) => (p + 1) % totalPages);
    }, 15000);
    return () => clearInterval(id);
  }, [totalPages]);

  const visible = display.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);
  // Pad to 6 if last page is short (wrap around)
  while (visible.length < PAGE_SIZE && display.length > PAGE_SIZE) {
    visible.push(display[visible.length - PAGE_SIZE + display.length * 10 % display.length] || display[0]);
  }

  // Category-based accent color for the section
  const CATEGORY_COLORS: Record<string, string> = {
    festival: "var(--accent)",
    concert: "#8B5CF6",
    comedy: "#F59E0B",
    dance: "#EC4899",
    music: "#8B5CF6",
    stage: "#6366F1",
    community: "var(--primary)",
    cultural: "var(--primary)",
    vocal: "#14B8A6",
  };
  const dominantCategory = visible[0]?.category?.toLowerCase() || "";
  const accentColor = CATEGORY_COLORS[dominantCategory] || "var(--primary)";

  const goNext = () => setPage((p) => (p + 1) % totalPages);
  const goPrev = () => setPage((p) => (p - 1 + totalPages) % totalPages);

  return (
    <div className="relative">
      {/* Prev/Next arrows */}
      {totalPages > 1 && (
        <>
          <button
            onClick={goPrev}
            className="absolute -left-5 top-1/2 z-10 -translate-y-1/2 rounded-full p-2.5 shadow-lg transition-all hover:scale-110"
            style={{ background: "var(--primary)", color: "white", border: "none" }}
            aria-label="Previous events"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M15 18l-6-6 6-6"/></svg>
          </button>
          <button
            onClick={goNext}
            className="absolute -right-5 top-1/2 z-10 -translate-y-1/2 rounded-full p-2.5 shadow-lg transition-all hover:scale-110"
            style={{ background: "var(--primary)", color: "white", border: "none" }}
            aria-label="Next events"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M9 18l6-6-6-6"/></svg>
          </button>
        </>
      )}
      <div style={{ overflow: "hidden" }}>
      <div
        key={page}
        className="grid grid-cols-3 gap-3"
        style={{ animation: "slideIn 1.4s cubic-bezier(0.25, 0.46, 0.45, 0.94)" }}
      >
        <style>{`@keyframes slideIn { 0% { opacity: 0.2; transform: translateX(100%); } 100% { opacity: 1; transform: translateX(0); } }`}</style>
        {visible.map((e, i) => (
          <a
            key={`${e.id}-${i}`}
            href={e.url || "https://indianprograms.com/"}
            target="_blank"
            rel="noopener noreferrer"
            className="group block"
          >
            <div
              className="flex h-[clamp(100px,12vw,150px)] flex-col justify-end overflow-hidden rounded-[14px] p-3 text-white transition-all"
              style={{
                background: e.image_url
                  ? `linear-gradient(0deg, rgba(0,0,0,0.75), transparent 85%), url(${e.image_url})`
                  : GRADIENTS[i % 3],
                backgroundSize: "cover",
                backgroundPosition: "center",
                position: "relative",
              }}
            >
              {e.category && (
                <small className="mb-1 text-[10px] font-[700] uppercase tracking-[2px]" style={{ color: "rgba(255,255,255,0.7)" }}>
                  {e.category}
                </small>
              )}
              <span className="text-[clamp(13px,1.5vw,20px)] font-[650] leading-[1.15] line-clamp-2" style={{ letterSpacing: "-0.5px" }}>
                {e.title}
              </span>
              {e.date && (
                <small className="mt-1 block text-[11px] font-[600]" style={{ color: "rgba(255,255,255,0.85)" }}>
                  📅 {new Date(e.date + "T00:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
                </small>
              )}
            </div>
            {e.venue && (
              <small className="mt-1 block text-[12px] line-clamp-1" style={{ color: "var(--muted)" }}>
                {e.venue}
              </small>
            )}
          </a>
        ))}
      </div>
      </div>
      {/* Page dots */}
      {totalPages > 1 && (
        <div className="mt-3 flex items-center justify-center gap-1.5">
          {Array.from({ length: totalPages }).map((_, i) => (
            <button
              key={i}
              onClick={() => setPage(i)}
              className="h-2 rounded-full transition-all duration-300"
              style={{
                width: i === page ? 24 : 8,
                background: i === page ? accentColor : "var(--line)",
              }}
              aria-label={`Page ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
