import { Metadata } from 'next'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import Link from 'next/link'
import {
  ShieldCheck,
  BadgeCheck,
  Sparkle,
  MapPin,
  ArrowRight,
  MessageCircleQuestion,
  Flame,
  Stamp,
  Camera,
  Languages,
  Scale,
  Package,
  Briefcase,
  PartyPopper,
  Landmark,
  GraduationCap,
  Plane,
  Sparkles,
  Home,
  Users,
  ShoppingBag,
  UtensilsCrossed,
  Search,
  TrendingUp,
} from 'lucide-react'
import { METROS, CATEGORIES, HARD_TO_FIND, CLASSIFIEDS_METRO_ALIASES } from '@/data/classifieds'
import ClassifiedsSearch from '@/components/classifieds/ClassifiedsSearch'

function SearchWrapper() {
  return (
    <Suspense fallback={<div className="mb-12 max-w-3xl mx-auto h-16 rounded-2xl border-2 border-line bg-white animate-pulse" />}>
      <ClassifiedsSearch
        placeholder="Search businesses across all metros..."
        size="large"
      />
    </Suspense>
  )
}

export const metadata: Metadata = {
  title: 'Indian Businesses & Services Near You',
  description:
    'Find Indian professionals, event planners, temples, tutors, travel agents, salons, and more across 24 metros in America. Listings sourced from public directories and community submissions.',
  alternates: { canonical: '/classifieds' },
}

const CATEGORY_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Briefcase,
  PartyPopper,
  Landmark,
  GraduationCap,
  Plane,
  Sparkles,
  Home,
  Users,
  ShoppingBag,
  UtensilsCrossed,
}

const HARD_TO_FIND_ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Flame,
  Stamp,
  Camera,
  Languages,
  Scale,
  Package,
}

// Reverse map: DB metro value -> URL slug (e.g. "la" -> "los-angeles")
const DB_METRO_TO_SLUG: Record<string, string> = {}
for (const [slug, dbValues] of Object.entries(CLASSIFIEDS_METRO_ALIASES)) {
  for (const dbVal of dbValues) {
    DB_METRO_TO_SLUG[dbVal] = slug
  }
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

  // Paginate to avoid Supabase's default 1000-row cap
  const PAGE_SIZE = 1000
  const allRows: Array<{ metro: string; category: string }> = []
  let offset = 0
  let hasMore = true

  while (hasMore) {
    const { data: page } = await supabase
      .from('classifieds')
      .select('metro, category')
      .is('retired_at', null)
      .range(offset, offset + PAGE_SIZE - 1)

    const rows = page || []
    allRows.push(...rows)
    offset += PAGE_SIZE
    hasMore = rows.length === PAGE_SIZE
  }

  const byMetro: Record<string, number> = {}
  const byCategory: Record<string, number> = {}
  for (const row of allRows) {
    // Map DB metro value to the URL slug for consistent counting
    const slug = DB_METRO_TO_SLUG[row.metro] || row.metro
    byMetro[slug] = (byMetro[slug] || 0) + 1
    byCategory[row.category] = (byCategory[row.category] || 0) + 1
  }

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
    total: allRows.length,
  }
}

async function ClassifiedsContent() {
  await connection()
  const { byMetro, byCategory, newThisWeek, total } = await getCounts()

  // Top metros by count
  const topMetros = [...METROS]
    .map((m) => ({ ...m, count: byMetro[m.slug] || 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Hero */}
      <div className="mb-6 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5 mb-5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-semibold text-emerald-700 uppercase tracking-wider">Sourced from public directories &amp; community submissions</span>
        </div>
        <h1 className="text-4xl font-extrabold text-navy sm:text-5xl tracking-tight">
          Indian businesses & services<br className="hidden sm:inline" /> near you
        </h1>
        <p className="mt-4 text-lg text-muted max-w-2xl mx-auto leading-relaxed">
          Indian professionals, event planners, temples, tutors, and more across{' '}
          <span className="font-semibold text-navy">{METROS.length} metros</span> in America.
          {total > 0 && (
            <>
              {' '}
              <span className="font-semibold text-navy">{total.toLocaleString()} listings</span> and growing.
            </>
          )}
        </p>
      </div>

      {/* Search */}
      <SearchWrapper />

      {/* Trust strip */}
      <div className="mb-14 flex flex-wrap items-center justify-center gap-6 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <BadgeCheck className="w-4 h-4 text-emerald-500" />
          Public directories &amp; community submissions
        </span>
        <span className="flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          No paid placement
        </span>
        <span className="flex items-center gap-1.5">
          <Search className="w-4 h-4 text-emerald-500" />
          Growing every week
        </span>
      </div>

      {/* Hard to Find section */}
      <section className="mb-14">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">
            Hard to find? We found them.
          </h2>
          <p className="text-muted mt-2 max-w-lg mx-auto">
            Niche Indian services that are nearly impossible to Google — we track them down so you don&apos;t have to.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {HARD_TO_FIND.map((item) => {
            const Icon = HARD_TO_FIND_ICON_MAP[item.icon] || Flame
            return (
              <Link
                key={item.title}
                href={`/classifieds?q=${encodeURIComponent(item.searchTerms[0])}`}
                className="group relative rounded-2xl border-2 border-line bg-white p-6 hover:border-[var(--accent)]/30 hover:shadow-lg hover:shadow-[var(--accent)]/5 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 w-12 h-12 rounded-xl bg-[var(--accent)]/8 flex items-center justify-center group-hover:bg-[var(--accent)]/15 transition-colors">
                    <Icon className="w-6 h-6 text-[var(--accent)]" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-navy text-sm group-hover:text-[var(--accent)] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
                <ArrowRight className="absolute top-6 right-5 w-4 h-4 text-muted/30 group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all" />
              </Link>
            )
          })}
        </div>
      </section>

      {/* New This Week */}
      {newThisWeek.length > 0 && (
        <section className="mb-14">
          <div className="flex items-center gap-3 mb-5">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <h2 className="text-xl font-extrabold text-navy">New This Week</h2>
            </div>
            <div className="flex-1 h-px bg-gradient-to-r from-line to-transparent" />
          </div>
          <div className="flex gap-4 overflow-x-auto pb-3 scrollbar-thin">
            {newThisWeek.map((item) => {
              const cat = CATEGORIES.find((c) => c.slug === item.category)
              const CatIcon = cat ? CATEGORY_ICON_MAP[cat.icon] || Briefcase : Briefcase
              const metroSlug = DB_METRO_TO_SLUG[item.metro] || item.metro
              return (
                <Link
                  key={item.id}
                  href={`/classifieds/${metroSlug}/${item.id}`}
                  className="group flex-shrink-0 w-64 rounded-2xl border-2 border-line bg-white p-5 hover:shadow-lg hover:shadow-[var(--accent)]/5 hover:border-[var(--accent)]/30 transition-all duration-300"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      <Sparkle className="w-2.5 h-2.5" />
                      New
                    </span>
                  </div>
                  <h3 className="font-bold text-navy text-sm group-hover:text-[var(--accent)] transition-colors truncate">
                    {item.business_name}
                  </h3>
                  <div className="flex items-center gap-1.5 mt-1.5 text-xs text-muted">
                    <MapPin className="w-3 h-3" />
                    <span>{item.city}</span>
                    <span className="text-line">|</span>
                    <CatIcon className="w-3 h-3" />
                    <span>{cat?.name || item.category}</span>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* Popular Metros */}
      <section className="mb-14">
        <div className="flex items-center gap-3 mb-5">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[var(--accent)]" />
            <h2 className="text-xl font-extrabold text-navy">Popular Metros</h2>
          </div>
          <div className="flex-1 h-px bg-gradient-to-r from-line to-transparent" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {topMetros.map((metro) => (
            <Link
              key={metro.slug}
              href={`/classifieds/${metro.slug}`}
              className="group relative rounded-2xl border-2 border-line bg-white p-5 hover:shadow-lg hover:shadow-[var(--accent)]/5 hover:border-[var(--accent)]/30 transition-all duration-300 overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[var(--accent)]/3 to-transparent rounded-bl-full" />
              <div className="relative">
                <MapPin className="w-5 h-5 text-[var(--accent)] mb-2" />
                <h3 className="font-bold text-navy text-sm group-hover:text-[var(--accent)] transition-colors">
                  {metro.name}
                </h3>
                {metro.count > 0 && (
                  <p className="text-xs text-muted mt-1 font-medium">
                    {`${metro.count} ${metro.count !== 1 ? 'listings' : 'listing'}`}
                  </p>
                )}
              </div>
              <ArrowRight className="absolute bottom-5 right-5 w-4 h-4 text-muted/20 group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all" />
            </Link>
          ))}
        </div>
        {/* Show all metros link */}
        <div className="mt-4 text-center">
          <details className="group">
            <summary className="inline-flex items-center gap-1.5 cursor-pointer text-sm font-semibold text-[var(--accent)] hover:underline list-none">
              View all {METROS.length} metros
              <ArrowRight className="w-3.5 h-3.5 group-open:rotate-90 transition-transform" />
            </summary>
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
              {METROS.filter((m) => !topMetros.some((t) => t.slug === m.slug)).map((metro) => {
                const count = byMetro[metro.slug] || 0
                return (
                  <Link
                    key={metro.slug}
                    href={`/classifieds/${metro.slug}`}
                    className="group/m rounded-xl border border-line bg-white p-3 text-center hover:shadow-md hover:border-[var(--accent)]/30 transition-all"
                  >
                    <p className="font-semibold text-navy text-xs group-hover/m:text-[var(--accent)] transition-colors">
                      {metro.name}
                    </p>
                    {count > 0 && (
                      <p className="text-[10px] text-muted mt-0.5">{`${count} ${count !== 1 ? 'listings' : 'listing'}`}</p>
                    )}
                  </Link>
                )
              })}
            </div>
          </details>
        </div>
      </section>

      {/* Categories — services-first */}
      <section className="mb-14">
        <div className="flex items-center gap-3 mb-5">
          <h2 className="text-xl font-extrabold text-navy">Browse by Category</h2>
          <div className="flex-1 h-px bg-gradient-to-r from-line to-transparent" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {CATEGORIES.map((cat, idx) => {
            const count = byCategory[cat.slug] || 0
            const Icon = CATEGORY_ICON_MAP[cat.icon] || Briefcase
            const isServiceFirst = idx < 5

            return (
              <Link
                key={cat.slug}
                href={`/near-me?category=${cat.slug}`}
                className={`group relative rounded-2xl border-2 bg-white p-5 transition-all duration-300 overflow-hidden ${
                  isServiceFirst
                    ? 'border-[var(--accent)]/10 hover:border-[var(--accent)]/30 hover:shadow-lg hover:shadow-[var(--accent)]/5'
                    : 'border-line hover:border-[var(--accent)]/30 hover:shadow-lg hover:shadow-[var(--accent)]/5'
                }`}
              >
                {isServiceFirst && (
                  <div className="absolute top-0 left-0 w-full h-0.5 bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/30" />
                )}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${
                  isServiceFirst ? 'bg-[var(--accent)]/10' : 'bg-gray-50'
                } group-hover:bg-[var(--accent)]/15 transition-colors`}>
                  <Icon className={`w-5 h-5 ${isServiceFirst ? 'text-[var(--accent)]' : 'text-navy/50'} group-hover:text-[var(--accent)] transition-colors`} />
                </div>
                <h3 className="font-bold text-navy text-sm group-hover:text-[var(--accent)] transition-colors">
                  {cat.name}
                </h3>
                <p className="text-[11px] text-muted mt-1 leading-relaxed line-clamp-2">
                  {cat.description}
                </p>
                {count > 0 && (
                  <p className="text-xs font-semibold text-[var(--accent)]/70 mt-2">{`${count} ${count !== 1 ? 'listings' : 'listing'}`}</p>
                )}
              </Link>
            )
          })}
        </div>
      </section>

      {/* Can't find it? CTA */}
      <section className="mb-14">
        <div className="rounded-3xl bg-gradient-to-br from-[var(--accent)]/5 via-white to-amber-50/50 border-2 border-[var(--accent)]/15 p-10 sm:p-14 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-40 h-40 bg-gradient-to-br from-[var(--accent)]/5 to-transparent rounded-full -translate-x-1/2 -translate-y-1/2" />
          <div className="absolute bottom-0 right-0 w-60 h-60 bg-gradient-to-tl from-amber-100/30 to-transparent rounded-full translate-x-1/3 translate-y-1/3" />
          <div className="relative">
            <div className="mx-auto w-16 h-16 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center mb-5">
              <MessageCircleQuestion className="w-8 h-8 text-[var(--accent)]" />
            </div>
            <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">
              Can&apos;t find what you&apos;re looking for?
            </h2>
            <p className="text-muted mt-3 max-w-lg mx-auto leading-relaxed">
              Tell us what you need and we&apos;ll find it for you. We&apos;re constantly adding new Indian businesses across America.
            </p>
            <Link
              href="/contact"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-8 py-3.5 text-sm font-bold text-white hover:bg-[var(--accent)]/90 active:scale-[0.97] transition-all shadow-lg shadow-[var(--accent)]/20"
            >
              Ask Us
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Empty state */}
      {total === 0 && (
        <div className="rounded-3xl border-2 border-dashed border-line bg-white py-20 text-center">
          <div className="mx-auto w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-5">
            <Search className="w-8 h-8 text-muted/30" />
          </div>
          <h2 className="text-xl font-bold text-navy">Listings Coming Soon</h2>
          <p className="mt-2 text-muted max-w-md mx-auto">
            Indian business classifieds will appear here once the first feed is published. Check back soon!
          </p>
        </div>
      )}
    </div>
  )
}

async function ClassifiedsRedirector({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  await connection();
  const params = await searchParams;
  if (params?.q || params?.category) {
    const { redirect } = await import("next/navigation");
    const qs = new URLSearchParams();
    if (params.q) qs.set("q", params.q);
    if (params.category) qs.set("category", params.category);
    if (params.metro) qs.set("metro", params.metro);
    redirect(`/near-me?${qs.toString()}`);
  }
  return null;
}

export default function ClassifiedsPage({ searchParams }: { searchParams: Promise<Record<string, string>> }) {
  return (
    <div className="min-h-screen bg-paper">
      <Suspense fallback={null}>
        <ClassifiedsRedirector searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<div className="py-24 text-center text-muted">Loading classifieds...</div>}>
        <ClassifiedsContent />
      </Suspense>
    </div>
  )
}
