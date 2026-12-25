/** Jayoti — Theme constants and helpers */

export const THEME_IDS = ["luminous-blue", "cherry-burgundy", "ocean-blue"] as const;
export type ThemeId = (typeof THEME_IDS)[number];

export const DEFAULT_THEME: ThemeId = "luminous-blue";

export const THEMES: Record<ThemeId, {
  name: string;
  dark: string;
  primary: string;
  accent: string;
  tint: string;
  surface: string;
}> = {
  "luminous-blue": {
    name: "Luminous Blue & Tangerine",
    dark: "#14234B",
    primary: "#2454E6",
    accent: "#FF7939",
    tint: "#EDF2FF",
    surface: "#FFFFFF",
  },
  "cherry-burgundy": {
    name: "Cherry Burgundy & Butter Yellow",
    dark: "#801B40",
    primary: "#B92D55",
    accent: "#F9DF85",
    tint: "#FFF9E9",
    surface: "#FFFFFF",
  },
  "ocean-blue": {
    name: "Ocean Blue & Saffron",
    dark: "#123D65",
    primary: "#007DB6",
    accent: "#FFB526",
    tint: "#EDF7FC",
    surface: "#FFFFFF",
  },
};

export function isValidTheme(id: string): id is ThemeId {
  return THEME_IDS.includes(id as ThemeId);
}

/** Viewport themeColor per theme (matches --dark) */
export function themeColor(id: ThemeId): string {
  return THEMES[id].dark;
}
