/**
 * Advertiser Management API for Gundya
 *
 * PUT  /api/ads/advertisers — Onboard or update an advertiser + creatives
 * GET  /api/ads/advertisers — List all advertisers (with creatives & stats)
 *
 * Authentication: X-API-Key header (same ipk_ key used for other APIs)
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createHash } from 'crypto'


const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

function getSupabase() {
  return createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } })
}

async function validateApiKey(request: NextRequest): Promise<boolean> {
  const apiKey = request.headers.get('x-api-key') || ''
  if (!apiKey) return false
  const hash = createHash('sha256').update(apiKey).digest('hex')
  const supabase = getSupabase()
  const { data } = await supabase
    .from('api_keys')
    .select('id')
    .eq('key_hash', hash)
    .is('revoked_at', null)
    .limit(1)
    .maybeSingle()
  return !!data
}

/* ── Package config ──────────────────────────────────────────────────────── */

const PACKAGE_CONFIG: Record<string, { priority: number; design_changes: number; page_access: string[] }> = {
  bronze: { priority: 1, design_changes: 1, page_access: ['listing', 'homepage'] },
  silver: { priority: 2, design_changes: 2, page_access: ['listing', 'homepage', 'event_detail'] },
  gold:   { priority: 3, design_changes: 4, page_access: ['listing', 'homepage', 'event_detail'] },
}

const SIZE_DIMS: Record<string, [number, number]> = {
  leaderboard: [728, 90],
  rectangle:   [300, 250],
  skyscraper:  [160, 600],
  mobile:      [320, 50],
}

const VALID_METROS = [
  'all', 'Atlanta', 'Austin', 'Bay Area', 'Boston', 'Charlotte', 'Chicago',
  'Dallas', 'Denver', 'Detroit', 'Houston', 'Los Angeles', 'Minneapolis',
  'New Jersey', 'New York', 'Orlando', 'Philadelphia', 'Phoenix', 'Portland',
  'Raleigh', 'Sacramento', 'San Diego', 'Seattle', 'Tampa', 'Washington DC',
]

/* ── GET — List all advertisers ──────────────────────────────────────────── */

export async function GET(request: NextRequest) {
  if (!(await validateApiKey(request))) {
    return NextResponse.json({ ok: false, error: 'auth', message: 'Invalid or missing API key' }, { status: 401 })
  }

  const supabase = getSupabase()
  const { searchParams } = request.nextUrl
  const status = searchParams.get('status') // active | inactive | all (default: all)
  const pkg = searchParams.get('package')   // bronze | silver | gold

  // Step 1: Query advertisers (no join — avoids RLS issues on ad_creatives)
  let query = supabase
    .from('advertisers')
    .select('*')
    .order('created_at', { ascending: false })

  if (status === 'active') query = query.eq('is_active', true)
  else if (status === 'inactive') query = query.eq('is_active', false)
  if (pkg) query = query.eq('package', pkg)

  const { data: advData, error: advError } = await query

  if (advError) {
    return NextResponse.json({ ok: false, error: advError.message }, { status: 500 })
  }

  const advList = advData || []

  // Step 2: Fetch creatives separately for all returned advertiser IDs
  let creativesMap: Record<string, any[]> = {}
  if (advList.length > 0) {
    const advIds = advList.map((a: any) => a.id)
    const { data: creatives } = await supabase
      .from('ad_creatives')
      .select('id, advertiser_id, size, width, height, image_url, alt_text, click_url, is_active, impressions, clicks, created_at')
      .in('advertiser_id', advIds)

    for (const c of creatives || []) {
      if (!creativesMap[c.advertiser_id]) creativesMap[c.advertiser_id] = []
      creativesMap[c.advertiser_id].push(c)
    }
  }

  // Step 3: Merge creatives into each advertiser
  const advertisers = advList.map((a: any) => {
    const ad_creatives = creativesMap[a.id] || []
    return {
      ...a,
      ad_creatives,
      active_creatives: ad_creatives.filter((c: any) => c.is_active).length,
      total_creatives: ad_creatives.length,
    }
  })

  return NextResponse.json({
    ok: true,
    count: advertisers.length,
    advertisers,
  })
}

/* ── PUT — Onboard / update / retire / reactivate / upgrade / downgrade ── */

export async function PUT(request: NextRequest) {
  if (!(await validateApiKey(request))) {
    return NextResponse.json({ ok: false, error: 'auth', message: 'Invalid or missing API key' }, { status: 401 })
  }

  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'validation', message: 'Invalid JSON' }, { status: 400 })
  }

  const action = body.action // onboard | update | retire | reactivate | upgrade | downgrade
  if (!action) {
    return NextResponse.json({
      ok: false,
      error: 'validation',
      message: 'action is required. Valid actions: onboard, update, retire, reactivate, upgrade, downgrade',
    }, { status: 400 })
  }

  const supabase = getSupabase()

  /* ── ONBOARD ─────────────────────────────────────────────────────────── */
  if (action === 'onboard') {
    const { business_name, contact_name, contact_email, website_url, package: pkg, metros, categories, start_date, end_date, payment_method, payment_status, notes, creatives } = body

    // Validate required fields
    const missing: string[] = []
    if (!business_name) missing.push('business_name')
    if (!contact_email) missing.push('contact_email')
    if (!pkg) missing.push('package')
    if (missing.length > 0) {
      return NextResponse.json({ ok: false, error: 'validation', message: `Missing required fields: ${missing.join(', ')}` }, { status: 400 })
    }

    if (!PACKAGE_CONFIG[pkg]) {
      return NextResponse.json({ ok: false, error: 'validation', message: `Invalid package: ${pkg}. Must be bronze, silver, or gold` }, { status: 400 })
    }

    // Validate metros
    const metroList = metros || ['all']
    const invalidMetros = metroList.filter((m: string) => !VALID_METROS.includes(m))
    if (invalidMetros.length > 0) {
      return NextResponse.json({ ok: false, error: 'validation', message: `Invalid metros: ${invalidMetros.join(', ')}` }, { status: 400 })
    }

    const now = new Date().toISOString()
    const startDate = start_date || now.split('T')[0]
    const endDate = end_date || new Date(Date.now() + 365 * 86_400_000).toISOString().split('T')[0]

    const { data: advertiser, error: advErr } = await supabase
      .from('advertisers')
      .insert({
        business_name,
        contact_name: contact_name || '',
        contact_email,
        website_url: website_url || '',
        package: pkg,
        metros: metroList,
        categories: categories || ['all'],
        start_date: startDate,
        end_date: endDate,
        payment_method: payment_method || null,
        payment_status: payment_status || 'pending',
        design_changes_remaining: PACKAGE_CONFIG[pkg].design_changes,
        is_active: true,
        notes: notes || '',
        updated_at: now,
      })
      .select('id')
      .single()

    if (advErr) {
      return NextResponse.json({ ok: false, error: 'db', message: advErr.message }, { status: 500 })
    }

    // Insert creatives if provided
    const creativeResults = await upsertCreatives(supabase, advertiser.id, creatives, website_url, business_name)

    return NextResponse.json({
      ok: true,
      action: 'onboard',
      advertiser_id: advertiser.id,
      business_name,
      package: pkg,
      metros: metroList,
      start_date: startDate,
      end_date: endDate,
      creatives_added: creativeResults.added,
      creatives_errors: creativeResults.errors,
    })
  }

  /* ── UPDATE ──────────────────────────────────────────────────────────── */
  if (action === 'update') {
    const { id, creatives, ...fields } = body
    if (!id) {
      return NextResponse.json({ ok: false, error: 'validation', message: 'id is required for update' }, { status: 400 })
    }

    // Fetch existing to verify it exists
    const { data: existing } = await supabase.from('advertisers').select('id, package, website_url, business_name').eq('id', id).single()
    if (!existing) {
      return NextResponse.json({ ok: false, error: 'not_found', message: `Advertiser ${id} not found` }, { status: 404 })
    }

    // Build update payload — only include provided fields
    const updatePayload: Record<string, any> = { updated_at: new Date().toISOString() }
    const allowedFields = ['business_name', 'contact_name', 'contact_email', 'website_url', 'metros', 'categories', 'start_date', 'end_date', 'payment_method', 'payment_status', 'notes']

    for (const f of allowedFields) {
      if (fields[f] !== undefined) updatePayload[f] = fields[f]
    }

    // Validate metros if provided
    if (fields.metros) {
      const invalidMetros = fields.metros.filter((m: string) => !VALID_METROS.includes(m))
      if (invalidMetros.length > 0) {
        return NextResponse.json({ ok: false, error: 'validation', message: `Invalid metros: ${invalidMetros.join(', ')}` }, { status: 400 })
      }
    }

    const { error: updateErr } = await supabase.from('advertisers').update(updatePayload).eq('id', id)
    if (updateErr) {
      return NextResponse.json({ ok: false, error: 'db', message: updateErr.message }, { status: 500 })
    }

    // Update creatives if provided
    let creativeResults = { added: 0, errors: [] as string[] }
    if (creatives && Array.isArray(creatives)) {
      creativeResults = await upsertCreatives(supabase, id, creatives, fields.website_url || existing.website_url, fields.business_name || existing.business_name)
    }

    return NextResponse.json({
      ok: true,
      action: 'update',
      advertiser_id: id,
      fields_updated: Object.keys(updatePayload).filter(k => k !== 'updated_at'),
      creatives_added: creativeResults.added,
      creatives_errors: creativeResults.errors,
    })
  }

  /* ── RETIRE ──────────────────────────────────────────────────────────── */
  if (action === 'retire') {
    const { id } = body
    if (!id) {
      return NextResponse.json({ ok: false, error: 'validation', message: 'id is required for retire' }, { status: 400 })
    }

    // Use direct REST to bypass Supabase JS client caching
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
    const headers = { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=representation' }

    const existingRes = await fetch(`${url}/rest/v1/advertisers?id=eq.${id}&select=id,business_name,is_active&limit=1`, { headers, cache: 'no-store' })
    const existingRows = await existingRes.json()
    if (!existingRows || existingRows.length === 0) {
      return NextResponse.json({ ok: false, error: 'not_found', message: `Advertiser ${id} not found` }, { status: 404 })
    }
    const existing = existingRows[0]

    if (!existing.is_active) {
      return NextResponse.json({ ok: true, action: 'retire', advertiser_id: id, message: 'Already retired', was_active: false })
    }

    // Deactivate advertiser
    const retireRes = await fetch(`${url}/rest/v1/advertisers?id=eq.${id}`, {
      method: 'PATCH', headers, cache: 'no-store',
      body: JSON.stringify({ is_active: false, updated_at: new Date().toISOString() }),
    })

    if (!retireRes.ok) {
      return NextResponse.json({ ok: false, error: 'db', message: `Retire failed: ${retireRes.statusText}` }, { status: 500 })
    }

    // Deactivate all creatives
    const creativeRes = await fetch(`${url}/rest/v1/ad_creatives?advertiser_id=eq.${id}`, {
      method: 'PATCH', headers, cache: 'no-store',
      body: JSON.stringify({ is_active: false }),
    })
    const creativeErr = creativeRes.ok ? null : creativeRes.statusText

    return NextResponse.json({
      ok: true,
      action: 'retire',
      advertiser_id: id,
      business_name: existing.business_name,
      was_active: true,
      creative_retire_error: creativeErr || null,
    })
  }

  /* ── REACTIVATE ──────────────────────────────────────────────────────── */
  if (action === 'reactivate') {
    const { id } = body
    if (!id) {
      return NextResponse.json({ ok: false, error: 'validation', message: 'id is required for reactivate' }, { status: 400 })
    }

    const { data: existing } = await supabase.from('advertisers').select('id, business_name, is_active').eq('id', id).single()
    if (!existing) {
      return NextResponse.json({ ok: false, error: 'not_found', message: `Advertiser ${id} not found` }, { status: 404 })
    }

    if (existing.is_active) {
      return NextResponse.json({ ok: true, action: 'reactivate', advertiser_id: id, message: 'Already active', was_active: true })
    }

    // Reactivate advertiser and their creatives
    await supabase.from('advertisers').update({ is_active: true, updated_at: new Date().toISOString() }).eq('id', id)
    await supabase.from('ad_creatives').update({ is_active: true }).eq('advertiser_id', id)

    return NextResponse.json({
      ok: true,
      action: 'reactivate',
      advertiser_id: id,
      business_name: existing.business_name,
      was_active: false,
    })
  }

  /* ── UPGRADE / DOWNGRADE ─────────────────────────────────────────────── */
  if (action === 'upgrade' || action === 'downgrade') {
    const { id, package: newPkg } = body
    if (!id) {
      return NextResponse.json({ ok: false, error: 'validation', message: 'id is required' }, { status: 400 })
    }
    if (!newPkg || !PACKAGE_CONFIG[newPkg]) {
      return NextResponse.json({ ok: false, error: 'validation', message: `Invalid package: ${newPkg}. Must be bronze, silver, or gold` }, { status: 400 })
    }

    const { data: existing } = await supabase.from('advertisers').select('id, business_name, package').eq('id', id).single()
    if (!existing) {
      return NextResponse.json({ ok: false, error: 'not_found', message: `Advertiser ${id} not found` }, { status: 404 })
    }

    const oldPriority = PACKAGE_CONFIG[existing.package]?.priority || 0
    const newPriority = PACKAGE_CONFIG[newPkg].priority
    const actualAction = newPriority > oldPriority ? 'upgrade' : newPriority < oldPriority ? 'downgrade' : 'no_change'

    if (actualAction === 'no_change') {
      return NextResponse.json({ ok: true, action: 'no_change', advertiser_id: id, message: `Already on ${newPkg}`, package: newPkg })
    }

    await supabase.from('advertisers').update({
      package: newPkg,
      design_changes_remaining: PACKAGE_CONFIG[newPkg].design_changes,
      updated_at: new Date().toISOString(),
    }).eq('id', id)

    return NextResponse.json({
      ok: true,
      action: actualAction,
      advertiser_id: id,
      business_name: existing.business_name,
      old_package: existing.package,
      new_package: newPkg,
      design_changes_remaining: PACKAGE_CONFIG[newPkg].design_changes,
    })
  }

  return NextResponse.json({
    ok: false,
    error: 'validation',
    message: `Unknown action: ${action}. Valid actions: onboard, update, retire, reactivate, upgrade, downgrade`,
  }, { status: 400 })
}

/* ── Helper: upsert creatives ────────────────────────────────────────────── */

async function upsertCreatives(
  supabase: any,
  advertiserId: string,
  creatives: any[] | undefined,
  fallbackClickUrl: string,
  fallbackAltText: string,
): Promise<{ added: number; errors: string[] }> {
  if (!creatives || !Array.isArray(creatives) || creatives.length === 0) {
    return { added: 0, errors: [] }
  }

  let added = 0
  const errors: string[] = []

  for (const c of creatives) {
    if (!c.size || !SIZE_DIMS[c.size]) {
      errors.push(`Invalid size: ${c.size}. Must be leaderboard, rectangle, skyscraper, or mobile`)
      continue
    }
    if (!c.image_url) {
      errors.push(`Missing image_url for ${c.size}`)
      continue
    }

    const [width, height] = SIZE_DIMS[c.size]

    // Deactivate existing creative of same size
    await supabase.from('ad_creatives')
      .update({ is_active: false })
      .eq('advertiser_id', advertiserId)
      .eq('size', c.size)

    // Insert new
    const { error } = await supabase.from('ad_creatives').insert({
      advertiser_id: advertiserId,
      size: c.size,
      width,
      height,
      image_url: c.image_url,
      alt_text: c.alt_text || fallbackAltText || '',
      click_url: c.click_url || fallbackClickUrl || '',
      is_active: true,
    })

    if (error) {
      errors.push(`Failed to insert ${c.size}: ${error.message}`)
    } else {
      added++
    }
  }

  return { added, errors }
}
