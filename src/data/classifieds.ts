// Indian Classifieds — metro areas and categories
// Categories ordered by Bhaskar's directive: services-first, grocery last

export interface Metro {
  slug: string
  name: string
  states: string[] // US states this metro covers
}

export const METROS: Metro[] = [
  { slug: 'bay-area', name: 'Bay Area', states: ['CA'] },
  { slug: 'los-angeles', name: 'Los Angeles', states: ['CA'] },
  { slug: 'new-york', name: 'New York / NJ', states: ['NY', 'NJ'] },
  { slug: 'chicago', name: 'Chicago', states: ['IL'] },
  { slug: 'dallas', name: 'Dallas / Fort Worth', states: ['TX'] },
  { slug: 'houston', name: 'Houston', states: ['TX'] },
  { slug: 'austin', name: 'Austin', states: ['TX'] },
  { slug: 'seattle', name: 'Seattle', states: ['WA'] },
  { slug: 'dc', name: 'Washington DC / NoVA / MD', states: ['DC', 'VA', 'MD'] },
  { slug: 'atlanta', name: 'Atlanta', states: ['GA'] },
  { slug: 'boston', name: 'Boston', states: ['MA'] },
  { slug: 'denver', name: 'Denver', states: ['CO'] },
  { slug: 'detroit', name: 'Detroit', states: ['MI'] },
  { slug: 'miami', name: 'Miami', states: ['FL'] },
  { slug: 'orlando', name: 'Orlando', states: ['FL'] },
  { slug: 'tampa', name: 'Tampa', states: ['FL'] },
  { slug: 'philadelphia', name: 'Philadelphia', states: ['PA'] },
  { slug: 'phoenix', name: 'Phoenix', states: ['AZ'] },
  { slug: 'san-diego', name: 'San Diego', states: ['CA'] },
  { slug: 'minneapolis', name: 'Minneapolis', states: ['MN'] },
  { slug: 'raleigh', name: 'Raleigh / Durham', states: ['NC'] },
  { slug: 'charlotte', name: 'Charlotte', states: ['NC'] },
  { slug: 'columbus', name: 'Columbus', states: ['OH'] },
  { slug: 'nashville', name: 'Nashville', states: ['TN'] },
]

export interface Category {
  slug: string
  name: string
  icon: string // lucide-react icon name
  description: string
}

// Services-first order per Bhaskar's directive
export const CATEGORIES: Category[] = [
  { slug: 'professional', name: 'Professional', icon: 'Briefcase', description: 'Immigration attorneys, CPAs, realtors, insurance, doctors' },
  { slug: 'events', name: 'Events', icon: 'PartyPopper', description: 'Planners, DJs, photo/video, decorators, priests, venues' },
  { slug: 'culture-faith', name: 'Culture & Faith', icon: 'Landmark', description: 'Temples, gurudwaras, pandits, language schools' },
  { slug: 'learning', name: 'Learning', icon: 'GraduationCap', description: 'Music, dance, tutors, coaching' },
  { slug: 'travel-money', name: 'Travel & Money', icon: 'Plane', description: 'India travel agents, remittance, cargo' },
  { slug: 'beauty', name: 'Beauty', icon: 'Sparkles', description: 'Salons, mehndi, bridal makeup' },
  { slug: 'home-daily', name: 'Home & Daily', icon: 'Home', description: 'Movers, cooks, childcare' },
  { slug: 'community', name: 'Community', icon: 'Users', description: 'Roommates, housing' },
  { slug: 'shopping', name: 'Shopping', icon: 'ShoppingBag', description: 'Jewelry, saree, clothing' },
  { slug: 'food-grocery', name: 'Food & Grocery', icon: 'UtensilsCrossed', description: 'Restaurants, groceries, catering' },
]

// "Hard to Find" niche services featured on the hub
export interface HardToFindItem {
  title: string
  description: string
  icon: string // lucide-react icon name
  searchTerms: string[]
}

export const HARD_TO_FIND: HardToFindItem[] = [
  {
    title: 'Pandits & Astrologers',
    description: 'For pujas, weddings, homas, and astrological consultations',
    icon: 'Flame',
    searchTerms: ['pandit', 'astrologer', 'puja', 'priest'],
  },
  {
    title: 'Indian Document Notaries',
    description: 'POA, OCI applications, attestation, and apostille services',
    icon: 'Stamp',
    searchTerms: ['notary', 'POA', 'attestation'],
  },
  {
    title: 'Passport & OCI Photo Studios',
    description: 'Indian passport, OCI, and visa-compliant photo services',
    icon: 'Camera',
    searchTerms: ['passport photo', 'OCI photo', 'visa photo'],
  },
  {
    title: 'Indian Document Translation',
    description: 'Hindi, Telugu, Tamil, Gujarati, and other Indian language translations',
    icon: 'Languages',
    searchTerms: ['translation', 'Hindi', 'Telugu'],
  },
  {
    title: 'Immigration Attorneys',
    description: 'H-1B, green card, OCI, and Indian immigration specialists',
    icon: 'Scale',
    searchTerms: ['immigration', 'attorney', 'H-1B', 'green card'],
  },
  {
    title: 'Indian Cargo & Shipping',
    description: 'Ship packages, household goods, and gifts to India',
    icon: 'Package',
    searchTerms: ['cargo', 'shipping', 'India'],
  },
]

/**
 * Map URL slugs to the values stored in the classifieds DB.
 * Some pipelines wrote short-hand metro codes (e.g. "la" instead of "los-angeles").
 */
export const CLASSIFIEDS_METRO_ALIASES: Record<string, string[]> = {
  'los-angeles': ['la', 'los-angeles'],
  'new-york': ['new-york', 'nyc', 'new-jersey'],
  'miami': ['south-florida', 'miami'],
  'dc': ['dc', 'washington-dc'],
  'bay-area': ['bay-area'],
  'dallas': ['dallas'],
  'houston': ['houston'],
  'austin': ['austin'],
  'seattle': ['seattle'],
  'atlanta': ['atlanta'],
  'boston': ['boston'],
  'denver': ['denver'],
  'detroit': ['detroit'],
  'orlando': ['orlando'],
  'tampa': ['tampa'],
  'philadelphia': ['philadelphia'],
  'phoenix': ['phoenix'],
  'san-diego': ['san-diego'],
  'minneapolis': ['minneapolis'],
  'raleigh': ['raleigh'],
  'charlotte': ['charlotte'],
  'columbus': ['columbus'],
  'chicago': ['chicago'],
  'nashville': ['nashville'],
}

/** Get the list of DB metro values that correspond to a URL slug */
export function getDbMetroValues(slug: string): string[] {
  return CLASSIFIEDS_METRO_ALIASES[slug] || [slug]
}

export function getMetroBySlug(slug: string): Metro | undefined {
  return METROS.find((m) => m.slug === slug)
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug)
}

/**
 * Strip internal pipeline tags that may have leaked into description text.
 * Run at render time as a safety net — the DB should already be clean.
 */
const PIPELINE_TAG_RE = /sulekha-taxonomy\S*/gi
const BATCH_TAG_RE = /local-services-batch\S*/gi

export function stripPipelineTags(text: string | null | undefined): string {
  if (!text) return ''
  return text
    .replace(PIPELINE_TAG_RE, '')
    .replace(BATCH_TAG_RE, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}
