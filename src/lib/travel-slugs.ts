/**
 * Map Gundya's ISO country codes to static page slugs.
 * Used by both API routes (to generate correct hrefs) and
 * the country page (to resolve short codes).
 */
export const COUNTRY_CODE_TO_SLUG: Record<string, string> = {
  jp: 'japan', it: 'italy', fr: 'france', th: 'thailand',
  us: 'united-states', in: 'india', sg: 'singapore',
  ae: 'united-arab-emirates', au: 'australia', uk: 'united-kingdom',
  gb: 'united-kingdom', de: 'germany', es: 'spain', kr: 'south-korea',
  my: 'malaysia', id: 'indonesia', vn: 'vietnam', ch: 'switzerland',
  nz: 'new-zealand', ca: 'canada', mx: 'mexico', br: 'brazil',
  za: 'south-africa', eg: 'egypt', tr: 'turkey', gr: 'greece',
  pt: 'portugal', nl: 'netherlands', at: 'austria',
}

/** Resolve a slug — returns the full slug if it's a short code, or the input as-is */
export function resolveCountrySlug(slug: string): string {
  return COUNTRY_CODE_TO_SLUG[slug] || slug
}
