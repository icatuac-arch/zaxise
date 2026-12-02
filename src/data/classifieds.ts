// Indian Classifieds — metro areas and categories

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
  icon: string // emoji
}

export const CATEGORIES: Category[] = [
  { slug: 'food-grocery', name: 'Food & Grocery', icon: '🍛' },
  { slug: 'shopping', name: 'Shopping', icon: '🛍️' },
  { slug: 'beauty', name: 'Beauty', icon: '💇' },
  { slug: 'events', name: 'Events', icon: '🎉' },
  { slug: 'culture-faith', name: 'Culture & Faith', icon: '🛕' },
  { slug: 'learning', name: 'Learning', icon: '📚' },
  { slug: 'professional', name: 'Professional', icon: '💼' },
  { slug: 'travel-money', name: 'Travel & Money', icon: '✈️' },
  { slug: 'home-daily', name: 'Home & Daily', icon: '🏠' },
  { slug: 'community', name: 'Community', icon: '🤝' },
]

export function getMetroBySlug(slug: string): Metro | undefined {
  return METROS.find((m) => m.slug === slug)
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES.find((c) => c.slug === slug)
}
