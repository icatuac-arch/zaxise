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
        className="fixed bottom-2 left-1/2 -translate-x-1/2 z-50 flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-[600] shadow-md transition-all hover:scale-105 sm:bottom-4 sm:right-4 sm:left-auto sm:translate-x-0 sm:px-4 sm:py-2.5 sm:text-[12px] sm:font-[700]"
        style={{
          background: "var(--dark)",
          color: "rgba(255,255,255,0.8)",
          border: "1px solid rgba(255,255,255,0.1)",
        }}
        aria-label={`Switch to ${mode === "modern" ? "classic" : "modern"} homepage`}
      >
        {mode === "modern" ? "⚡ Classic" : "✨ Modern"}
      </button>

      {mode === "modern" ? <JayotiHome /> : <JayotiHomeClassic />}
    </div>
  );
}
