"use client";

import { useState, useEffect, useRef } from "react";
import { THEMES, THEME_IDS, type ThemeId } from "@/lib/theme";

const STORAGE_KEY = "jayoti-theme";

export default function ThemeSwitcher() {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState<ThemeId>("luminous-blue");
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && THEME_IDS.includes(saved as ThemeId)) {
      setCurrent(saved as ThemeId);
    } else {
      const attr = document.documentElement.getAttribute("data-theme");
      if (attr && THEME_IDS.includes(attr as ThemeId)) setCurrent(attr as ThemeId);
    }
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const switchTheme = (id: ThemeId) => {
    document.documentElement.setAttribute("data-theme", id);
    localStorage.setItem(STORAGE_KEY, id);
    setCurrent(id);
    setOpen(false);
  };

  const t = THEMES[current];

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full px-3 py-1.5 text-[12px] font-[600] transition-all"
        style={{ border: "1px solid var(--line)", background: "var(--surface)", color: "var(--muted)" }}
        aria-label="Change theme"
      >
        {/* Color dots */}
        <span className="flex gap-0.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.primary }} />
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: t.accent }} />
        </span>
        Theme
      </button>

      {open && (
        <div
          className="absolute right-0 top-full z-50 mt-2 w-[240px] rounded-xl border p-2 shadow-lg"
          style={{ borderColor: "var(--line)", background: "var(--surface)" }}
        >
          {THEME_IDS.map((id) => {
            const theme = THEMES[id];
            const isActive = current === id;
            return (
              <button
                key={id}
                onClick={() => switchTheme(id)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors"
                style={{
                  background: isActive ? "var(--tint)" : undefined,
                }}
              >
                {/* Swatches */}
                <div className="flex gap-0.5">
                  <span className="h-5 w-5 rounded" style={{ background: theme.dark }} />
                  <span className="h-5 w-5 rounded" style={{ background: theme.primary }} />
                  <span className="h-5 w-5 rounded" style={{ background: theme.accent }} />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-[13px] font-[600] block" style={{ color: isActive ? "var(--primary)" : "var(--ink)" }}>
                    {theme.name}
                  </span>
                </div>
                {isActive && (
                  <span className="text-[11px] font-[700]" style={{ color: "var(--primary)" }}>✓</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
