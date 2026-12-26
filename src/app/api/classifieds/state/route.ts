import { NextRequest, NextResponse } from 'next/server'
import { validateApiKey } from '@/lib/auth'
import { getSupabaseAdmin } from '@/lib/supabase/admin'

export async function GET(request: NextRequest) {
  const auth = await validateApiKey(request)
  if (!auth.valid) {
    return NextResponse.json({ ok: false, error: auth.error }, { status: 401 })
  }

  const supabase = getSupabaseAdmin()
  const id = request.nextUrl.searchParams.get('id')
  const type = request.nextUrl.searchParams.get('type')

  // Single record lookup by UUID
  if (id) {
    const { data, error } = await supabase
      .from('classifieds')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) {
      return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
    }
    if (!data) {
      return NextResponse.json({ ok: false, error: 'Listing not found' }, { status: 404 })
    }

    return NextResponse.json({ ok: true, listing: data })
  }

  // Summary counts
  if (type === 'classifieds') {
    // Paginate through all active rows to avoid Supabase's default 1000-row cap
    const PAGE_SIZE = 1000
    const byMetro: Record<string, number> = {}
    const byCategory: Record<string, number> = {}
    let total = 0
    let offset = 0
    let hasMore = true

    while (hasMore) {
      const { data: page, error: pageError } = await supabase
        .from('classifieds')
        .select('metro, category')
        .is('retired_at', null)
        .range(offset, offset + PAGE_SIZE - 1)

      if (pageError) {
        return NextResponse.json({ ok: false, error: pageError.message }, { status: 500 })
      }

      const rows = page || []
      for (const row of rows) {
        byMetro[row.metro] = (byMetro[row.metro] || 0) + 1
        byCategory[row.category] = (byCategory[row.category] || 0) + 1
      }
      total += rows.length
      offset += PAGE_SIZE
      hasMore = rows.length === PAGE_SIZE
    }

    return NextResponse.json({
      ok: true,
      total,
      by_metro: byMetro,
      by_category: byCategory,
    })
  }

  return NextResponse.json(
    { ok: false, error: 'Provide ?id=<uuid> or ?type=classifieds' },
    { status: 400 }
  )
}
