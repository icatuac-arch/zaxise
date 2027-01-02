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
  return {
    title: `This Weekend in ${metro.name} — Jayoti`,
    description: `Events, deals, and highlights happening this weekend in ${metro.name}. Share with friends on WhatsApp.`,
    alternates: { canonical: `/weekend/${slug}` },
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

  // Fetch events this weekend in this metro
  const { data: events } = await sb
    .from("events")
    .select("id, title, start_date, end_date, city, state, venue_name, category")
    .eq("metro", metroSlug)
    .eq("status", "published")
    .lte("start_date", sunStr + "T23:59:59")
    .gte("end_date", satStr + "T00:00:00")
    .order("start_date")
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
      .select("id, product_name, price_current, price_original, discount_pct, retailer, product_url, is_historical_low")
      .eq("feed_date", feedData.feed_date)
      .order("discount_pct", { ascending: false })
      .limit(5);
    deals = dealData || [];
  }

  // Fetch a random fact
  const { data: factData } = await sb
    .from("daily_facts")
    .select("fact, category")
    .limit(1)
    .order("id", { ascending: false });

  return (
    <WeekendCard
      metro={metro}
      events={events || []}
      deals={deals}
      fact={factData?.[0]?.fact || null}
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
