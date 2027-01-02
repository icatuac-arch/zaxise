"use client";

import { useState, useEffect } from "react";
import JayotiHome from "@/components/home/JayotiHome";
import JayotiHomeClassic from "@/components/home/JayotiHomeClassic";

const STORAGE_KEY = "jayoti-homepage-mode";

export default function HomePageToggle() {
  const [mode, setMode] = useState<"modern" | "classic">("modern");

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "classic") setMode("classic");
  }, []);

  const toggle = () => {
    const next = mode === "modern" ? "classic" : "modern";
    setMode(next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <div className="relative">
      {/* Toggle button */}
      <button
        onClick={toggle}
        className="fixed bottom-4 right-4 z-50 flex items-center gap-1.5 rounded-full px-3 py-2 text-[11px] font-[700] shadow-lg transition-all hover:scale-105 sm:px-4 sm:py-2.5 sm:text-[12px] sm:gap-2"
        style={{
          background: "var(--dark)",
          color: "white",
          border: "2px solid rgba(255,255,255,0.15)",
          opacity: 0.85,
          maxWidth: "calc(100vw - 32px)",
        }}
        aria-label={`Switch to ${mode === "modern" ? "classic" : "modern"} homepage`}
      >
        <span className="hidden sm:inline">{mode === "modern" ? "⚡ Switch to Classic" : "✨ Switch to Modern"}</span>
        <span className="sm:hidden">{mode === "modern" ? "⚡ Classic" : "✨ Modern"}</span>
      </button>

      {mode === "modern" ? <JayotiHome /> : <JayotiHomeClassic />}
    </div>
  );
}
