import { Metadata } from 'next'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import { METROS, CATEGORIES } from '@/data/classifieds'
import ClassifiedsSearch from '@/components/classifieds/ClassifiedsSearch'

export const metadata: Metadata = {
  title: 'Indian Classifieds — Local Indian Businesses Across America | Zaxise',
  description:
    'Find Indian restaurants, grocery stores, beauty salons, temples, professionals, and more in 24 metros across the US.',
}

interface CountData {
  byMetro: Record<string, number>
  byCategory: Record<string, number>
  newThisWeek: Array<{
    id: string
    business_name: string
    metro: string
    category: string
    city: string
    first_seen_at: string
  }>
  total: number
}

async function getCounts(): Promise<CountData> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    return { byMetro: {}, byCategory: {}, newThisWeek: [], total: 0 }
  }

  const supabase = createClient(url, key)

  // Get all active listings' metro + category for counts
  const { data: all } = await supabase
    .from('classifieds')
    .select('metro, category')
    .is('retired_at', null)

  const rows = all || []
  const byMetro: Record<string, number> = {}
  const byCategory: Record<string, number> = {}
  for (const row of rows) {
    byMetro[row.metro] = (byMetro[row.metro] || 0) + 1
    byCategory[row.category] = (byCategory[row.category] || 0) + 1
  }

  // New this week
  const weekAgo = new Date()
  weekAgo.setDate(weekAgo.getDate() - 7)
  const { data: recent } = await supabase
    .from('classifieds')
    .select('id, business_name, metro, category, city, first_seen_at')
    .is('retired_at', null)
    .gte('first_seen_at', weekAgo.toISOString().split('T')[0])
    .order('first_seen_at', { ascending: false })
    .limit(12)

  return {
    byMetro,
    byCategory,
    newThisWeek: recent || [],
    total: rows.length,
  }
}

async function ClassifiedsContent() {
  await connection()
  const { byMetro, byCategory, newThisWeek, total } = await getCounts()

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Hero */}
      <div className="mb-10 text-center">
        <h1 className="text-3xl font-bold text-navy sm:text-4xl">
          Indian Classifieds
        </h1>
        <p className="mt-2 text-muted max-w-2xl mx-auto">
          Find Indian businesses, restaurants, groceries, temples, professionals, and services
          across {METROS.length} metros in America.
          {total > 0 && (
            <span className="font-medium text-navy"> {total.toLocaleString()} listings and growing.</span>
          )}
        </p>
      </div>

      {/* Search */}
      <ClassifiedsSearch />

      {/* New This Week */}
      {newThisWeek.length > 0 && (
        <section className="mb-12">
          <h2 className="text-xl font-bold text-navy mb-4 flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            New This Week
          </h2>
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
            {newThisWeek.map((item) => (
              <Link
                key={item.id}
                href={`/classifieds/${item.metro}/${item.id}`}
                className="flex-shrink-0 w-56 rounded-xl border border-line bg-white p-4 hover:shadow-md hover:border-[var(--accent)] transition-all"
              >
                <span className="inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-green-100 text-green-700 mb-2">
                  New
                </span>
                <p className="font-semibold text-navy text-sm truncate">{item.business_name}</p>
                <p className="text-xs text-muted mt-0.5">{item.city} &middot; {item.category}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Metro Grid */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-navy mb-4">Browse by Metro</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {METROS.map((metro) => {
            const count = byMetro[metro.slug] || 0
            return (
              <Link
                key={metro.slug}
                href={`/classifieds/${metro.slug}`}
                className="group rounded-xl border border-line bg-white p-4 text-center hover:shadow-md hover:border-[var(--accent)] transition-all"
              >
                <p className="font-semibold text-navy text-sm group-hover:text-[var(--accent)] transition-colors">
                  {metro.name}
                </p>
                {count > 0 && (
                  <p className="text-xs text-muted mt-1">{count} listing{count !== 1 ? 's' : ''}</p>
                )}
              </Link>
            )
          })}
        </div>
      </section>

      {/* Category Grid */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-navy mb-4">Browse by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
          {CATEGORIES.map((cat) => {
            const count = byCategory[cat.slug] || 0
            return (
              <Link
                key={cat.slug}
                href={`/classifieds?category=${cat.slug}`}
                className="group flex items-center gap-3 rounded-xl border border-line bg-white p-4 hover:shadow-md hover:border-[var(--accent)] transition-all"
              >
                <span className="text-2xl flex-shrink-0">{cat.icon}</span>
                <div className="min-w-0">
                  <p className="font-semibold text-navy text-sm group-hover:text-[var(--accent)] transition-colors truncate">
                    {cat.name}
                  </p>
                  {count > 0 && (
                    <p className="text-xs text-muted">{count}</p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Empty state */}
      {total === 0 && (
        <div className="rounded-2xl border border-line bg-white py-16 text-center">
          <p className="text-4xl mb-4">📋</p>
          <h2 className="text-xl font-bold text-navy">Listings Coming Soon</h2>
          <p className="mt-2 text-muted max-w-md mx-auto">
            Indian business classifieds will appear here once the first feed is pushed.
            Check back soon!
          </p>
        </div>
      )}
    </div>
  )
}

export default function ClassifiedsPage() {
  return (
    <div className="min-h-screen bg-paper">
      <Suspense fallback={<div className="py-24 text-center text-muted">Loading classifieds...</div>}>
        <ClassifiedsContent />
      </Suspense>
    </div>
  )
}
