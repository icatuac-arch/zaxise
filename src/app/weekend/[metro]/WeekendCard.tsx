"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";

interface Metro {
  slug: string;
  name: string;
  states: string[];
}

interface Event {
  id: string;
  title: string;
  start_date: string;
  end_date: string;
  city: string;
  state: string;
  venue_name: string | null;
  category: string | null;
  image_url: string | null;
  ticket_url: string | null;
  price: string | null;
}

interface Deal {
  id: string;
  product_name: string;
  price_current: number;
  price_list: number;
  discount_pct: number;
  retailer: string;
  product_url: string;
  is_historical_low: boolean;
}

interface WeekendCardProps {
  metro: Metro;
  events: Event[];
  deals: Deal[];
  fact: string | null;
  weekendDate?: string;
}

export default function WeekendCard({ metro, events, deals, fact, weekendDate }: WeekendCardProps) {
  // Persist metro selection so home pill and near-me links work
  const { setMetro } = useMetro();
  useEffect(() => { setMetro(metro.slug); }, [metro.slug, setMetro]);

  const shareText = buildShareText(metro, events, deals, fact, weekendDate);

  const handleWhatsAppShare = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
      {/* Back link */}
      <Link href="/" className="inline-block text-[13px] font-[600] mb-4" style={{ color: "var(--primary)" }}>
        &larr; Home
      </Link>

      {/* Card */}
      <div className="rounded-2xl border overflow-hidden" style={{ borderColor: "var(--line)", background: "var(--surface)" }}>
        {/* Header */}
        <div className="px-6 py-5" style={{ background: "var(--primary)" }}>
          <p className="text-white text-[11px] font-[600] uppercase tracking-wider opacity-80">This Weekend</p>
          <h1 className="text-white text-[24px] sm:text-[28px] font-[700] mt-1" style={{ letterSpacing: "-0.5px" }}>
            {metro.name}
          </h1>
          {weekendDate && (
            <p className="text-white text-[14px] mt-1 opacity-80">{weekendDate}</p>
          )}
        </div>

        <div className="p-6 space-y-6">
          {/* Events section */}
          {events.length > 0 && (
            <section>
              <h2 className="text-[15px] font-[650] mb-3" style={{ color: "var(--ink)" }}>
                Happening This Weekend
              </h2>
              <div className="space-y-2">
                {events.map((e) => {
                  const card = (
                    <div key={e.id} className="rounded-xl border overflow-hidden transition-shadow hover:shadow-sm" style={{ borderColor: "var(--line)" }}>
                      {e.image_url && (
                        <img src={e.image_url} alt={e.title} className="w-full h-32 object-cover" loading="lazy" />
                      )}
                      <div className="p-3">
                        <p className="text-[14px] font-[600]" style={{ color: "var(--ink)" }}>{e.title}</p>
                        <p className="text-[12px] mt-0.5" style={{ color: "var(--muted)" }}>
                          {e.venue_name ? `${e.venue_name} · ` : ""}{e.city}, {e.state}
                          {e.start_date && ` · ${new Date(e.start_date + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}`}
                        </p>
                        {e.price && <p className="text-[11px] mt-0.5 font-[600]" style={{ color: "var(--primary)" }}>{e.price}</p>}
                      </div>
                    </div>
                  );
                  return e.ticket_url ? (
                    <a key={e.id} href={e.ticket_url} target="_blank" rel="noopener noreferrer" className="block">
                      {card}
                    </a>
                  ) : card;
                })}
              </div>
            </section>
          )}

          {events.length === 0 && (
            <div className="text-center py-4">
              <p className="text-[14px]" style={{ color: "var(--muted)" }}>
                No events this weekend in {metro.name}. Check back later!
              </p>
            </div>
          )}

          {/* Deals section */}
          {deals.length > 0 && (
            <section>
              <h2 className="text-[15px] font-[650] mb-3" style={{ color: "var(--ink)" }}>
                Top Deals
              </h2>
              <div className="space-y-2">
                {deals.slice(0, 3).map((d) => (
                  <a
                    key={d.id}
                    href={d.product_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border p-3 transition-shadow hover:shadow-sm"
                    style={{ borderColor: "var(--line)" }}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] font-[600] line-clamp-2" style={{ color: "var(--ink)" }}>{d.product_name}</p>
                      <p className="text-[11px] mt-0.5" style={{ color: "var(--muted)" }}>{d.retailer}</p>
                    </div>
                    <div className="shrink-0 text-right ml-3">
                      <p className="text-[15px] font-[700]" style={{ color: "var(--primary)" }}>${d.price_current}</p>
                      {d.discount_pct > 0 && (
                        <p className="text-[11px] font-[600]" style={{ color: "#059669" }}>-{Math.round(d.discount_pct)}%</p>
                      )}
                    </div>
                  </a>
                ))}
                <Link href="/deals" className="block text-center text-[12px] font-[600] mt-2" style={{ color: "var(--primary)" }}>
                  See all deals &rarr;
                </Link>
              </div>
            </section>
          )}

          {/* Fun fact */}
          {fact && (
            <section className="rounded-xl p-4" style={{ background: "var(--tint)" }}>
              <p className="text-[11px] font-[600] uppercase tracking-wider mb-1" style={{ color: "var(--primary)" }}>Did You Know?</p>
              <p className="text-[13px]" style={{ color: "var(--ink)" }}>{fact}</p>
            </section>
          )}
        </div>

        {/* WhatsApp share button */}
        <div className="px-6 pb-6">
          <button
            onClick={handleWhatsAppShare}
            className="w-full flex items-center justify-center gap-2 rounded-full py-3 text-[14px] font-[650] text-white transition-shadow hover:shadow-md"
            style={{ background: "#25D366", minHeight: "48px" }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            Share on WhatsApp
          </button>
        </div>
      </div>

      {/* Footer note */}
      <p className="text-center text-[11px] mt-4" style={{ color: "var(--muted)" }}>
        Powered by <Link href="/" className="underline" style={{ color: "var(--primary)" }}>Jayoti</Link> · Updated automatically
      </p>
    </div>
  );
}

function buildShareText(metro: Metro, events: Event[], deals: Deal[], fact: string | null, weekendDate?: string): string {
  let text = `This Weekend in ${metro.name}`;
  if (weekendDate) text += ` (${weekendDate})`;
  text += "\n\n";

  if (events.length > 0) {
    text += "Happening:\n";
    events.slice(0, 5).forEach((e) => {
      text += `- ${e.title}`;
      if (e.venue_name) text += ` @ ${e.venue_name}`;
      text += `\n`;
    });
    text += "\n";
  }

  if (deals.length > 0) {
    text += "Top Deals:\n";
    deals.slice(0, 3).forEach((d) => {
      text += `- ${d.product_name} $${d.price_current}`;
      if (d.discount_pct > 0) text += ` (-${Math.round(d.discount_pct)}%)`;
      text += `\n`;
    });
    text += "\n";
  }

  if (fact) {
    text += `Did you know? ${fact}\n\n`;
  }

  text += `More at jayoti.com/weekend/${metro.slug}`;
  return text;
}
