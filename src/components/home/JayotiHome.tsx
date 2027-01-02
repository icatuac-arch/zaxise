"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useMetro } from "@/lib/MetroContext";
import SiteHeader from "./SiteHeader";
import SiteFooter from "./SiteFooter";
import WorldClocks from "./modern/WorldClocks";
import QuickShortcuts from "./modern/QuickShortcuts";
import FactsPanel from "./modern/FactsPanel";
import EventsGrid from "./modern/EventsGrid";
import RentOrBuyMini from "./modern/RentOrBuyMini";
import DealsPanel from "./modern/DealsPanel";
import InternshipsStrip from "./modern/InternshipsStrip";
import LifeBand from "./modern/LifeBand";
import { AdLeaderboard, AdMobile } from "@/components/AdBanner";
import ToolsSplit from "./modern/ToolsSplit";
import CommunityBand from "./modern/CommunityBand";
import TravelInspiration from "./modern/TravelInspiration";
import ToolDirectory from "./modern/ToolDirectory";
import FestivalHero from "./modern/FestivalHero";
import PopularServices from "./modern/PopularServices";
import ClassifiedsStrip from "./modern/ClassifiedsStrip";

interface HomeData {
  internships: { data: any[] };
  deals: { data: any[] };
  classifieds: { data: any[] };
  travel: { data: any[] };
}

export default function JayotiHome() {
  const [searchQuery, setSearchQuery] = useState("");
  const { metro, metroLabel } = useMetro();
  const [homeData, setHomeData] = useState<HomeData | null>(null);

  // Fetch metro-aware homepage data
  useEffect(() => {
    const params = metro ? `?metro=${metro}` : "";
    fetch(`/api/v1/home${params}`)
      .then((r) => r.json())
      .then((d) => setHomeData(d.data ?? null))
      .catch(() => {});
  }, [metro]);

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: "var(--surface)", color: "var(--ink)" }}>
      <SiteHeader searchQuery={searchQuery} onSearch={setSearchQuery} />
      <Suspense fallback={null}>
        <FestivalHero />
      </Suspense>

      <div className="mx-auto max-w-[1512px] px-5 pb-16 pt-6 sm:px-10">
        {/* Intro */}
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1
              className="text-[clamp(29px,3.4vw,34px)] font-[650] leading-[1.08]"
              style={{ letterSpacing: "-1.7px", color: "var(--ink)" }}
            >
              Your world, a little closer.
            </h1>
            <p className="mt-1 text-[14px]" style={{ color: "var(--muted)" }}>
              Discover what&apos;s happening, plan what&apos;s next, and make everyday life easier.
            </p>
          </div>
          <Link
            href="/search"
            className="flex shrink-0 items-center gap-3 rounded-full px-[18px] py-[11px] text-[14px]"
            style={{ background: "var(--tint)", color: "var(--muted)" }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            Search Jayoti
            <span style={{ color: "var(--primary)" }}>↗</span>
          </Link>
        </div>

        {/* World Clocks */}
        <WorldClocks />

        {/* Quick Shortcuts */}
        <QuickShortcuts />

        {/* Feature Grid: Facts + Events */}
        <div className="grid gap-[26px] lg:grid-cols-[1.05fr_1.6fr]">
          <FactsPanel />
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[26px] font-[650]" style={{ letterSpacing: "-1px" }}>
                {metro ? `Happening in ${metroLabel}` : "Happening near you"}
              </h2>
              <a
                href="https://indianprograms.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[13px] font-[600]"
                style={{ color: "var(--primary)" }}
              >
                All events ↗
              </a>
            </div>
            <EventsGrid metro={metro} />
          </div>
        </div>

        {/* Ad: Leaderboard after events */}
        <div className="mt-6 hidden md:block">
          <AdLeaderboard metro={metroLabel === 'All' ? undefined : metroLabel} page="homepage" />
        </div>

        {/* Rent or Buy + Deals */}
        <SectionHead title="Make smarter everyday decisions" />
        <div className="grid gap-6 lg:grid-cols-2">
          <RentOrBuyMini />
          <DealsPanel deals={homeData?.deals?.data} />
        </div>

        {/* Internships */}
        <SectionHead title="Internship opportunities" linkText="All internships ↗" linkHref="/internships" />
        <InternshipsStrip internships={homeData?.internships?.data} />

        {/* Popular Services */}
        <div className="mt-10">
          <PopularServices />
        </div>

        {/* Local Businesses */}
        <SectionHead title="Local businesses near you" linkText="Browse directory ↗" linkHref="/near-me" />
        <ClassifiedsStrip />

        {/* Everyday Life in America */}
        <SectionHead title="Everyday life in America" linkText="Explore essential guides →" linkHref="/life" />
        <LifeBand />

        {/* Tools */}
        <SectionHead title="Get things done" />
        <ToolsSplit />

        {/* Community & India */}
        <SectionHead title="Community & India connections" />
        <CommunityBand />

        {/* Travel */}
        <SectionHead title="Travel inspiration" linkText="Explore travel →" linkHref="/travel" />
        <TravelInspiration />

        {/* Ad: Leaderboard before footer */}
        <div className="mt-8 hidden md:block">
          <AdLeaderboard metro={metroLabel === 'All' ? undefined : metroLabel} page="homepage" />
        </div>

        {/* Full tool + calculator directory */}
        <ToolDirectory />

        {/* Footer spacing */}
        <div className="mt-10" />
      </div>

      {/* Ad: Mobile sticky at bottom */}
      <AdMobile metro={metroLabel === 'All' ? undefined : metroLabel} page="homepage" />

      <SiteFooter />
    </div>
  );
}

function SectionHead({ title, linkText, linkHref }: { title: string; linkText?: string; linkHref?: string }) {
  return (
    <div className="mt-10 mb-4 flex items-center justify-between">
      <h2 className="text-[26px] font-[650]" style={{ letterSpacing: "-1px" }}>{title}</h2>
      {linkText && linkHref && (
        <Link href={linkHref} className="text-[13px] font-[600]" style={{ color: "var(--primary)" }}>
          {linkText}
        </Link>
      )}
    </div>
  );
}
