/**
 * POST /api/advertisers/:id/banners/review — Approve or reject a banner
 *
 * Body: { banner_id, action: "approve" | "reject", reason?: string }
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

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await validateApiKey(request))) {
    return NextResponse.json({ ok: false, error: 'auth', message: 'Invalid or missing API key' }, { status: 401 })
  }

  const advertiserId = (await params).id
  const supabase = getSupabase()

  let body: any
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'validation', message: 'Invalid JSON' }, { status: 400 })
  }

  const { banner_id, action, reason } = body

  if (!banner_id) {
    return NextResponse.json({ ok: false, error: 'validation', message: 'banner_id is required' }, { status: 400 })
  }

  if (!action || !['approve', 'reject'].includes(action)) {
    return NextResponse.json({ ok: false, error: 'validation', message: 'action must be "approve" or "reject"' }, { status: 400 })
  }

  if (action === 'reject' && !reason?.trim()) {
    return NextResponse.json({ ok: false, error: 'validation', message: 'reason is required when rejecting' }, { status: 400 })
  }

  // Verify banner exists and belongs to this advertiser (tenant isolation)
  const { data: banner } = await supabase
    .from('advertiser_banners')
    .select('id, advertiser_id, name, status')
    .eq('id', banner_id)
    .eq('advertiser_id', advertiserId)
    .maybeSingle()

  if (!banner) {
    return NextResponse.json({
      ok: false,
      error: 'not_found',
      message: `Banner ${banner_id} not found for advertiser ${advertiserId}`,
    }, { status: 404 })
  }

  if (banner.status !== 'pending') {
    return NextResponse.json({
      ok: false,
      error: 'invalid_state',
      message: `Banner is currently "${banner.status}", can only review banners with "pending" status`,
    }, { status: 400 })
  }

  // Apply review
  const newStatus = action === 'approve' ? 'live' : 'rejected'
  const updatePayload: Record<string, any> = {
    status: newStatus,
    reviewed_at: new Date().toISOString(),
    reviewed_by: 'api', // API-initiated review
    updated_at: new Date().toISOString(),
  }

  if (action === 'reject') {
    updatePayload.reject_reason = reason.trim()
  } else {
    updatePayload.reject_reason = null
  }

  const { error: updateError } = await supabase
    .from('advertiser_banners')
    .update(updatePayload)
    .eq('id', banner_id)
    .eq('advertiser_id', advertiserId) // tenant guard

  if (updateError) {
    return NextResponse.json({ ok: false, error: 'db', message: updateError.message }, { status: 500 })
  }

  return NextResponse.json({
    ok: true,
    action,
    banner_id,
    banner_name: banner.name,
    advertiser_id: advertiserId,
    new_status: newStatus,
    ...(action === 'reject' ? { reason: reason.trim() } : {}),
  })
}
