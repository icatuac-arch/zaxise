/**
 * GET /api/ads/serve — Targeted ad serving with tier-based priority
 *
 * Query params:
 *   size: 'leaderboard' | 'rectangle' | 'skyscraper' | 'mobile'
 *   metro: metro region key (e.g. 'Bay Area')
 *   category: event category (e.g. 'vocal')
 *   page: 'listing' | 'event_detail' | 'homepage'
 *   limit: max ads to return (default 1)
 *
 * Display logic from the brochure:
 *   - Bronze: metro event LISTINGS only, standard rotation
 *   - Silver: metro listings + individual EVENT PAGES, priority over Bronze
 *   - Gold: metro listings + individual event pages, TOP PRIORITY
 *
 * Rotation: within each tier, random selection. Higher tiers always shown first.
 * Metro targeting: ad shows if advertiser's metros[] contains the requested metro OR 'all'.
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Tier priority: gold > silver > bronze
const TIER_PRIORITY: Record<string, number> = { gold: 3, silver: 2, bronze: 1 }

// Which tiers can show on which page types
const TIER_PAGE_ACCESS: Record<string, string[]> = {
  bronze: ['listing', 'homepage'],
  silver: ['listing', 'homepage', 'event_detail'],
  gold: ['listing', 'homepage', 'event_detail'],
}

// Map ad serve sizes to CJ banner sizes in ad_banners table
const SIZE_TO_CJ: Record<string, string[]> = {
  leaderboard: ['728x90'],
  rectangle: ['300x250'],
  skyscraper: ['160x600'],
  mobile: ['320x50'],
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function getRandomCjBanner(supabase: any, size: string): Promise<string | null> {
  const cjSizes = SIZE_TO_CJ[size]
  if (!cjSizes) return null

  const { data } = await supabase
    .from('ad_banners')
    .select('html')
    .eq('active', true)
    .in('size', cjSizes) as { data: { html: string }[] | null }

  if (!data || data.length === 0) return null
  const pick = data[Math.floor(Math.random() * data.length)]
  return pick.html || null
}

// Map metro keys ↔ labels so advertisers can use either
const METRO_ALIASES: Record<string, string[]> = {
  'Bay Area': ['Bay Area', 'bay-area', 'San Francisco', 'SF', 'San Jose', 'Oakland'],
  'LA': ['LA', 'los-angeles', 'Los Angeles'],
  'New York': ['New York', 'new-york', 'NYC', 'NY'],
  'NJ': ['NJ', 'new-jersey', 'New Jersey'],
  'Chicago': ['Chicago', 'chicago'],
  'Dallas': ['Dallas', 'dallas', 'DFW'],
  'Houston': ['Houston', 'houston'],
  'DC': ['DC', 'washington-dc', 'Washington DC', 'Washington'],
  'Seattle': ['Seattle', 'seattle'],
  'Atlanta': ['Atlanta', 'atlanta'],
  'Boston': ['Boston', 'boston'],
  'Philadelphia': ['Philadelphia', 'philadelphia', 'Philly'],
  'Phoenix': ['Phoenix', 'phoenix'],
  'Denver': ['Denver', 'denver'],
  'Detroit': ['Detroit', 'detroit'],
  'Minneapolis': ['Minneapolis', 'minneapolis'],
  'Austin': ['Austin', 'austin'],
  'Miami': ['Miami', 'miami', 'south-florida', 'South Florida'],
  'San Diego': ['San Diego', 'san-diego'],
  'Tampa': ['Tampa', 'tampa'],
  'Orlando': ['Orlando', 'orlando'],
  'Portland': ['Portland', 'portland'],
  'Charlotte': ['Charlotte', 'charlotte'],
  'Raleigh': ['Raleigh', 'raleigh'],
  'Sacramento': ['Sacramento', 'sacramento'],
  'Columbus': ['Columbus', 'columbus'],
}

function metroMatches(advertiserMetros: string[], requestedMetro: string): boolean {
  if (!requestedMetro) return false
  if (advertiserMetros.includes('all')) return true
  const reqLower = requestedMetro.toLowerCase()
  for (const advMetro of advertiserMetros) {
    // Direct match
    if (advMetro.toLowerCase() === reqLower) return true
    // Check if both resolve to the same metro group
    for (const aliases of Object.values(METRO_ALIASES)) {
      const advIn = aliases.some(a => a.toLowerCase() === advMetro.toLowerCase())
      const reqIn = aliases.some(a => a.toLowerCase() === reqLower)
      if (advIn && reqIn) return true
    }
  }
  return false
}

export async function GET(request: NextRequest) {
  const size = request.nextUrl.searchParams.get('size') || 'leaderboard'
  const metro = request.nextUrl.searchParams.get('metro') || ''
  const category = request.nextUrl.searchParams.get('category') || ''
  const page = request.nextUrl.searchParams.get('page') || 'listing'
  const limit = Math.min(parseInt(request.nextUrl.searchParams.get('limit') || '1'), 5)

  // Create fresh client per request to avoid stale connection pooling
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY, {
    db: { schema: 'public' },
    auth: { persistSession: false, autoRefreshToken: false },
  })

  // Check feature flags — are paid ads and/or CJ ads enabled?
  let paidEnabled = true
  let cjEnabled = true
  try {
    const { data: paidFlag } = await supabase
      .from('feature_flags')
      .select('enabled')
      .eq('key', 'paid_ads')
      .maybeSingle()
    if (paidFlag) paidEnabled = !!paidFlag.enabled

    const { data: cjFlag } = await supabase
      .from('feature_flags')
      .select('enabled')
      .eq('key', 'cj_ads')
      .maybeSingle()
    if (cjFlag) cjEnabled = !!cjFlag.enabled
  } catch {
    // Default both to true if flag query fails
  }

  // If paid ads are disabled, skip straight to fallback
  if (!paidEnabled) {
    return NextResponse.json({ ads: [], fallback: true, cj_enabled: cjEnabled })
  }

  // Get all active, paid advertisers within date range
  const today = new Date().toISOString().split('T')[0]

  const { data: advertisers, error: advError } = await supabase
    .from('advertisers')
    .select('id, business_name, package, metros, categories, start_date, end_date')
    .eq('is_active', true)
    .eq('payment_status', 'paid')
    .lte('start_date', today)
    .gte('end_date', today)

  if (!advertisers || advertisers.length === 0) {
    if (cjEnabled) {
      const cjBanner = await getRandomCjBanner(supabase, size)
      if (cjBanner) {
        return NextResponse.json({ ads: [], fallback: true, cj_enabled: true, cj_html: cjBanner }, { headers: { 'Cache-Control': 'no-store' } })
      }
    }
    return NextResponse.json({ ads: [], fallback: true, cj_enabled: cjEnabled })
  }

  // Get all active creatives for these advertisers
  const advIds = advertisers.map(a => a.id)
  const { data: creatives } = await supabase
    .from('ad_creatives')
    .select('id, advertiser_id, image_url, alt_text, click_url, width, height, size')
    .in('advertiser_id', advIds)
    .eq('is_active', true)
    .eq('size', size)

  if (!creatives || creatives.length === 0) {
    if (cjEnabled) {
      const cjBanner = await getRandomCjBanner(supabase, size)
      if (cjBanner) {
        return NextResponse.json({ ads: [], fallback: true, cj_enabled: true, cj_html: cjBanner }, { headers: { 'Cache-Control': 'no-store' } })
      }
    }
    return NextResponse.json({ ads: [], fallback: true, cj_enabled: cjEnabled })
  }

  // Build a map of creatives by advertiser
  const creativesByAdv: Record<string, any[]> = {}
  for (const c of creatives) {
    if (!creativesByAdv[c.advertiser_id]) creativesByAdv[c.advertiser_id] = []
    creativesByAdv[c.advertiser_id].push(c)
  }

  // Filter and score candidates
  type Candidate = {
    advertiser_id: string
    business_name: string
    package: string
    priority: number
    creative: any
  }

  const candidates: Candidate[] = []

  for (const adv of advertisers) {
    // Check tier has access to this page type
    if (!TIER_PAGE_ACCESS[adv.package]?.includes(page)) continue

    // Check metro targeting
    const advMetros = adv.metros as string[]
    if (metro && advMetros.length > 0 && !metroMatches(advMetros, metro)) continue

    // Check category targeting
    const advCategories = adv.categories as string[]
    if (category && advCategories.length > 0 && !advCategories.includes('all') && !advCategories.includes(category)) continue

    // Find matching creatives for this advertiser
    const matching = creativesByAdv[adv.id] || []

    for (const creative of matching) {
      candidates.push({
        advertiser_id: adv.id,
        business_name: adv.business_name,
        package: adv.package,
        priority: TIER_PRIORITY[adv.package] || 0,
        creative,
      })
    }
  }

  if (candidates.length === 0) {
    // No custom ads — try CJ fallback from ad_banners table
    if (cjEnabled) {
      const cjBanner = await getRandomCjBanner(supabase, size)
      if (cjBanner) {
        return NextResponse.json({ ads: [], fallback: true, cj_enabled: true, cj_html: cjBanner }, { headers: { 'Cache-Control': 'no-store' } })
      }
    }
    return NextResponse.json({ ads: [], fallback: true, cj_enabled: cjEnabled })
  }

  // Fisher-Yates shuffle for true randomness within same tier
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]]
  }

  // Stable sort by priority (Gold first) — shuffle preserves random order within tier
  candidates.sort((a, b) => b.priority - a.priority)

  // Take top N
  const selected = candidates.slice(0, limit)

  // CJ mix-in: ~1 in 10 chance of showing a CJ ad instead of custom
  // This keeps custom advertisers dominant while giving CJ some rotation
  if (cjEnabled && Math.random() < 0.1) {
    const cjBanner = await getRandomCjBanner(supabase, size)
    if (cjBanner) {
      return NextResponse.json({ ads: [], fallback: false, cj_enabled: true, cj_html: cjBanner, mixed: true }, { headers: { 'Cache-Control': 'no-store' } })
    }
  }

  const ads = selected.map((c) => ({
    creative_id: c.creative.id,
    advertiser_id: c.advertiser_id,
    business_name: c.business_name,
    package: c.package,
    image_url: c.creative.image_url,
    alt_text: c.creative.alt_text,
    click_url: c.creative.click_url,
    width: c.creative.width,
    height: c.creative.height,
    size: c.creative.size,
    track_impression_url: `/api/ads/track?creative_id=${c.creative.id}&type=impression`,
    track_click_url: `/api/ads/track?creative_id=${c.creative.id}&type=click`,
  }))

  return NextResponse.json({
    ads,
    fallback: false,
    cj_enabled: cjEnabled,
  }, {
    headers: { 'Cache-Control': 'no-store' },
  })
}
