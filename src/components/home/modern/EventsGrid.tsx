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
const METRO_TO_REGION: Record<string, string> = {
  "bay-area": "Bay Area",
  "los-angeles": "Los Angeles",
  "new-york": "New York",
  "chicago": "Chicago",
  "houston": "Houston",
  "dallas": "Dallas",
  "seattle": "Seattle",
  "atlanta": "Atlanta",
  "boston": "Boston",
  "washington-dc": "Washington DC",
  "miami": "Miami",
  "phoenix": "Phoenix",
  "denver": "Denver",
  "philadelphia": "Philadelphia",
  "san-diego": "San Diego",
  "austin": "Austin",
};

export default function EventsGrid({ metro }: { metro?: string | null }) {
  const [events, setEvents] = useState<Event[]>([]);

  useEffect(() => {
    const region = metro ? METRO_TO_REGION[metro] || metro : "";
    const params = region ? `?metro=${encodeURIComponent(region)}` : "";
    fetch(`/api/portal/events${params}`)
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
          url: e.id ? `https://indianprograms.com/e/${e.id}` : "https://indianprograms.com/",
          image_url: e.image_url,
        }));
        setEvents(mapped.length >= 3 ? mapped.slice(0, 3) : FALLBACK_EVENTS);
      })
      .catch(() => setEvents(FALLBACK_EVENTS));
  }, [metro]);

  const display = events.length ? events : FALLBACK_EVENTS;

  return (
    <>
      <div className="grid grid-cols-3 gap-4">
        {display.map((e, i) => (
          <a
            key={e.id}
            href={e.url || "https://indianprograms.com/"}
            target="_blank"
            rel="noopener noreferrer"
            className="group block"
          >
            <div
              className="flex h-[clamp(145px,18vw,230px)] flex-col justify-end overflow-hidden rounded-[18px] p-4 text-white"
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
              <span className="text-[clamp(15px,2vw,24px)] font-[650] leading-[1.12]" style={{ letterSpacing: "-0.7px" }}>
                {e.title}
              </span>
            </div>
            <strong className="mt-2 block text-[clamp(13px,1.5vw,17px)] font-[650] leading-[1.3]" style={{ letterSpacing: "-0.3px" }}>
              {e.venue || "View details"}
            </strong>
            {e.date && (
              <small className="text-[12px]" style={{ color: "var(--muted)" }}>{e.date}</small>
            )}
          </a>
        ))}
      </div>
      <p className="mt-3 text-[12px]" style={{ color: "var(--muted)" }}>
        Illustrative event artwork; production displays verified event posters, dates, venues and ticket links.
      </p>
    </>
  );
}
