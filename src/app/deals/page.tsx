import { Metadata } from "next";
import { Suspense } from "react";
import { createClient } from "@supabase/supabase-js";
import DealsBoard from "@/components/deals/DealsBoard";
import { type TechDeal, type GiftBundle, normalizeAllCategories } from "@/lib/deals";

export const metadata: Metadata = {
  title: "Tech Deals — Verified Daily Deals on Electronics",
  description:
    "Verified tech deals updated daily. Phones, TVs, laptops, audio, gaming, and more — every price checked on the retailer's own page.",
  alternates: { canonical: "/deals" },
};

async function getLatestDeals(): Promise<{
  deals: TechDeal[];
  feedDate: string;
  lastVerified: string | null;
  previousDeals: TechDeal[];
  previousFeedDate: string | null;
  giftBundles: GiftBundle[];
}> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return { deals: [], feedDate: "", lastVerified: null, previousDeals: [], previousFeedDate: null, giftBundles: [] };
  }

  const supabase = createClient(supabaseUrl, supabaseKey);

  // Fetch the two most recent feed dates for the "gone" strip
  const { data: feedDates } = await supabase
    .from("tech_deals_feeds")
    .select("feed_date")
    .order("feed_date", { ascending: false })
    .limit(2);

  if (!feedDates || feedDates.length === 0) {
    return { deals: [], feedDate: "", lastVerified: null, previousDeals: [], previousFeedDate: null, giftBundles: [] };
  }

  const feedDate = feedDates[0].feed_date;

  // Try to fetch gift_bundles separately (column may not exist yet)
  let giftBundles: GiftBundle[] = [];
  try {
    const { data: feedMeta } = await supabase
      .from("tech_deals_feeds")
      .select("gift_bundles")
      .eq("feed_date", feedDate)
      .maybeSingle();
    if (feedMeta && Array.isArray(feedMeta.gift_bundles)) {
      giftBundles = feedMeta.gift_bundles;
    }
  } catch {
    // Column doesn't exist yet — no bundles
  }
  const previousFeedDate = feedDates.length > 1 ? feedDates[1].feed_date : null;

  const { data: deals } = await supabase
    .from("tech_deals")
    .select("*")
    .eq("feed_date", feedDate)
    .order("first_posted_at", { ascending: false })
    .order("discount_pct", { ascending: false });

  // Fetch previous day's deals (only need id + category for diff)
  let previousDeals: TechDeal[] = [];
  if (previousFeedDate) {
    const { data: prevData } = await supabase
      .from("tech_deals")
      .select("id,product_name,category,feed_date,brand,model,retailer,product_url,image_url,price_current,price_list,price_previous,discount_pct,price_90d_low,is_historical_low,shipping_cost,shipping_note,price_total,in_stock,stock_note,first_posted_at,last_verified_at,deal_note,tier,at_or_below_trigger,source_page,delivery_cutoff_standard,delivery_cutoff_expedited,delivery_cutoff_note")
      .eq("feed_date", previousFeedDate);
    if (prevData) {
      previousDeals = prevData as TechDeal[];
    }
  }

  if (!deals || deals.length === 0) {
    return { deals: [], feedDate, lastVerified: null, previousDeals: [], previousFeedDate: null, giftBundles: [] };
  }

  const lastVerified = deals.reduce<string | null>((latest, deal) => {
    if (!deal.last_verified_at) return latest;
    if (!latest) return deal.last_verified_at;
    return deal.last_verified_at > latest ? deal.last_verified_at : latest;
  }, null);

  // Normalize category strings before passing to the board
  const normalizedDeals = normalizeAllCategories(deals as TechDeal[]);
  const normalizedPrevious = normalizeAllCategories(previousDeals);

  // --- Data quality filters (BUG010/011/012) ---
  // 1. Filter out $0 price and -100% discount deals
  let cleanDeals = normalizedDeals.filter(
    (d) => d.price_current > 0 && d.discount_pct > -100
  );

  // 2. Deduplicate by product_url (keep first occurrence — already sorted by recency)
  const seenUrls = new Set<string>();
  cleanDeals = cleanDeals.filter((d) => {
    if (!d.product_url) return true;
    const url = d.product_url.split('?')[0]; // strip query params for dedup
    if (seenUrls.has(url)) return false;
    seenUrls.add(url);
    return true;
  });

  return {
    deals: cleanDeals,
    feedDate,
    lastVerified,
    previousDeals: normalizedPrevious,
    previousFeedDate,
    giftBundles,
  };
}

async function DealsContent({ initialSearch = "" }: { initialSearch?: string }) {
  const { deals: allDeals, feedDate, lastVerified, previousDeals, previousFeedDate, giftBundles } = await getLatestDeals();

  // When search is active, pre-filter deals server-side to reduce SSR payload
  const deals = initialSearch.trim()
    ? allDeals.filter((d) => {
        const q = initialSearch.toLowerCase();
        return d.product_name.toLowerCase().includes(q) ||
          d.brand?.toLowerCase().includes(q) ||
          d.category?.toLowerCase().includes(q);
      })
    : allDeals;

  if (deals.length === 0 && !initialSearch.trim()) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div
          className="rounded-[14px] py-20 text-center"
          style={{ background: "var(--surface)", border: "1px solid var(--line)" }}
        >
          <p className="text-4xl mb-4">🏷️</p>
          <h1
            className="text-2xl font-[650]"
            style={{ color: "var(--ink)", fontFamily: "system-ui, sans-serif" }}
          >
            Tech Deals Coming Soon
          </h1>
          <p className="mt-2" style={{ color: "var(--muted)" }}>
            Verified daily tech deals will appear here once the first feed is
            pushed. Check back soon!
          </p>
        </div>
      </div>
    );
  }

  if (deals.length === 0 && initialSearch.trim()) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div
          className="rounded-[14px] py-16 text-center"
          style={{ background: "var(--surface)", border: "1px solid var(--line)" }}
        >
          <p className="text-4xl mb-4">🔍</p>
          <h1
            className="text-2xl font-[650]"
            style={{ color: "var(--ink)", fontFamily: "system-ui, sans-serif" }}
          >
            No deals match &ldquo;{initialSearch}&rdquo;
          </h1>
          <p className="mt-2" style={{ color: "var(--muted)" }}>
            Try a different search term, or{" "}
            <a href="/deals" className="underline font-semibold" style={{ color: "var(--primary)" }}>browse all deals</a>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-8 sm:px-6 sm:pt-8 sm:pb-12 lg:px-8">
      <DealsBoard
        deals={deals}
        feedDate={feedDate}
        lastVerified={lastVerified}
        previousDeals={initialSearch.trim() ? [] : previousDeals}
        previousFeedDate={initialSearch.trim() ? null : previousFeedDate}
        giftBundles={initialSearch.trim() ? [] : giftBundles}
        initialSearch={initialSearch}
        totalCount={allDeals.length}
      />
    </div>
  );
}

function DealsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
      <div
        className="animate-pulse rounded-[14px] py-20 text-center"
        style={{ background: "var(--surface)", border: "1px solid var(--line)" }}
      >
        <p style={{ color: "var(--muted)" }}>Loading deals...</p>
      </div>
    </div>
  );
}

export default async function DealsPage({ searchParams }: { searchParams: Promise<{ q?: string; search?: string }> }) {
  const params = await searchParams;
  const initialSearch = params?.q || params?.search || "";
  return (
    <div className="deals-section min-h-screen" style={{ background: "var(--paper)" }}>
      <Suspense fallback={<DealsLoading />}>
        <DealsContent initialSearch={initialSearch} />
      </Suspense>
    </div>
  );
}
