"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";

const STORAGE_KEY = "jayoti_metro";

interface MetroContextValue {
  metro: string | null;
  setMetro: (metro: string | null) => void;
  metroLabel: string;
}

const MetroContext = createContext<MetroContextValue>({
  metro: null,
  setMetro: () => {},
  metroLabel: "All",
});

export function useMetro() {
  return useContext(MetroContext);
}

const METRO_LABELS: Record<string, string> = {
  "bay-area": "Bay Area",
  "los-angeles": "Los Angeles",
  "new-york": "New York",
  "chicago": "Chicago",
  "houston": "Houston",
  "dallas": "Dallas",
  "seattle": "Seattle",
  "atlanta": "Atlanta",
  "boston": "Boston",
  "dc": "Washington DC",
  "washington-dc": "Washington DC",
  "miami": "Miami",
  "south-florida": "South Florida",
  "phoenix": "Phoenix",
  "denver": "Denver",
  "philadelphia": "Philadelphia",
  "san-diego": "San Diego",
  "austin": "Austin",
  "detroit": "Detroit",
  "minneapolis": "Minneapolis",
  "portland": "Portland",
  "charlotte": "Charlotte",
  "raleigh": "Raleigh",
  "nashville": "Nashville",
  "columbus": "Columbus",
  "orlando": "Orlando",
  "tampa": "Tampa",
  "new-jersey": "New Jersey",
  "la": "Los Angeles",
  "sacramento": "Sacramento",
  "pittsburgh": "Pittsburgh",
};

export function MetroProvider({ children }: { children: ReactNode }) {
  const [metro, setMetroState] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    // Validate stored metro against known metros
    if (saved && METRO_LABELS[saved]) {
      setMetroState(saved);
    } else if (saved) {
      // Invalid metro stored — remove it
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const setMetro = useCallback((value: string | null) => {
    setMetroState(value);
    if (value) {
      localStorage.setItem(STORAGE_KEY, value);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const metroLabel = metro ? (METRO_LABELS[metro] || metro) : "All";

  return (
    <MetroContext.Provider value={{ metro, setMetro, metroLabel }}>
      {children}
    </MetroContext.Provider>
  );
}
