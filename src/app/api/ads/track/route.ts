/**
 * GET /api/ads/track — Track impressions and clicks
 * Called via pixel (impression) or redirect (click)
 */

import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'


const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!

export async function GET(request: NextRequest) {
  const creativeId = request.nextUrl.searchParams.get('creative_id')
  const type = request.nextUrl.searchParams.get('type') || 'impression'
  const metro = request.nextUrl.searchParams.get('metro') || ''
  const category = request.nextUrl.searchParams.get('category') || ''
  const page = request.nextUrl.searchParams.get('page') || ''

  if (!creativeId) {
    return new NextResponse('', { status: 400 })
  }

  const supabase = createClient(SUPABASE_URL, SERVICE_KEY)

  // Get the creative to find advertiser_id
  const { data: creative } = await supabase
    .from('ad_creatives')
    .select('advertiser_id, click_url')
    .eq('id', creativeId)
    .maybeSingle()

  if (!creative) {
    return new NextResponse('', { status: 404 })
  }

  // Log the event (fire and forget)
  supabase.from('ad_events').insert({
    creative_id: creativeId,
    advertiser_id: creative.advertiser_id,
    event_type: type,
    page_type: page,
    metro_region: metro,
    category: category,
    user_agent: request.headers.get('user-agent') || '',
  }).then(() => {})

  // Increment counters (handled by DB trigger; fire-and-forget RPC fallback removed)
  if (type === 'impression') {

    // Return 1x1 transparent pixel
    const pixel = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64')
    return new NextResponse(pixel, {
      headers: {
        'Content-Type': 'image/gif',
        'Cache-Control': 'no-store',
      },
    })
  }

  if (type === 'click') {
    // Redirect to the click URL
    return NextResponse.redirect(creative.click_url || '/', { status: 302 })
  }

  return new NextResponse('', { status: 200 })
}
