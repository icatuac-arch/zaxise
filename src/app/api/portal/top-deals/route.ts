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
  const scored = allDeals.map(d => {
    let score = (d.discount_pct || 0) * 2
    if (d.is_historical_low) score += 50
    if (d.first_posted_at === feedDate) score += 30
    if (d.price_90d_low && d.price_90d_low > 0 && d.price_current <= d.price_90d_low) score += 20
    return { ...d, score }
  }).sort((a, b) => b.score - a.score)

  // Deal of the Day = highest score
  const dealOfDay = scored[0] || null

  // Top deals = all after deal of the day (for carousel, up to 100)
  const topDeals = scored.slice(1, 101)

  // Extract unique categories for filtering
  const categories = [...new Set(allDeals.map(d => d.category).filter(Boolean))].sort()

  return NextResponse.json({
    deal_of_day: dealOfDay,
    deals: topDeals,
    categories,
    feed_date: feedDate,
  })
}
