/**
 * GET /api/advertisers/:id/banners — List banners for an advertiser
 *
 * Query params:
 *   status: pending | live | paused | retired | rejected | all (default: all)
 *
 * Authentication: X-API-Key header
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await validateApiKey(request))) {
    return NextResponse.json({ ok: false, error: 'auth', message: 'Invalid or missing API key' }, { status: 401 })
  }

  const advertiserId = (await params).id
  const supabase = getSupabase()

  // Verify advertiser exists
  const { data: advertiser } = await supabase
    .from('advertisers')
    .select('id, business_name')
    .eq('id', advertiserId)
    .maybeSingle()

  if (!advertiser) {
    return NextResponse.json({ ok: false, error: 'not_found', message: `Advertiser ${advertiserId} not found` }, { status: 404 })
  }

  // Fetch banners
  const status = request.nextUrl.searchParams.get('status') || 'all'

  let query = supabase
    .from('advertiser_banners')
    .select('*')
    .eq('advertiser_id', advertiserId)
    .order('created_at', { ascending: false })

  if (status !== 'all') {
    query = query.eq('status', status)
  }

  const { data: banners, error } = await query

  if (error) {
    return NextResponse.json({ ok: false, error: 'db', message: error.message }, { status: 500 })
  }

  return NextResponse.json({
    ok: true,
    advertiser_id: advertiserId,
    business_name: advertiser.business_name,
    count: banners?.length || 0,
    banners: banners || [],
  }, { headers: { 'Cache-Control': 'no-store' } })
}
