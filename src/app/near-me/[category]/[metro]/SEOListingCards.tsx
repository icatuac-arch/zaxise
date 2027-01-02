"use client";

import { useState, useEffect } from "react";

const PIN_KEY = "jayoti-pinboard";
function checkPinned(id: string): boolean {
  if (typeof window === "undefined") return false;
  try { return JSON.parse(localStorage.getItem(PIN_KEY) || "[]").some((b: any) => b.id === id); } catch { return false; }
}
function togglePin(biz: any): boolean {
  const items = typeof window !== "undefined" ? JSON.parse(localStorage.getItem(PIN_KEY) || "[]") : [];
  const exists = items.find((b: any) => b.id === biz.id);
  if (exists) { const updated = items.filter((b: any) => b.id !== biz.id); localStorage.setItem(PIN_KEY, JSON.stringify(updated)); return false; }
  items.push({ ...biz, pinnedAt: new Date().toISOString() }); localStorage.setItem(PIN_KEY, JSON.stringify(items)); return true;
}

/** Clean description: remove trailing ", DC." metro label artifacts */
function cleanDescription(desc: string): string {
  return desc.replace(/, DC\./g, ".").replace(/, DC$/g, "");
}

/** Format city+state, avoiding duplicates like "Chantilly, VA, DC" */
function formatLocation(city: string, state: string | null): string {
  if (!city) return state || "";
  // City already includes state abbreviation (e.g., "Chantilly, VA")
  if (city.includes(",")) return city;
  // State is a metro code, not a real state — skip it unless city IS that place
  if (state === "DC" && !city.toLowerCase().includes("washington") && !city.toLowerCase().includes("dc")) return city;
  return state ? `${city}, ${state}` : city;
}

interface Listing {
  id: string;
  business_name: string;
  category: string;
  subcategory: string | null;
  city: string;
  state: string | null;
  phone: string | null;
  website: string | null;
  description: string | null;
  verified: boolean | null;
  last_verified_at: string | null;
  image_url: string | null;
  logo_url: string | null;
}

export default function SEOListingCards({ listings }: { listings: Listing[] }) {
  return (
    <div className="space-y-3 mb-8">
      {listings.map((p) => (
        <ListingCard key={p.id} listing={p} />
      ))}
    </div>
  );
}

function ListingCard({ listing: p }: { listing: Listing }) {
  const [pinned, setPinned] = useState(false);
  useEffect(() => { setPinned(checkPinned(p.id)); }, [p.id]);

  const handlePin = () => {
    const result = togglePin({
      id: p.id, business_name: p.business_name, category: p.category,
      city: p.city, state: p.state, phone: p.phone, website: p.website,
      description: p.description, verified: p.verified ?? false,
      image_url: p.image_url, logo_url: p.logo_url,
    });
    setPinned(result);
  };

  return (
    <div
      className="rounded-xl border p-5 transition-shadow hover:shadow-md"
      style={{ borderColor: "var(--line)", background: "var(--surface)" }}
    >
      <div className="flex items-start gap-4">
        {(p.logo_url || p.image_url) && (
          <div className="flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center">
            <img src={p.logo_url || p.image_url || ""} alt="" className="max-h-full max-w-full object-contain" loading="lazy" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold" style={{ color: "var(--ink)" }}>{p.business_name}</h2>
                {p.verified && (
                  <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full" style={{ background: "#dcfce7", color: "#15803d" }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                    Verified
                  </span>
                )}
              </div>
              <p className="text-xs mt-0.5" style={{ color: "var(--muted)" }}>
                {[p.subcategory, formatLocation(p.city, p.state)].filter(Boolean).join(" · ")}
              </p>
            </div>
            {/* Bookmark + Call */}
            <div className="shrink-0 flex items-center gap-1.5">
              <button
                onClick={handlePin}
                className="flex items-center justify-center rounded-full transition-colors"
                style={{ background: pinned ? "var(--primary)" : "var(--tint)", color: pinned ? "white" : "var(--muted)", minWidth: "40px", minHeight: "40px" }}
                title={pinned ? "Remove from Pinboard" : "Save to Pinboard"}
                aria-label={pinned ? "Remove from Pinboard" : "Save to Pinboard"}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill={pinned ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
                </svg>
              </button>
              {p.phone && (
                <a
                  href={`tel:${p.phone}`}
                  className="flex items-center gap-1.5 rounded-full px-3.5 text-[13px] font-[650] text-white transition-shadow hover:shadow-md"
                  style={{ background: "var(--primary)", minHeight: "40px" }}
                  title={`Call ${p.phone}`}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
                  </svg>
                  Call
                </a>
              )}
            </div>
          </div>
          {p.description && (
            <p className="text-sm mt-2 line-clamp-2" style={{ color: "var(--ink)" }}>{cleanDescription(p.description)}</p>
          )}
          <div className="flex items-center gap-4 mt-2">
            {p.website && (
              <a
                href={p.website.startsWith("http") ? p.website : `https://${p.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium"
                style={{ color: "var(--primary)" }}
              >
                Website &rarr;
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
