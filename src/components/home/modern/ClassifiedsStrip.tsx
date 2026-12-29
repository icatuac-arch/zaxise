"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";

interface Listing {
  id: string;
  business_name: string;
  subcategory?: string;
  city?: string;
  phone?: string;
}

export default function ClassifiedsStrip() {
  const { metro } = useMetro();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!metro) return;
    setLoaded(false);
    fetch(`/api/v1/places?limit=8&metro=${metro}`)
      .then((r) => r.json())
      .then((d) => {
        if (d.data?.length) setListings(d.data.slice(0, 8));
        else setListings([]);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, [metro]);

  if (!metro) {
    return (
      <div className="rounded-[18px] p-5 text-center" style={{ background: "var(--tint)" }}>
        <p className="text-[14px]" style={{ color: "var(--muted)" }}>
          Select a metro area to see local businesses near you.
        </p>
      </div>
    );
  }

  if (!loaded) return null;

  if (!listings.length) {
    return (
      <div className="rounded-[18px] p-5 text-center" style={{ background: "var(--tint)" }}>
        <p className="text-[14px]" style={{ color: "var(--muted)" }}>
          No local listings found yet. Check back soon.
        </p>
        <Link href="/near-me" className="mt-2 inline-block text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
          Browse directory ↗
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {listings.map((l) => (
          <article
            key={l.id}
            className="rounded-[14px] border p-4 transition-shadow hover:shadow-md"
            style={{ borderColor: "var(--line)", background: "var(--surface)" }}
          >
            <h3
              className="text-[14px] leading-snug"
              style={{ fontFamily: "system-ui, sans-serif", fontWeight: 650, letterSpacing: "-0.5px" }}
            >
              {l.business_name}
            </h3>
            {l.subcategory && (
              <span
                className="mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-[600]"
                style={{ background: "var(--tint)", color: "var(--accent)" }}
              >
                {l.subcategory}
              </span>
            )}
            <p className="mt-1.5 text-[12px]" style={{ color: "var(--muted)" }}>
              {l.city}
            </p>
            {l.phone && (
              <a
                href={`tel:${l.phone}`}
                className="mt-2 inline-block text-[12px] font-[600]"
                style={{ color: "var(--primary)" }}
              >
                {l.phone}
              </a>
            )}
          </article>
        ))}
      </div>
      <p className="mt-2 text-[11px]" style={{ color: "var(--muted)" }}>
        Source: Jayoti local directory. Listings are community-submitted and not independently verified.
      </p>
    </div>
  );
}
