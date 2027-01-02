import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function GET() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !supabaseKey) {
    return NextResponse.json({ deals: [], deal_of_day: null })
  }

  const supabase = createClient(supabaseUrl, supabaseKey)

  // Get the latest feed date
  const { data: feedData } = await supabase
    .from('tech_deals_feeds')
    .select('feed_date')
    .order('feed_date', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (!feedData) {
    return NextResponse.json({ deals: [], deal_of_day: null })
  }

  const feedDate = feedData.feed_date

  // Get deals with images first, fall back to all deals if not enough
  const { data: imagedDeals } = await supabase
    .from('tech_deals')
    .select('id, product_name, brand, retailer, category, product_url, image_url, price_current, price_list, discount_pct, is_historical_low, tier, first_posted_at, price_90d_low')
    .eq('feed_date', feedDate)
    .gt('price_current', 0)
    .not('image_url', 'is', null)

  let allDeals = imagedDeals ?? []

  // If we don't have enough deals with images, also fetch deals without images
  if (allDeals.length < 7) {
    const { data: extraDeals } = await supabase
      .from('tech_deals')
      .select('id, product_name, brand, retailer, category, product_url, image_url, price_current, price_list, discount_pct, is_historical_low, tier, first_posted_at, price_90d_low')
      .eq('feed_date', feedDate)
      .gt('price_current', 0)
      .is('image_url', null)
      .order('discount_pct', { ascending: false })
      .limit(7)
    if (extraDeals) {
      allDeals = [...allDeals, ...extraDeals]
    }
  }

  if (allDeals.length === 0) {
    return NextResponse.json({ deals: [], deal_of_day: null, feed_date: feedDate })
  }

  // Score deals — same logic as DealsBoard component
  const isCarrier = (d: any) => /\b(at&t|verizon|t-mobile|sprint|carrier)\b/i.test(d.product_name || '')
  const nonCarrier = allDeals.filter(d => !isCarrier(d))
  const scored = nonCarrier
    .map(d => {
      let score = (d.discount_pct || 0) * 2
      if (d.is_historical_low) score += 50
      if (d.first_posted_at === feedDate) score += 30
      if (d.price_90d_low && d.price_90d_low > 0 && d.price_current <= d.price_90d_low) score += 20
      return { ...d, score }
    })
    .sort((a, b) => b.score - a.score)

  // Deal of the Day — stable pick: hash(feedDate+dealId) per deal, pick highest
  // Adding/removing other deals cannot change today's pick (only removing the winner can)
  let dealOfDay = null
  const heroPool = scored.filter(d => d.score >= 30)
  if (heroPool.length > 0) {
    function stableHash(s: string) {
      let h = 0
      for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
      return Math.abs(h)
    }
    dealOfDay = heroPool.reduce((best, d) => {
      const h = stableHash(feedDate + d.id)
      return h > (best._h || 0) ? { ...d, _h: h } : best
    }, { _h: 0 } as any)
    if (dealOfDay._h) { delete dealOfDay._h } else { dealOfDay = heroPool[0] }
  }

  // Top deals = ALL non-carrier deals except deal of the day (for quicksearch coverage)
  const topDeals = scored.filter(d => d.id !== dealOfDay?.id)

  // Extract unique categories for filtering
  const categories = [...new Set(allDeals.map(d => d.category).filter(Boolean))].sort()

  return NextResponse.json({
    deal_of_day: dealOfDay,
    deals: topDeals,
    categories,
    feed_date: feedDate,
  })
}
