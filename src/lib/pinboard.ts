/** Pinboard utilities — save/compare businesses via localStorage */

export interface PinnedBusiness {
  id: string;
  business_name: string;
  category: string;
  city: string;
  state: string | null;
  phone: string | null;
  website: string | null;
  description: string | null;
  languages_spoken: string[] | null;
  price_range: string | null;
  verified: boolean;
  image_url: string | null;
  logo_url: string | null;
  pinnedAt: string;
}

const STORAGE_KEY = "jayoti-pinboard";

export function getPinned(): PinnedBusiness[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  } catch {
    return [];
  }
}

export function savePinned(items: PinnedBusiness[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

export function togglePin(business: Omit<PinnedBusiness, "pinnedAt">): boolean {
  const current = getPinned();
  const exists = current.find((b) => b.id === business.id);
  if (exists) {
    savePinned(current.filter((b) => b.id !== business.id));
    return false; // unpinned
  }
  savePinned([...current, { ...business, pinnedAt: new Date().toISOString() }]);
  return true; // pinned
}

export function isPinned(id: string): boolean {
  return getPinned().some((b) => b.id === id);
}

export function getPinnedCount(): number {
  return getPinned().length;
}
