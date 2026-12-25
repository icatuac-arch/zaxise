// Category display order — Phones always first (spec §4)
export const CATEGORY_ORDER = [
  'Phones',
  'TVs',
  'Audio',
  'Laptops',
  'Cameras & Drones',
  'Gaming',
  'Monitors',
  'Wearables',
  'Tablets & E-readers',
  'Smart Home',
  'Home Security',
  'Storage',
  'Power & Charging',
  'Accessories',
  'Home Appliances',
] as const

export interface TechDeal {
  id: string
  feed_date: string
  product_name: string
  brand: string
  model: string
  category: string
  retailer: string
  product_url: string
  image_url: string
  price_current: number
  price_list: number
  price_previous: number
  discount_pct: number
  price_90d_low: number | null
  is_historical_low: boolean
  shipping_cost: number | null
  shipping_note: string | null
  price_total: number | null
  in_stock: boolean
  stock_note: string
  first_posted_at: string | null
  last_verified_at: string | null
  deal_note: string
  tier: number
  at_or_below_trigger: boolean
  source_page: string
  delivery_cutoff_standard: string | null
  delivery_cutoff_expedited: string | null
  delivery_cutoff_note: string | null
  // Day 25: Pickup
  pickup_state: 'pickup_verified' | 'pickup_possible' | 'ship_only' | null
  // Day 27: Price adjustment protection
  price_adjustment_offered: boolean | null
  adjustment_window_days: number | null
  adjustment_claim_method: string | null
  adjustment_exclusions: string | null
  adjustment_policy_url: string | null
  // Day 19: Star ratings
  rating: number | null
  review_count: number | null
  // Day 20: Seller/warranty
  seller_type: string | null    // 'retailer' | 'marketplace' | 'refurbished'
  warranty_note: string | null
  // Day 21: Extra costs
  extra_cost_note: string | null
  // Day 28: Ecosystem
  ecosystem: string | null      // 'apple' | 'google' | 'amazon' | 'samsung' etc.
  // Day 29: Generation
  generation_label: string | null
  // Day 31: Spec glossary
  spec_glossary: { term: string; meaning: string }[] | null
  // Day 32: Delivery type
  delivery_type: string | null  // 'physical' | 'digital' | 'gift_card'
}

// ── Cheapest on the board (Day 18) ────────────────────────────────
/** Find products listed at multiple retailers and mark the cheapest */
export function findCheapestOnBoard(deals: TechDeal[]): Map<string, { cheapestId: string; otherPrices: { retailer: string; price: number }[] }> {
  // Group by normalized product name
  const groups = new Map<string, TechDeal[]>()
  for (const d of deals) {
    if (d.price_current <= 0) continue
    const key = d.product_name.toLowerCase().trim()
    const arr = groups.get(key) || []
    arr.push(d)
    groups.set(key, arr)
  }

  const result = new Map<string, { cheapestId: string; otherPrices: { retailer: string; price: number }[] }>()
  for (const [, group] of groups) {
    if (group.length < 2) continue
    // Find cheapest
    const sorted = [...group].sort((a, b) => a.price_current - b.price_current)
    const cheapest = sorted[0]
    const others = sorted.slice(1).map(d => ({ retailer: d.retailer, price: d.price_current }))
    result.set(cheapest.id, { cheapestId: cheapest.id, otherPrices: others })
  }
  return result
}

// ── Real discount (Day 23) ────────────────────────────────────────
/** Compute real discount from 90-day low vs list price */
export function getRealDiscount(deal: TechDeal): { realPct: number; vsListPct: number; isInflated: boolean } | null {
  if (!deal.price_90d_low || deal.price_90d_low <= 0 || deal.price_list <= 0) return null
  const vsListPct = deal.discount_pct
  const realSavings = deal.price_list - deal.price_90d_low
  const realPct = deal.price_list > 0 ? (realSavings / deal.price_list) * 100 : 0
  const isInflated = vsListPct > 0 && realPct < vsListPct * 0.7 // list discount is >30% more than real
  return { realPct: Math.round(realPct), vsListPct: Math.round(vsListPct), isInflated }
}

// Day 24: Gift bundle from feed
export interface GiftBundle {
  main_name: string
  main_price: number
  main_retailer: string
  main_url: string
  main_image_url: string
  add_on_name: string
  add_on_price: number
  add_on_retailer: string
  add_on_url: string
  add_on_image_url: string
  relation: string
  label: string
  combined_total: number
  combined_list: number
  combined_savings: number
  combined_discount_pct: number
}

// Day 26: Gift list item (localStorage)
export interface GiftListItem {
  product_name: string
  product_url: string
  price_at_add: number
  retailer: string
  image_url: string
  is_carrier: boolean
  bought: boolean
  added_at: string
}

export type GiftListMap = Record<string, GiftListItem>

const GIFT_LIST_KEY = 'zx-gift-list'
const GIFT_LIST_BUDGET_KEY = 'zx-gift-list-budget'

export function getGiftList(): GiftListMap {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(GIFT_LIST_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch { return {} }
}

export function setGiftList(map: GiftListMap): void {
  localStorage.setItem(GIFT_LIST_KEY, JSON.stringify(map))
}

export function toggleGiftListItem(deal: TechDeal, currentMap: GiftListMap): GiftListMap {
  const next = { ...currentMap }
  const key = `${deal.product_name}|||${deal.retailer}`
  if (next[key]) {
    delete next[key]
  } else {
    next[key] = {
      product_name: deal.product_name,
      product_url: deal.product_url,
      price_at_add: deal.price_current,
      retailer: deal.retailer,
      image_url: deal.image_url,
      is_carrier: isCarrierDeal(deal),
      bought: false,
      added_at: new Date().toISOString().slice(0, 10),
    }
  }
  setGiftList(next)
  return next
}

export function toggleGiftBought(key: string, currentMap: GiftListMap): GiftListMap {
  const next = { ...currentMap }
  if (next[key]) {
    next[key] = { ...next[key], bought: !next[key].bought }
    setGiftList(next)
  }
  return next
}

export function getGiftBudget(): number | null {
  if (typeof window === 'undefined') return null
  const raw = localStorage.getItem(GIFT_LIST_BUDGET_KEY)
  if (!raw) return null
  const n = parseFloat(raw)
  return isNaN(n) ? null : n
}

export function setGiftBudget(amount: number | null): void {
  if (amount === null) {
    localStorage.removeItem(GIFT_LIST_BUDGET_KEY)
  } else {
    localStorage.setItem(GIFT_LIST_BUDGET_KEY, String(amount))
  }
}

export function getCategoryOrder(category: string): number {
  const idx = CATEGORY_ORDER.indexOf(category as typeof CATEGORY_ORDER[number])
  return idx === -1 ? CATEGORY_ORDER.length : idx
}

export function groupByCategory(deals: TechDeal[]): Map<string, TechDeal[]> {
  const groups = new Map<string, TechDeal[]>()

  // Sort deals by category order, then tier, then discount
  const sorted = [...deals].sort((a, b) => {
    const catDiff = getCategoryOrder(a.category) - getCategoryOrder(b.category)
    if (catDiff !== 0) return catDiff
    const tierDiff = a.tier - b.tier
    if (tierDiff !== 0) return tierDiff
    return b.discount_pct - a.discount_pct
  })

  for (const deal of sorted) {
    const existing = groups.get(deal.category)
    if (existing) {
      existing.push(deal)
    } else {
      groups.set(deal.category, [deal])
    }
  }

  return groups
}

export function isCarrierDeal(deal: TechDeal): boolean {
  return (
    deal.price_current === 0 ||
    deal.product_name.includes('(CARRIER TERMS)') ||
    deal.product_name.includes('CARRIER TERMS')
  )
}

export function formatPrice(price: number): string {
  if (price === 0) return '$0'
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: price % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(price)
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatVerifiedDate(dateStr: string | null): string {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  })
}

/** Short verified date — "Nov 23" (no year, no time) */
export function formatVerifiedShort(dateStr: string | null): string {
  if (!dateStr) return ''
  const date = new Date(dateStr + (dateStr.includes('T') ? '' : 'T12:00:00'))
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

/** Compute deal age in days from first_posted_at vs feedDate (both YYYY-MM-DD strings) */
export function getDealAgeDays(firstPostedAt: string | null, feedDate: string): number {
  if (!firstPostedAt || !feedDate) return 0
  const posted = new Date(firstPostedAt + 'T12:00:00')
  const feed = new Date(feedDate + 'T12:00:00')
  const diffMs = feed.getTime() - posted.getTime()
  return Math.max(0, Math.round(diffMs / (1000 * 60 * 60 * 24)))
}

/** Human-readable age label: "NEW TODAY", "Day 2", "Day 14", etc. */
export function getAgeLabel(firstPostedAt: string | null, feedDate: string): string {
  const days = getDealAgeDays(firstPostedAt, feedDate)
  if (days === 0) return 'NEW TODAY'
  return `Day ${days + 1}`
}

// ── Buy or Wait verdict system ──────────────────────────────────────────

export interface DealVerdict {
  type: 'new_low' | 'at_low' | 'wait' | 'price_rose' | null
  color: 'green' | 'amber' | 'red'
  label: string
  icon: string
}

/**
 * Compute a "Buy or Wait?" verdict for a deal.
 * Rules applied in priority order — first match wins.
 */
export function getVerdict(deal: TechDeal, _feedDate: string): DealVerdict | null {
  // Skip carrier-terms / free-with-plan phones
  if (deal.price_current === 0) return null

  // 1. PRICE ROSE (red)
  if (deal.price_previous > 0 && deal.price_current > deal.price_previous) {
    const diff = deal.price_current - deal.price_previous
    return {
      type: 'price_rose',
      color: 'red',
      label: `\u25B2 Rose ${formatPrice(diff)} since yesterday \u2014 was ${formatPrice(deal.price_previous)}`,
      icon: '\u26A0\uFE0F',
    }
  }

  // 2. WAIT — WAS CHEAPER (amber)
  if (
    deal.price_90d_low != null &&
    deal.price_90d_low > 0 &&
    deal.price_current > deal.price_90d_low
  ) {
    const diff = deal.price_current - deal.price_90d_low
    const pct = diff / deal.price_90d_low
    if (pct >= 0.01) {
      return {
        type: 'wait',
        color: 'amber',
        label: `Was ${formatPrice(deal.price_90d_low)} in our tracking \u2014 ${formatPrice(diff)} less than today`,
        icon: '\u23F3',
      }
    }
  }

  // 3. NEW LOW (green, strongest)
  if (deal.is_historical_low) {
    return {
      type: 'new_low',
      color: 'green',
      label: 'Lowest price we\u2019ve ever tracked',
      icon: '\uD83C\uDF1F',
    }
  }

  // 4. AT ITS LOW — BUY (green)
  if (
    deal.price_90d_low != null &&
    deal.price_90d_low > 0 &&
    deal.price_current <= deal.price_90d_low * 1.01
  ) {
    return {
      type: 'at_low',
      color: 'green',
      label: 'At its tracked low \u2014 buy with confidence',
      icon: '\u2705',
    }
  }

  return null
}

/** Count verdicts across a list of deals (for the BF strip) */
export function countVerdicts(deals: TechDeal[], feedDate: string) {
  let newLow = 0
  let atLow = 0
  let wait = 0
  let priceRose = 0

  for (const deal of deals) {
    const v = getVerdict(deal, feedDate)
    if (!v) continue
    switch (v.type) {
      case 'new_low': newLow++; break
      case 'at_low': atLow++; break
      case 'wait': wait++; break
      case 'price_rose': priceRose++; break
    }
  }

  return { newLow, atLow, wait, priceRose, total: deals.length }
}

// ── Watch This Deal ─────────────────────────────────────────────

export interface WatchedDeal {
  product_name: string
  price_at_watch: number
  price_90d_low: number | null
  watched_at: string
}

export type WatchedDealsMap = Record<string, WatchedDeal>

const WATCHED_KEY = 'zx-watched-deals'
const HINT_KEY = 'zx-watch-hint-shown'

export function getWatchedDeals(): WatchedDealsMap {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(WATCHED_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

export function setWatchedDeals(map: WatchedDealsMap): void {
  localStorage.setItem(WATCHED_KEY, JSON.stringify(map))
}

export function toggleWatchDeal(deal: TechDeal, currentMap: WatchedDealsMap): WatchedDealsMap {
  const next = { ...currentMap }
  if (next[deal.product_name]) {
    delete next[deal.product_name]
  } else {
    next[deal.product_name] = {
      product_name: deal.product_name,
      price_at_watch: deal.price_current,
      price_90d_low: deal.price_90d_low ?? null,
      watched_at: new Date().toISOString().slice(0, 10),
    }
  }
  setWatchedDeals(next)
  return next
}

export function isWatchHintShown(): boolean {
  if (typeof window === 'undefined') return true
  return localStorage.getItem(HINT_KEY) === '1'
}

export function markWatchHintShown(): void {
  localStorage.setItem(HINT_KEY, '1')
}

/** Check if a deal qualifies for the "Hold List" — price is >5% above the 90-day low */
export function isHoldDeal(deal: TechDeal): boolean {
  if (isCarrierDeal(deal)) return false
  if (!deal.price_90d_low || deal.price_90d_low <= 0) return false
  if (deal.price_current <= 0) return false
  const overpay = deal.price_current - deal.price_90d_low
  const pct = overpay / deal.price_90d_low
  return pct > 0.05
}

/** Compute overpay amount for a hold-list deal */
export function getHoldOverpay(deal: TechDeal): number {
  if (!deal.price_90d_low || deal.price_90d_low <= 0) return 0
  return deal.price_current - deal.price_90d_low
}

// ── Christmas Delivery helpers ─────────────────────────────────────────

export interface ChristmasDeliveryStatus {
  type: 'order_by' | 'last_day' | 'passed'
  standardDate: string | null
  expeditedDate: string | null
  label: string
  expressLabel: string | null
}

/**
 * Compute the Christmas delivery status for a deal.
 * Returns null if the deal has no delivery cutoff dates.
 */
export function getChristmasDeliveryStatus(deal: TechDeal, today: string): ChristmasDeliveryStatus | null {
  const std = deal.delivery_cutoff_standard
  const exp = deal.delivery_cutoff_expedited
  if (!std && !exp) return null

  // Use the best available cutoff (expedited extends the window)
  const bestCutoff = exp && exp >= today ? exp : std

  // Check standard cutoff
  if (std && std >= today) {
    const isLastDay = std === today
    const expressLabel = exp && exp >= today && exp !== std
      ? (exp === today ? 'Express: last day to order!' : `Express: order by ${formatCutoffDate(exp)}`)
      : null
    return {
      type: isLastDay ? 'last_day' : 'order_by',
      standardDate: std,
      expeditedDate: exp,
      label: isLastDay
        ? '🎄 Last day for Christmas delivery!'
        : `🎄 Order by ${formatCutoffDate(std)} for Christmas delivery`,
      expressLabel,
    }
  }

  // Standard has passed, but expedited is still valid
  if (exp && exp >= today) {
    const isLastDay = exp === today
    return {
      type: isLastDay ? 'last_day' : 'order_by',
      standardDate: std,
      expeditedDate: exp,
      label: isLastDay
        ? '🎄 Last day for Christmas delivery (express)!'
        : `🎄 Express: order by ${formatCutoffDate(exp)} for Christmas delivery`,
      expressLabel: null,
    }
  }

  // Both have passed
  return {
    type: 'passed',
    standardDate: std,
    expeditedDate: exp,
    label: '⚠️ May not arrive by Christmas',
    expressLabel: null,
  }
}

/** Returns true if the deal can still arrive by Christmas */
export function canArriveByChristmas(deal: TechDeal, today: string): boolean {
  const std = deal.delivery_cutoff_standard
  const exp = deal.delivery_cutoff_expedited
  return (!!std && std >= today) || (!!exp && exp >= today)
}

function formatCutoffDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00')
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// ── Category normalization ──────────────────────────────────────────
// Maps messy/inconsistent feed strings to canonical display names.

const CATEGORY_NORM_MAP: Record<string, string> = {
  'TV': 'TVs',
  'Tv': 'TVs',
  'tv': 'TVs',
  'tvs': 'TVs',
  'Television': 'TVs',
  'Televisions': 'TVs',
  'Monitor': 'Monitors',
  'monitor': 'Monitors',
  'monitors': 'Monitors',
  'Gaming Laptop': 'Gaming',
  'Gaming Laptops': 'Gaming',
  'Gaming Console': 'Gaming',
  'Gaming Consoles': 'Gaming',
  'gaming': 'Gaming',
  'Laptop': 'Laptops',
  'laptop': 'Laptops',
  'laptops': 'Laptops',
  'Notebook': 'Laptops',
  'Notebooks': 'Laptops',
  'Smartwatch': 'Wearables',
  'Smartwatches': 'Wearables',
  'Smart Watch': 'Wearables',
  'Smart Watches': 'Wearables',
  'Wearable': 'Wearables',
  'wearables': 'Wearables',
  'Fitness Tracker': 'Wearables',
  'Fitness Trackers': 'Wearables',
  'Phone': 'Phones',
  'Smartphone': 'Phones',
  'Smartphones': 'Phones',
  'Cell Phone': 'Phones',
  'Cell Phones': 'Phones',
  'phones': 'Phones',
  'Headphone': 'Audio',
  'Headphones': 'Audio',
  'audio': 'Audio',
  'Speaker': 'Audio',
  'Speakers': 'Audio',
  'Earbuds': 'Audio',
  'Earphone': 'Audio',
  'Earphones': 'Audio',
  'Soundbar': 'Audio',
  'Soundbars': 'Audio',
  'Tablet': 'Tablets & E-readers',
  'Tablets': 'Tablets & E-readers',
  'E-reader': 'Tablets & E-readers',
  'E-readers': 'Tablets & E-readers',
  'tablets': 'Tablets & E-readers',
  'Camera': 'Cameras & Drones',
  'Cameras': 'Cameras & Drones',
  'Drone': 'Cameras & Drones',
  'Drones': 'Cameras & Drones',
  'cameras': 'Cameras & Drones',
  'SmartHome': 'Smart Home',
  'smart home': 'Smart Home',
  'Smart Speaker': 'Smart Home',
  'Security Camera': 'Home Security',
  'Security Cameras': 'Home Security',
  'home security': 'Home Security',
  'SSD': 'Storage',
  'Hard Drive': 'Storage',
  'Hard Drives': 'Storage',
  'Flash Drive': 'Storage',
  'storage': 'Storage',
  'Memory Card': 'Storage',
  'Charger': 'Power & Charging',
  'Chargers': 'Power & Charging',
  'Power Bank': 'Power & Charging',
  'Power Banks': 'Power & Charging',
  'power': 'Power & Charging',
  'Accessory': 'Accessories',
  'accessories': 'Accessories',
  'Appliance': 'Home Appliances',
  'Appliances': 'Home Appliances',
  'home appliances': 'Home Appliances',
}

/**
 * Normalizes a raw category string from the feed to a canonical display name.
 * If the string already matches a canonical name (from CATEGORY_ORDER), it passes through.
 * Otherwise, the map is checked; failing that, the raw value is returned as-is.
 */
export function normalizeCategory(raw: string): string {
  if (!raw) return 'Other'
  const trimmed = raw.trim()

  // Already canonical?
  if ((CATEGORY_ORDER as readonly string[]).includes(trimmed)) return trimmed

  // Check the normalization map
  const mapped = CATEGORY_NORM_MAP[trimmed]
  if (mapped) return mapped

  // Case-insensitive fallback against canonical names
  const lower = trimmed.toLowerCase()
  for (const canonical of CATEGORY_ORDER) {
    if (canonical.toLowerCase() === lower) return canonical
  }

  // Return as-is (unknown category)
  return trimmed
}

/**
 * Apply normalizeCategory to every deal's category field (mutates in place for perf).
 * Call once after loading deals from the feed.
 */
export function normalizeAllCategories(deals: TechDeal[]): TechDeal[] {
  for (const deal of deals) {
    deal.category = normalizeCategory(deal.category)
  }
  return deals
}

// Category icons (emoji for now, can swap to lucide later)
export const CATEGORY_ICONS: Record<string, string> = {
  Phones: '📱',
  TVs: '📺',
  Audio: '🎧',
  Laptops: '💻',
  'Cameras & Drones': '📷',
  Gaming: '🎮',
  Monitors: '🖥️',
  Wearables: '⌚',
  'Tablets & E-readers': '📱',
  'Smart Home': '🏠',
  'Home Security': '🔒',
  Storage: '💾',
  'Power & Charging': '🔋',
  Accessories: '🎒',
  'Home Appliances': '🏡',
}
