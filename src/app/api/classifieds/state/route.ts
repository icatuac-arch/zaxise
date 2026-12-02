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
    // Count by metro (active only)
    const { data: allActive, error: activeError } = await supabase
      .from('classifieds')
      .select('metro, category')
      .is('retired_at', null)

    if (activeError) {
      return NextResponse.json({ ok: false, error: activeError.message }, { status: 500 })
    }

    const rows = allActive || []
    const byMetro: Record<string, number> = {}
    const byCategory: Record<string, number> = {}

    for (const row of rows) {
      byMetro[row.metro] = (byMetro[row.metro] || 0) + 1
      byCategory[row.category] = (byCategory[row.category] || 0) + 1
    }

    return NextResponse.json({
      ok: true,
      total: rows.length,
      by_metro: byMetro,
      by_category: byCategory,
    })
  }

  return NextResponse.json(
    { ok: false, error: 'Provide ?id=<uuid> or ?type=classifieds' },
    { status: 400 }
  )
}
