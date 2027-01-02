import { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { METROS, getMetroBySlug } from "@/data/classifieds";
import WeekendCard from "./WeekendCard";

export function generateStaticParams() {
  return METROS.map((m) => ({ metro: m.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ metro: string }> }): Promise<Metadata> {
  const { metro: slug } = await params;
  const metro = getMetroBySlug(slug);
  if (!metro) return { title: "Not Found" };
  const title = `This Weekend in ${metro.name} — Jayoti`;
  const description = `Events, deals, and highlights happening this weekend in ${metro.name}. Share with friends on WhatsApp.`;
  return {
    title,
    description,
    alternates: { canonical: `/weekend/${slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      siteName: "Jayoti",
      url: `/weekend/${slug}`,
      images: [{ url: "/og-image.png", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/og-image.png"],
    },
  };
}

async function WeekendData({ metroSlug }: { metroSlug: string }) {
  await connection();
  const metro = getMetroBySlug(metroSlug);
  if (!metro) notFound();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return <WeekendCard metro={metro} events={[]} deals={[]} fact={null} />;

  const sb = createClient(url, key);

  // Get this weekend's date range (PT timezone)
  const now = new Date();
  const pt = new Date(now.toLocaleString("en-US", { timeZone: "America/Los_Angeles" }));
  const day = pt.getDay(); // 0=Sun, 6=Sat
  const daysToSat = day === 0 ? 6 : 6 - day;
  const sat = new Date(pt);
  sat.setDate(pt.getDate() + daysToSat);
  sat.setHours(0, 0, 0, 0);
  const sun = new Date(sat);
  sun.setDate(sat.getDate() + 1);
  sun.setHours(23, 59, 59, 999);

  const satStr = sat.toISOString().split("T")[0];
  const sunStr = sun.toISOString().split("T")[0];

  // Map metro slug to metro_region values used in events table
  const METRO_REGION_MAP: Record<string, string[]> = {
    "bay-area": ["Bay Area"],
    "los-angeles": ["LA", "la"],
    "new-york": ["New York"],
    "chicago": ["Chicago"],
    "dallas": ["Dallas"],
    "houston": ["Houston"],
    "austin": ["Austin"],
    "seattle": ["Seattle"],
    "dc": ["DC"],
    "atlanta": ["Atlanta"],
    "boston": ["Boston"],
    "denver": ["Denver"],
    "detroit": ["Detroit"],
    "miami": ["Miami", "South Florida"],
    "orlando": ["Orlando"],
    "tampa": ["Tampa"],
    "philadelphia": ["Philadelphia"],
    "phoenix": ["Phoenix"],
    "san-diego": ["San Diego"],
    "minneapolis": ["Minneapolis"],
    "raleigh": ["Research Triangle"],
    "charlotte": ["Charlotte"],
    "columbus": ["Columbus"],
    "nashville": ["Nashville"],
    "new-jersey": ["NJ"],
  };
  const regionValues = METRO_REGION_MAP[metroSlug] || [metro.name];

  // Fetch events this weekend in this metro
  const { data: events } = await sb
    .from("events")
    .select("id, title, date, city, state, venue, category, image_url, ticket_url, price")
    .in("metro_region", regionValues)
    .eq("status", "published")
    .lte("date", sunStr)
    .gte("date", satStr)
    .order("date")
    .limit(8);

  // Fetch top deals
  const { data: feedData } = await sb
    .from("tech_deals_feeds")
    .select("feed_date")
    .order("feed_date", { ascending: false })
    .limit(1)
    .single();

  let deals: any[] = [];
  if (feedData?.feed_date) {
    const { data: dealData } = await sb
      .from("tech_deals")
      .select("id, product_name, price_current, price_list, discount_pct, retailer, product_url, is_historical_low")
      .eq("feed_date", feedData.feed_date)
      .order("discount_pct", { ascending: false })
      .limit(5);
    // Filter out $0 and -100% carrier deals
    deals = (dealData || []).filter((d: any) => d.price_current > 0 && d.discount_pct < 100);
  }

  // Fetch a random fact — use date-based offset for variety
  const dayOfYear = Math.floor((pt.getTime() - new Date(pt.getFullYear(), 0, 0).getTime()) / 86400000);
  const { count: factCount } = await sb.from("facts").select("id", { count: "exact", head: true });
  const factOffset = (factCount && factCount > 0) ? dayOfYear % factCount : 0;
  const { data: factData } = await sb
    .from("facts")
    .select("text, category")
    .range(factOffset, factOffset)
    .limit(1);

  return (
    <WeekendCard
      metro={metro}
      events={(events || []).map(e => ({ ...e, start_date: e.date, end_date: e.date, venue_name: e.venue, image_url: e.image_url || null, ticket_url: e.ticket_url || null, price: e.price || null }))}
      deals={deals}
      fact={factData?.[0]?.text || null}
      weekendDate={`${sat.toLocaleDateString("en-US", { month: "short", day: "numeric" })}–${sun.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`}
    />
  );
}

export default async function WeekendMetroPage({ params }: { params: Promise<{ metro: string }> }) {
  const { metro } = await params;
  if (!getMetroBySlug(metro)) notFound();

  return (
    <Suspense fallback={
      <div className="mx-auto max-w-2xl px-4 py-10">
        <div className="animate-pulse h-96 rounded-2xl" style={{ background: "var(--line)" }} />
      </div>
    }>
      <WeekendData metroSlug={metro} />
    </Suspense>
  );
}
