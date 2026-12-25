"use client";

import { useEffect } from "react";

const VALID = /^(luminous-blue|cherry-burgundy|ocean-blue)$/;
const CACHE_KEY = "jayoti-theme";
const CACHE_TS_KEY = "jayoti-theme-ts";
const STALE_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Lightweight client component that syncs the published theme from the API.
 * On first visit (no localStorage), fetches /api/v1/appearance and applies.
 * On repeat visits, uses cached value and refreshes in background if stale.
 */
export default function ThemeSync() {
  useEffect(() => {
    const cached = localStorage.getItem(CACHE_KEY);
    const cachedTs = Number(localStorage.getItem(CACHE_TS_KEY) || "0");
    const isStale = Date.now() - cachedTs > STALE_MS;

    // Update favicon to match current theme
    function updateFavicon(theme: string) {
      const link = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (link) {
        link.href = `/brand/${theme}/favicon.ico`;
      } else {
        const newLink = document.createElement("link");
        newLink.rel = "icon";
        newLink.href = `/brand/${theme}/favicon.ico`;
        document.head.appendChild(newLink);
      }
    }

    // Apply favicon for current theme
    const currentTheme = cached || document.documentElement.getAttribute("data-theme") || "luminous-blue";
    if (VALID.test(currentTheme)) updateFavicon(currentTheme);

    // If no cached theme or stale, fetch from API
    if (!cached || isStale) {
      fetch("/api/v1/appearance")
        .then((r) => r.json())
        .then((data) => {
          if (data.theme && VALID.test(data.theme)) {
            localStorage.setItem(CACHE_KEY, data.theme);
            localStorage.setItem(CACHE_TS_KEY, String(Date.now()));
            // Only update DOM if different from current
            if (document.documentElement.getAttribute("data-theme") !== data.theme) {
              document.documentElement.setAttribute("data-theme", data.theme);
              updateFavicon(data.theme);
            }
          }
        })
        .catch(() => {
          // Network error — keep current theme
        });
    }
  }, []);

  return null;
}
