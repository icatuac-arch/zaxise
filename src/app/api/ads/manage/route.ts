/**
 * Advertiser management API (admin-only)
 * GET  /api/ads/manage — list all advertisers with stats
 * POST /api/ads/manage — create/update advertiser + creatives
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

// Simple admin auth — reuse the api_keys table
async function checkAdmin(request: NextRequest): Promise<boolean> {
  const apiKey = request.headers.get('x-api-key')
  if (!apiKey) return false
  const crypto = await import('crypto')
  const hash = crypto.createHash('sha256').update(apiKey).digest('hex')
  const supabase = createClient(SUPABASE_URL, SERVICE_KEY)
  const { data } = await supabase.from('api_keys').select('id').eq('key_hash', hash).maybeSingle()
  return !!data
}

export async function GET(request: NextRequest) {
  if (!(await checkAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_KEY)

  const { data: advertisers } = await supabase
    .from('advertisers')
    .select(`
      *,
      ad_creatives (id, size, image_url, click_url, impressions, clicks, is_active)
    `)
    .order('created_at', { ascending: false })

  return NextResponse.json({ advertisers: advertisers || [] })
}

export async function POST(request: NextRequest) {
  if (!(await checkAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await request.json()
  const {
    id, // if updating
    business_name, contact_name, contact_email, website_url,
    package: pkg, metros, categories,
    start_date, end_date,
    payment_method, payment_status,
    creatives, // array of { size, image_url, alt_text, click_url }
  } = body

  if (!business_name || !contact_email || !pkg) {
    return NextResponse.json({ error: 'business_name, contact_email, package required' }, { status: 400 })
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_KEY)

  const designChanges = pkg === 'gold' ? 4 : pkg === 'silver' ? 2 : 1

  const advertiserData = {
    business_name,
    contact_name: contact_name || '',
    contact_email,
    website_url: website_url || '',
    package: pkg,
    metros: metros || ['all'],
    categories: categories || ['all'],
    start_date: start_date || new Date().toISOString().split('T')[0],
    end_date: end_date || new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0],
    payment_method: payment_method || null,
    payment_status: payment_status || 'pending',
    design_changes_remaining: designChanges,
    is_active: true,
    updated_at: new Date().toISOString(),
  }

  let advertiserId: string

  if (id) {
    // Update existing
    const { error } = await supabase.from('advertisers').update(advertiserData).eq('id', id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    advertiserId = id
  } else {
    // Create new
    const { data, error } = await supabase.from('advertisers').insert(advertiserData).select('id').single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    advertiserId = data.id
  }

  // Upsert creatives if provided
  if (creatives && Array.isArray(creatives)) {
    const SIZE_DIMS: Record<string, [number, number]> = {
      leaderboard: [728, 90],
      rectangle: [300, 250],
      skyscraper: [160, 600],
      mobile: [320, 50],
    }

    for (const creative of creatives) {
      const dims = SIZE_DIMS[creative.size]
      if (!dims) continue

      // Deactivate old creative of same size for this advertiser
      await supabase.from('ad_creatives')
        .update({ is_active: false })
        .eq('advertiser_id', advertiserId)
        .eq('size', creative.size)

      // Insert new creative
      await supabase.from('ad_creatives').insert({
        advertiser_id: advertiserId,
        size: creative.size,
        width: dims[0],
        height: dims[1],
        image_url: creative.image_url,
        alt_text: creative.alt_text || business_name,
        click_url: creative.click_url || website_url || '',
        is_active: true,
      })
    }
  }

  return NextResponse.json({ ok: true, advertiser_id: advertiserId })
}
