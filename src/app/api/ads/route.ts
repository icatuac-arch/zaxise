/**
 * Ad Banners API
 *
 * GET  /api/ads?size=160x600  — Public, returns random active ads for a size
 * PUT  /api/ads               — Authenticated, replaces all ads with new batch from Muse
 */

import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createHash } from 'crypto'


const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

function getSupabase() {
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })
}

// Size name mapping
const SIZE_CATEGORY: Record<string, string> = {
  '160x600': 'skyscraper',
  '120x600': 'skyscraper',
  '300x250': 'rectangle',
  '336x280': 'rectangle',
  '728x90': 'leaderboard',
  '970x250': 'leaderboard',
  '320x50': 'mobile',
}

/**
 * GET /api/ads?size=skyscraper&limit=3
 * Public — no auth needed. Returns random active ads.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const size = searchParams.get('size') // e.g. "skyscraper", "rectangle", "160x600"
  const limit = Math.min(parseInt(searchParams.get('limit') || '5', 10), 20)

  const supabase = getSupabase()
  let query = supabase.from('ad_banners').select('id, html, size, width, height, advertiser_name').eq('active', true)

  if (size) {
    // Accept either category name or dimension string
    const category = SIZE_CATEGORY[size] || size
    // Match by category — map all sizes that belong to this category
    const matchingSizes = Object.entries(SIZE_CATEGORY)
      .filter(([, cat]) => cat === category)
      .map(([dim]) => dim)

    if (matchingSizes.length > 0) {
      query = query.in('size', matchingSizes)
    } else {
      query = query.eq('size', size)
    }
  }

  const { data, error } = await query.limit(100) // fetch more, randomize client-side

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }

  // Shuffle and return requested limit
  const shuffled = (data || []).sort(() => Math.random() - 0.5).slice(0, limit)
  return NextResponse.json({ ok: true, ads: shuffled })
}

/**
 * PUT /api/ads — Authenticated
 * Replaces all ads with new batch from Muse's daily CJ scrape.
 *
 * Body: { "date": "2026-10-07", "banners": [ { link_id, size, width, height, html, advertiser_name }, ... ] }
 */
export async function PUT(req: Request) {
  // Auth
  const apiKey = req.headers.get('x-api-key') || ''
  if (!apiKey) {
    return NextResponse.json({ ok: false, error: 'auth', message: 'Missing API key' }, { status: 401 })
  }

  const supabase = getSupabase()
  const keyHash = createHash('sha256').update(apiKey).digest('hex')
  const { data: keyRow } = await supabase
    .from('api_keys')
    .select('id')
    .eq('key_hash', keyHash)
    .is('revoked_at', null)
    .limit(1)
    .maybeSingle()

  if (!keyRow) {
    return NextResponse.json({ ok: false, error: 'auth', message: 'Invalid API key' }, { status: 401 })
  }

  // Parse body
  let body: { date?: string; banners?: Array<{ link_id: string; size: string; width: string | number; height: string | number; html: string; advertiser_name?: string }> }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'validation', message: 'Invalid JSON' }, { status: 400 })
  }

  const banners = body.banners
  if (!Array.isArray(banners) || banners.length === 0) {
    return NextResponse.json({ ok: false, error: 'validation', message: 'banners array is required and must not be empty' }, { status: 400 })
  }

  // Validate banners
  for (let i = 0; i < banners.length; i++) {
    const b = banners[i]
    if (!b.link_id || !b.size || !b.html) {
      return NextResponse.json({ ok: false, error: 'validation', message: `Banner at index ${i} missing required fields (link_id, size, html)` }, { status: 400 })
    }
  }

  // Step 1: Deactivate all existing active ads
  const { data: deactivated } = await supabase
    .from('ad_banners')
    .update({ active: false })
    .eq('active', true)
    .select('id')

  const deactivatedCount = deactivated?.length || 0

  // Step 2: Insert new banners in batches
  const rows = banners.map(b => ({
    link_id: b.link_id,
    size: b.size,
    width: parseInt(String(b.width), 10) || 0,
    height: parseInt(String(b.height), 10) || 0,
    html: b.html,
    advertiser_name: b.advertiser_name || '',
    active: true,
  }))

  let inserted = 0
  const batchSize = 200
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize)
    const { error: insertErr, data: insertData } = await supabase
      .from('ad_banners')
      .insert(batch)
      .select('id')

    if (insertErr) {
      return NextResponse.json({
        ok: false,
        error: 'insert_failed',
        message: `Failed at batch ${Math.floor(i / batchSize)}: ${insertErr.message}`,
        inserted_so_far: inserted,
      }, { status: 500 })
    }
    inserted += insertData?.length || 0
  }

  return NextResponse.json({
    ok: true,
    date: body.date || null,
    inserted,
    deactivated: deactivatedCount,
    by_size: banners.reduce((acc: Record<string, number>, b) => {
      acc[b.size] = (acc[b.size] || 0) + 1
      return acc
    }, {}),
  })
}
