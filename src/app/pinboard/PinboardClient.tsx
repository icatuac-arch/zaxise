"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Bookmark, X, Phone, Globe, MapPin, ShieldCheck, ArrowLeft } from "lucide-react";

interface PinnedBusiness {
  id: string;
  business_name: string;
  category: string;
  city: string;
  state: string | null;
  phone: string | null;
  website: string | null;
  description: string | null;
  languages_spoken: string[] | null;
  price_range: string | null;
  verified: boolean;
  image_url: string | null;
  logo_url: string | null;
  pinnedAt: string;
}

const STORAGE_KEY = "jayoti-pinboard";

function getPinned(): PinnedBusiness[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

function savePinned(items: PinnedBusiness[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function togglePin(business: Omit<PinnedBusiness, "pinnedAt">) {
  const current = getPinned();
  const exists = current.find((b) => b.id === business.id);
  if (exists) {
    savePinned(current.filter((b) => b.id !== business.id));
    return false;
  }
  savePinned([...current, { ...business, pinnedAt: new Date().toISOString() }]);
  return true;
}

export function isPinned(id: string): boolean {
  return getPinned().some((b) => b.id === id);
}

export function getPinnedCount(): number {
  return getPinned().length;
}

export default function PinboardClient() {
  const [pinned, setPinned] = useState<PinnedBusiness[]>([]);
  const [comparing, setComparing] = useState<string[]>([]);

  useEffect(() => {
    setPinned(getPinned());
  }, []);

  const remove = (id: string) => {
    const updated = pinned.filter((b) => b.id !== id);
    savePinned(updated);
    setPinned(updated);
    setComparing((c) => c.filter((cid) => cid !== id));
  };

  const toggleCompare = (id: string) => {
    setComparing((c) => {
      if (c.includes(id)) return c.filter((cid) => cid !== id);
      if (c.length >= 3) return c; // max 3
      return [...c, id];
    });
  };

  const compareItems = pinned.filter((b) => comparing.includes(b.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/near-me" className="inline-flex items-center gap-1 text-sm font-medium mb-6" style={{ color: "var(--primary)" }}>
        <ArrowLeft className="h-4 w-4" /> Back to Near Me
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <Bookmark className="h-7 w-7" style={{ color: "var(--primary)" }} />
        <h1 className="text-3xl font-extrabold" style={{ color: "var(--ink)" }}>Pinboard</h1>
        <span className="text-sm font-medium px-2.5 py-0.5 rounded-full" style={{ background: "var(--tint)", color: "var(--primary)" }}>
          {pinned.length} saved
        </span>
      </div>

      {pinned.length === 0 ? (
        <div className="rounded-2xl border py-16 text-center" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
          <Bookmark className="h-12 w-12 mx-auto mb-4" style={{ color: "var(--muted)" }} />
          <p className="text-lg font-semibold mb-2" style={{ color: "var(--ink)" }}>No saved businesses yet</p>
          <p className="text-sm mb-4" style={{ color: "var(--muted)" }}>Browse businesses and tap the bookmark icon to save them here.</p>
          <Link href="/near-me" className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold" style={{ background: "var(--primary)", color: "white" }}>
            Browse businesses
          </Link>
        </div>
      ) : (
        <>
          {/* Compare bar */}
          {comparing.length > 0 && (
            <div className="sticky top-0 z-30 rounded-xl border p-4 mb-6 flex items-center justify-between flex-wrap gap-3" style={{ background: "var(--surface)", borderColor: "var(--primary)" }}>
              <p className="text-sm font-semibold" style={{ color: "var(--ink)" }}>
                Comparing {comparing.length}/3
              </p>
              <button
                onClick={() => {
                  const el = document.getElementById("compare-section");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
                className="rounded-full px-4 py-2 text-xs font-bold"
                style={{ background: "var(--primary)", color: "white" }}
              >
                View comparison
              </button>
            </div>
          )}

          {/* Saved list */}
          <div className="space-y-3 mb-10">
            {pinned.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border p-4 flex items-start gap-4"
                style={{
                  borderColor: comparing.includes(b.id) ? "var(--primary)" : "var(--line)",
                  background: "var(--surface)",
                }}
              >
                {(b.logo_url || b.image_url) && (
                  <div className="flex-shrink-0 w-14 h-14 rounded-lg overflow-hidden bg-gray-50 flex items-center justify-center">
                    <img src={b.logo_url || b.image_url || ""} alt="" className="max-h-full max-w-full object-contain" />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-sm" style={{ color: "var(--ink)" }}>{b.business_name}</h3>
                    {b.verified && <ShieldCheck className="h-3.5 w-3.5" style={{ color: "#15803d" }} />}
                  </div>
                  <p className="text-xs" style={{ color: "var(--muted)" }}>
                    {[b.category, b.city, b.state].filter(Boolean).join(" · ")}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    <button
                      onClick={() => toggleCompare(b.id)}
                      className="text-xs font-semibold px-3 py-1 rounded-full"
                      style={{
                        background: comparing.includes(b.id) ? "var(--primary)" : "var(--tint)",
                        color: comparing.includes(b.id) ? "white" : "var(--primary)",
                      }}
                    >
                      {comparing.includes(b.id) ? "Comparing" : "Compare"}
                    </button>
                    <button onClick={() => remove(b.id)} className="text-xs" style={{ color: "var(--muted)" }}>
                      Remove
                    </button>
                  </div>
                </div>
                <button onClick={() => remove(b.id)} className="flex-shrink-0 p-1" aria-label="Remove">
                  <X className="h-4 w-4" style={{ color: "var(--muted)" }} />
                </button>
              </div>
            ))}
          </div>

          {/* Comparison table */}
          {compareItems.length >= 2 && (
            <div id="compare-section" className="mt-8">
              <h2 className="text-xl font-bold mb-4" style={{ color: "var(--ink)" }}>Side-by-side comparison</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse" style={{ minWidth: "600px" }}>
                  <thead>
                    <tr>
                      <th className="text-left p-3 font-semibold" style={{ color: "var(--muted)", width: "120px" }}></th>
                      {compareItems.map((b) => (
                        <th key={b.id} className="text-left p-3 font-bold" style={{ color: "var(--ink)" }}>
                          {b.business_name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: "Category", get: (b: PinnedBusiness) => b.category },
                      { label: "Location", get: (b: PinnedBusiness) => [b.city, b.state].filter(Boolean).join(", ") },
                      { label: "Phone", get: (b: PinnedBusiness) => b.phone || "—" },
                      { label: "Website", get: (b: PinnedBusiness) => b.website ? "Yes" : "—" },
                      { label: "Languages", get: (b: PinnedBusiness) => b.languages_spoken?.join(", ") || "—" },
                      { label: "Price Range", get: (b: PinnedBusiness) => b.price_range || "—" },
                      { label: "Verified", get: (b: PinnedBusiness) => b.verified ? "Yes" : "No" },
                    ].map((row) => (
                      <tr key={row.label} style={{ borderTop: "1px solid var(--line)" }}>
                        <td className="p-3 font-semibold" style={{ color: "var(--muted)" }}>{row.label}</td>
                        {compareItems.map((b) => (
                          <td key={b.id} className="p-3" style={{ color: "var(--ink)" }}>{row.get(b)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
