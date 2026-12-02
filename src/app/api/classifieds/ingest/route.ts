import { NextRequest, NextResponse } from 'next/server'
import { validateApiKey } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase/admin'

function normalize(str: string): string {
  return str.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function buildStableKey(metro: string, businessName: string, city: string): string {
  return `${metro}|${normalize(businessName)}|${normalize(city)}`
}

interface ListingPayload {
  stable_key?: string
  metro: string
  category: string
  subcategory?: string
  business_name: string
  city: string
  state: string
  zip_code?: string
  address?: string
  phone?: string
  email?: string
  website?: string
  description?: string
  services_offered?: string[]
  languages_spoken?: string[]
  hours?: string
  price_range?: string
  logo_url?: string
  image_url?: string
  tags?: string[]
  source?: string
  source_url?: string
  is_chain?: boolean
  chain_key?: string
  verified?: boolean
}

interface FeedPayload {
  feed_date: string
  listings: ListingPayload[]
  retired_ids?: string[]
}

function validateListing(listing: ListingPayload, index: number): string | null {
  if (!listing.business_name) return `Listing #${index}: missing business_name`
  if (!listing.metro) return `Listing #${index}: missing metro`
  if (!listing.category) return `Listing #${index}: missing category`
  if (!listing.city) return `Listing #${index}: missing city`
  return null
}

export async function PUT(request: NextRequest) {
  // Authenticate
  const auth = await validateApiKey(request)
  if (!auth.valid) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: 401 })
  }

  // Parse body
  let body: FeedPayload
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!body.feed_date || !body.listings || !Array.isArray(body.listings)) {
    return NextResponse.json(
      { ok: false, error: 'Missing required fields: feed_date, listings[]' },
      { status: 400 }
    )
  }

  // Validate and collect listings
  const accepted: (ListingPayload & { stable_key: string })[] = []
  const rejected: { index: number; name: string; reason: string }[] = []

  for (let i = 0; i < body.listings.length; i++) {
    const listing = body.listings[i]
    const error = validateListing(listing, i)
    if (error) {
      rejected.push({
        index: i,
        name: listing.business_name || `(unnamed listing #${i})`,
        reason: error,
      })
    } else {
      const stableKey = listing.stable_key || buildStableKey(listing.metro, listing.business_name, listing.city)
      accepted.push({ ...listing, stable_key: stableKey })
    }
  }

  if (accepted.length === 0 && (!body.retired_ids || body.retired_ids.length === 0)) {
    return NextResponse.json(
      { ok: false, error: 'No valid listings and no retired_ids', rejected },
      { status: 400 }
    )
  }

  const supabase = getSupabaseAdmin()
  const upsertResults: { stable_key: string; status: string; reason?: string }[] = []

  // Upsert accepted listings
  for (const listing of accepted) {
    const row = {
      stable_key: listing.stable_key,
      metro: listing.metro,
      category: listing.category,
      subcategory: listing.subcategory || null,
      business_name: listing.business_name,
      city: listing.city,
      state: listing.state,
      zip_code: listing.zip_code || null,
      address: listing.address || null,
      phone: listing.phone || null,
      email: listing.email || null,
      website: listing.website || null,
      description: listing.description || null,
      services_offered: listing.services_offered || [],
      languages_spoken: listing.languages_spoken || [],
      hours: listing.hours || null,
      price_range: listing.price_range || null,
      logo_url: listing.logo_url || null,
      image_url: listing.image_url || null,
      tags: listing.tags || [],
      source: listing.source || null,
      source_url: listing.source_url || null,
      is_chain: listing.is_chain || false,
      chain_key: listing.chain_key || null,
      verified: listing.verified || false,
      last_verified_at: new Date().toISOString(),
      retired_at: null, // un-retire if previously retired
      updated_at: new Date().toISOString(),
    }

    const { error } = await supabase
      .from('classifieds')
      .upsert(row, { onConflict: 'stable_key' })

    if (error) {
      upsertResults.push({ stable_key: listing.stable_key, status: 'rejected', reason: error.message })
    } else {
      upsertResults.push({ stable_key: listing.stable_key, status: 'accepted' })
    }
  }

  // Process retirements
  const retiredCount = { success: 0, failed: 0 }
  if (body.retired_ids && body.retired_ids.length > 0) {
    for (const id of body.retired_ids) {
      const { error } = await supabase
        .from('classifieds')
        .update({ retired_at: new Date().toISOString() })
        .eq('id', id)

      if (error) {
        retiredCount.failed++
        upsertResults.push({ stable_key: id, status: 'rejected', reason: error.message })
      } else {
        retiredCount.success++
      }
    }
  }

  const acceptedCount = upsertResults.filter((r) => r.status === 'accepted').length
  const rejectedCount = rejected.length + upsertResults.filter((r) => r.status === 'rejected').length

  return NextResponse.json({
    ok: true,
    feed_date: body.feed_date,
    accepted: acceptedCount,
    rejected: rejectedCount,
    retired: retiredCount.success,
    rejected_details: rejected.length > 0 ? rejected : undefined,
    upsert_errors: upsertResults.filter((r) => r.status === 'rejected').length > 0
      ? upsertResults.filter((r) => r.status === 'rejected')
      : undefined,
  })
}

// Reject other methods
export async function GET() {
  return NextResponse.json(
    { error: 'Use PUT to push classifieds feed' },
    { status: 405 }
  )
}

export async function POST() {
  return NextResponse.json(
    { error: 'Use PUT to push classifieds feed' },
    { status: 405 }
  )
}
