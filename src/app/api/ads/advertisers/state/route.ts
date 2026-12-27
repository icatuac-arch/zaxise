/**
 * GET /api/ads/advertisers/state — Read-back for Gundya
 *
 * Query params:
 *   id=<advertiser-uuid>  — Get single advertiser with all creatives
 *   status=active|inactive|all — Filter list (default: all)
 *
 * Authentication: X-API-Key header
 */

import { NextRequest, NextResponse } from 'next/server'
import { createHash } from 'crypto'


const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

async function restQuery(table: string, params: string): Promise<any[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${params}`, {
    headers: { apikey: SERVICE_KEY, Authorization: `Bearer ${SERVICE_KEY}` },
    cache: 'no-store',
  })
  if (!res.ok) return []
  return res.json()
}

async function validateApiKey(request: NextRequest): Promise<boolean> {
  const apiKey = request.headers.get('x-api-key') || ''
  if (!apiKey) return false
  const hash = createHash('sha256').update(apiKey).digest('hex')
  const rows = await restQuery('api_keys', `key_hash=eq.${hash}&revoked_at=is.null&limit=1`)
  return rows.length > 0
}

export async function GET(request: NextRequest) {
  if (!(await validateApiKey(request))) {
    return NextResponse.json({ ok: false, error: 'auth', message: 'Invalid or missing API key' }, { status: 401 })
  }

  const { searchParams } = request.nextUrl
  const id = searchParams.get('id')

  /* ── Single advertiser by ID ──────────────────────────────────────── */
  if (id) {
    const advertisers = await restQuery('advertisers', `id=eq.${id}&select=*`)
    if (advertisers.length === 0) {
      return NextResponse.json({ ok: false, error: 'not_found', message: `Advertiser ${id} not found` }, { status: 404 })
    }

    const creatives = await restQuery(
      'ad_creatives',
      `advertiser_id=eq.${id}&select=id,size,width,height,image_url,alt_text,click_url,is_active,impressions,clicks,created_at`
    )

    return NextResponse.json({
      ok: true,
      advertiser: { ...advertisers[0], ad_creatives: creatives },
    }, { headers: { 'Cache-Control': 'no-store' } })
  }

  /* ── List all with optional filters ───────────────────────────────── */
  const status = searchParams.get('status') || 'all'
  let filter = 'select=id,business_name,package,metros,categories,is_active,payment_status,start_date,end_date,total_impressions,total_clicks,design_changes_remaining,created_at,updated_at&order=created_at.desc'

  if (status === 'active') filter += '&is_active=eq.true'
  else if (status === 'inactive') filter += '&is_active=eq.false'

  const advertisers = await restQuery('advertisers', filter)

  return NextResponse.json({
    ok: true,
    count: advertisers.length,
    advertisers,
  }, { headers: { 'Cache-Control': 'no-store' } })
}
