/**
 * Convert a company name to a URL-friendly slug.
 * "Match Group" → "match-group"
 * "Bank of America" → "bank-of-america"
 * "Figma" → "figma"
 */
export function companyToSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}
