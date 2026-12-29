/**
 * Shared metro normalization logic used across places, facets, and events APIs.
 * Extracted for testability.
 */

/** Maps all known slugs/display-names/abbreviations to canonical DB metro values */
export const CLASSIFIEDS_METRO_ALIASES: Record<string, string> = {
  "los-angeles": "la", "los_angeles": "la", "los angeles": "la",
  "bay-area": "bay-area", "bay_area": "bay-area", "bay area": "bay-area",
  "san-francisco": "bay-area", "san_francisco": "bay-area", "san francisco": "bay-area",
  "new-york": "new-york", "new_york": "new-york", "new york": "new-york",
  "ny": "new-york", "nyc": "new-york",
  "washington-dc": "dc", "washington_dc": "dc", "washington dc": "dc",
  "san-diego": "san-diego", "san_diego": "san-diego", "san diego": "san-diego",
  "new-jersey": "new-jersey", "new_jersey": "new-jersey", "new jersey": "new-jersey", "nj": "new-jersey",
  "south-florida": "south-florida", "south_florida": "south-florida", "south florida": "south-florida", "miami": "south-florida",
};

/** Normalize a metro input to the canonical DB slug for classifieds */
export function normalizeClassifiedsMetro(raw: string): string {
  const key = raw.trim().toLowerCase();
  if (CLASSIFIEDS_METRO_ALIASES[key]) return CLASSIFIEDS_METRO_ALIASES[key];
  const hyphenated = key.replace(/[\s_]+/g, "-");
  if (CLASSIFIEDS_METRO_ALIASES[hyphenated]) return CLASSIFIEDS_METRO_ALIASES[hyphenated];
  const underscored = key.replace(/[\s-]+/g, "_");
  if (CLASSIFIEDS_METRO_ALIASES[underscored]) return CLASSIFIEDS_METRO_ALIASES[underscored];
  return hyphenated;
}

/** Maps all known slugs to display-name metro_region values for events table */
export const EVENTS_METRO_ALIASES: Record<string, string> = {
  "los-angeles": "LA", "los_angeles": "LA", "los angeles": "LA", "la": "LA",
  "bay-area": "Bay Area", "bay_area": "Bay Area", "bay area": "Bay Area",
  "san-francisco": "Bay Area", "san_francisco": "Bay Area", "san francisco": "Bay Area",
  "new-york": "New York", "new_york": "New York", "new york": "New York", "nyc": "New York", "ny": "New York",
  "washington-dc": "DC", "washington_dc": "DC", "washington dc": "DC", "dc": "DC",
  "san-diego": "San Diego", "san_diego": "San Diego", "san diego": "San Diego",
  "chicago": "Chicago", "houston": "Houston", "dallas": "Dallas",
  "seattle": "Seattle", "atlanta": "Atlanta", "boston": "Boston",
  "miami": "South Florida", "south-florida": "South Florida", "south_florida": "South Florida",
  "phoenix": "Phoenix", "denver": "Denver", "philadelphia": "Philadelphia",
  "austin": "Austin", "detroit": "Detroit", "minneapolis": "Minneapolis",
  "charlotte": "Charlotte", "raleigh": "Research Triangle", "research-triangle": "Research Triangle",
  "nashville": "Nashville", "columbus": "Columbus",
  "portland": "portland", "sacramento": "Sacramento",
  "tampa": "Tampa", "orlando": "Orlando",
  "new-jersey": "NJ", "new_jersey": "NJ", "new jersey": "NJ", "nj": "NJ",
  "other-cities": "other-cities",
};

/** Normalize a metro input to the canonical display name for events table */
export function normalizeEventsMetro(raw: string): string {
  const key = raw.trim().toLowerCase();
  if (EVENTS_METRO_ALIASES[key]) return EVENTS_METRO_ALIASES[key];
  const hyphenated = key.replace(/[\s_]+/g, "-");
  if (EVENTS_METRO_ALIASES[hyphenated]) return EVENTS_METRO_ALIASES[hyphenated];
  const underscored = key.replace(/[\s-]+/g, "_");
  if (EVENTS_METRO_ALIASES[underscored]) return EVENTS_METRO_ALIASES[underscored];
  return hyphenated.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

/** Maps category slugs to actual DB category names for classifieds */
export const CATEGORY_SLUG_TO_DB: Record<string, string[]> = {
  "food-grocery": ["Food & Grocery"],
  "kids-learning": ["Kids & Learning"],
  "health-wellness": ["Health & Wellness"],
  "health": ["Health & Wellness"],
  "money-legal": ["Money, Legal & Documents"],
  "travel-india": ["Travel & India Connect"],
  "wedding-events": ["Wedding & Events"],
  "home-daily": ["Home & Daily Life"],
  "electronics": ["Electronics & Repair"],
  "electronics-repair": ["Electronics & Repair"],
  "real-estate": ["Real Estate"],
  "beauty": ["Beauty & Personal"],
  "faith-community": ["Faith & Community"],
  "education": ["Education Institutes"],
  "professional": ["Money, Legal & Documents"],
  "financial": ["Money, Legal & Documents"],
  "culture-faith": ["Faith & Community"],
  "learning": ["Kids & Learning"],
  "community": ["Faith & Community"],
  "travel-money": ["Travel & India Connect"],
};

/** Resolve a category slug to DB category names */
export function resolveCategory(slug: string): string[] | null {
  if (CATEGORY_SLUG_TO_DB[slug]) return CATEGORY_SLUG_TO_DB[slug];
  return null;
}
