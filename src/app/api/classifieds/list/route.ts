import { NextRequest, NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const metro = searchParams.get('metro')
  const category = searchParams.get('category')
  const q = searchParams.get('q')
  const sort = searchParams.get('sort') || 'newest'
  const limit = Math.min(parseInt(searchParams.get('limit') || '20', 10), 100)
  const offset = parseInt(searchParams.get('offset') || '0', 10)

  const supabase = getSupabaseAdmin()

  let query = supabase
    .from('classifieds')
    .select('*', { count: 'exact' })
    .is('retired_at', null)

  if (metro) {
    query = query.eq('metro', metro)
  }

  if (category) {
    query = query.eq('category', category)
  }

  if (q) {
    // Search business_name, description, and tags
    query = query.or(
      `business_name.ilike.%${q}%,description.ilike.%${q}%,city.ilike.%${q}%`
    )
  }

  // Sort
  if (sort === 'az') {
    query = query.order('business_name', { ascending: true })
  } else {
    // newest
    query = query.order('first_seen_at', { ascending: false })
  }

  query = query.range(offset, offset + limit - 1)

  const { data, error, count } = await query

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }

  return NextResponse.json({
    ok: true,
    total: count || 0,
    limit,
    offset,
    listings: data || [],
  })
}
