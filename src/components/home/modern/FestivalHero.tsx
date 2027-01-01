"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { getActiveFestival, getFestivalById, pickVariant, type FestivalConfig } from "@/data/festival-calendar";

export default function FestivalHero() {
  const searchParams = useSearchParams();
  const [festival, setFestival] = useState<FestivalConfig | null>(null);
  const [variant, setVariant] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    // ?festival= QA override
    const overrideId = searchParams.get("festival");
    // ?date= QA override
    const overrideDate = searchParams.get("date");

    let active: FestivalConfig | null = null;
    if (overrideId) {
      active = getFestivalById(overrideId);
    } else if (overrideDate) {
      const d = new Date(overrideDate + "T12:00:00");
      if (!isNaN(d.getTime())) active = getActiveFestival(d);
    } else {
      active = getActiveFestival();
    }

    if (active) {
      setFestival(active);
      setVariant(pickVariant(active.id, active.heroes.length));
    }

    // Check dismiss state
    if (typeof window !== "undefined") {
      const dismissKey = `jayoti-festival-dismissed-${active?.id}`;
      if (sessionStorage.getItem(dismissKey)) setDismissed(true);
    }
  }, [searchParams]);

  // Wait for Indic fonts to actually load before showing native greeting
  useEffect(() => {
    if (typeof document === "undefined" || !document.fonts) {
      setFontsReady(true);
      return;
    }
    // Check specific font families — document.fonts.ready can resolve before CSS loads
    const checkFonts = async () => {
      await document.fonts.ready;
      // Double-check with a small delay to ensure CSS has been parsed
      const families = ['Noto Sans Devanagari', 'Noto Sans Bengali', 'Noto Sans Kannada', 'Noto Sans Telugu', 'Noto Sans Malayalam', 'Noto Sans Gurmukhi', 'Noto Sans Tamil'];
      const loaded = families.some(f => document.fonts.check(`16px "${f}"`));
      if (loaded) { setFontsReady(true); return; }
      // If not loaded yet, wait a bit and retry
      await new Promise(r => setTimeout(r, 500));
      await document.fonts.ready;
      setFontsReady(true);
    };
    checkFonts();
  }, []);

  if (!festival || dismissed) return null;

  const fontUrl = "https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;500&family=Noto+Sans+Tamil:wght@400;500&family=Noto+Sans+Bengali:wght@400;500&family=Noto+Sans+Malayalam:wght@400;500&family=Noto+Sans+Gurmukhi:wght@400;500&family=Noto+Sans+Kannada:wght@400;500&family=Noto+Sans+Telugu:wght@400;500&display=swap";

  const heroUrl = festival.heroes[variant] || festival.heroes[0];

  const handleDismiss = () => {
    setDismissed(true);
    if (typeof window !== "undefined") {
      sessionStorage.setItem(`jayoti-festival-dismissed-${festival.id}`, "1");
    }
  };

  return (
    <section
      className="relative overflow-hidden"
      style={{ minHeight: "clamp(280px, 40vw, 420px)", background: "var(--dark)", zIndex: 10, isolation: "isolate" }}
    >
      {/* Background image */}
      {/* Preload Indic fonts before text renders to prevent tofu flash */}
      {festival.nativeGreeting && (
        <>
          <link rel="preload" href={fontUrl} as="style" />
          <link rel="stylesheet" href={fontUrl} />
        </>
      )}

      <div className="absolute inset-0">
        <img
          src={heroUrl}
          alt={festival.name}
          className="h-full w-full object-cover"
          style={{ opacity: imgLoaded ? 1 : 0, transition: "opacity 0.5s" }}
          onLoad={() => setImgLoaded(true)}
        />
        {/* Gradient overlay for text readability */}
        <div className="absolute inset-0" style={{ background: festival.gradient }} />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-7xl px-6 py-12 sm:py-16 flex flex-col justify-center" style={{ minHeight: "clamp(280px, 40vw, 420px)" }}>
        {/* Dismiss button */}
        <button
          onClick={handleDismiss}
          className="absolute top-4 right-4 rounded-full p-2 transition-opacity hover:opacity-70"
          style={{ background: "rgba(0,0,0,0.3)", color: "rgba(255,255,255,0.8)" }}
          aria-label="Dismiss"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>

        {/* Eyebrow */}
        <div className="mb-3">
          <span
            className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[12px] font-[700] uppercase tracking-[1.5px]"
            style={{ background: "rgba(255,255,255,0.15)", color: festival.textColor, backdropFilter: "blur(4px)" }}
          >
            {festival.tone === "respectful" ? "Observing" : "Celebrating"}
          </span>
        </div>

        {/* Headline */}
        <h2
          className="text-[clamp(32px,6vw,56px)] font-[700] leading-[1.05]"
          style={{ color: festival.textColor, letterSpacing: "-1.5px", maxWidth: "600px" }}
        >
          {festival.name}
        </h2>

        {/* Greeting */}
        <p
          className="mt-3 text-[clamp(16px,2vw,20px)] font-[500] leading-[1.4]"
          style={{ color: festival.textColor, opacity: 0.9, maxWidth: "520px" }}
        >
          {festival.greeting}
        </p>

        {/* Native greeting */}
        {festival.nativeGreeting && fontsReady && (
          <p
            className="mt-2 text-[clamp(14px,1.8vw,18px)] font-[500]"
            style={{ color: festival.textColor, opacity: 0.75, fontFamily: "'Noto Sans Devanagari', 'Noto Sans Kannada', 'Noto Sans Telugu', 'Noto Sans Tamil', 'Noto Sans Bengali', 'Noto Sans Malayalam', 'Noto Sans Gurmukhi', system-ui, sans-serif" }}
          >
            {festival.nativeGreeting}
          </p>
        )}

        {/* CTAs */}
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/facts/today"
            className="rounded-full px-6 py-3 text-[14px] font-[650] transition-transform hover:scale-105"
            style={{ background: festival.textColor === "#ffffff" ? "white" : festival.textColor, color: festival.textColor === "#ffffff" ? "#1a1a1a" : "#ffffff" }}
          >
            Today&apos;s Facts
          </Link>
          <Link
            href="/life/festivals"
            className="rounded-full border px-6 py-3 text-[14px] font-[650] transition-transform hover:scale-105"
            style={{ borderColor: "rgba(255,255,255,0.3)", color: festival.textColor }}
          >
            All Festivals
          </Link>
        </div>

        {/* Attribution for CC BY/CC BY-SA */}
        {festival.attribution && (
          <p className="mt-4 text-[10px]" style={{ color: "rgba(255,255,255,0.4)" }}>
            Photo: {festival.attribution}
          </p>
        )}
      </div>
    </section>
  );
}
