import { Metadata } from 'next'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
  ChevronRight,
  Search,
  ShieldCheck,
  MapPin,
} from 'lucide-react'
import { METROS, CATEGORIES, getMetroBySlug, getDbMetroValues } from '@/data/classifieds'
import ClassifiedsMetroBoard from '@/components/classifieds/ClassifiedsMetroBoard'

interface Props {
  params: Promise<{ metro: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { metro: metroSlug } = await params
  const metro = getMetroBySlug(metroSlug)
  if (!metro) return { title: 'Not Found' }

  return {
    title: `Indian Businesses in ${metro.name}`,
    description: `Find Indian professionals, event planners, temples, tutors, salons, and more in ${metro.name}. Listings sourced from public directories and community submissions.`,
    alternates: { canonical: `/classifieds/${metroSlug}` },
  }
}

export function generateStaticParams() {
  return METROS.map((m) => ({ metro: m.slug }))
}


interface Listing {
  id: string
  stable_key: string
  metro: string
  category: string
  subcategory: string | null
  business_name: string
  city: string
  state: string
  zip_code: string | null
  address: string | null
  phone: string | null
  email: string | null
  website: string | null
  description: string | null
  services_offered: string[]
  languages_spoken: string[]
  hours: string | null
  price_range: string | null
  logo_url: string | null
  image_url: string | null
  tags: string[]
  source: string | null
  source_url: string | null
  is_chain: boolean
  verified: boolean
  first_seen_at: string
}

async function getMetroListings(metroSlug: string): Promise<{ listings: Listing[]; categoryCounts: Record<string, number> }> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return { listings: [], categoryCounts: {} }

  const supabase = createClient(url, key)
  const dbMetros = getDbMetroValues(metroSlug)
  const { data } = await supabase
    .from('classifieds')
    .select('*')
    .in('metro', dbMetros)
    .is('retired_at', null)
    .order('first_seen_at', { ascending: false })

  // Strip internal ingest tags from listings
  const internalTagPattern = /^thin-|^batch-|^ingest-|^metro\d/;
  const listings = ((data || []) as Listing[]).map(l => ({
    ...l,
    tags: Array.isArray(l.tags) ? l.tags.filter(t => !internalTagPattern.test(t)) : l.tags,
  }));
  const categoryCounts: Record<string, number> = {}
  for (const l of listings) {
    categoryCounts[l.category] = (categoryCounts[l.category] || 0) + 1
  }

  return { listings, categoryCounts }
}

async function MetroContent({ metroSlug }: { metroSlug: string }) {
  await connection()
  const metro = getMetroBySlug(metroSlug)
  if (!metro) notFound()

  const { listings, categoryCounts } = await getMetroListings(metroSlug)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-8 text-sm text-muted flex items-center gap-1.5">
        <Link href="/classifieds" className="hover:text-[var(--accent)] transition-colors font-medium">
          Classifieds
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-navy font-semibold">{metro.name}</span>
      </nav>

      {/* Hero */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <MapPin className="w-6 h-6 text-[var(--accent)]" />
          <h1 className="text-3xl font-extrabold text-navy sm:text-4xl tracking-tight">
            Indian Businesses in {metro.name}
          </h1>
        </div>
        <p className="text-muted text-lg">
          {listings.length > 0
            ? <>
                <span className="font-semibold text-navy">{listings.length}</span>{` ${listings.length !== 1 ? 'listings' : 'listing'} across `}
                <span className="font-semibold text-navy">{Object.keys(categoryCounts).length}</span>{' categories'}
              </>
            : 'No listings yet — check back soon!'
          }
        </p>
      </div>

      {listings.length > 0 ? (
        <ClassifiedsMetroBoard
          listings={listings}
          categoryCounts={categoryCounts}
          categories={CATEGORIES}
          metroSlug={metroSlug}
          metroName={metro.name}
        />
      ) : (
        <div>
          {/* Trust strip even on empty */}
          <div className="mb-8 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3">
            <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
            <p className="text-sm text-emerald-800 font-medium">
              Listings sourced from public directories and community submissions
            </p>
          </div>

          <div className="rounded-3xl border-2 border-dashed border-line bg-white py-20 text-center">
            <div className="mx-auto w-20 h-20 rounded-full bg-gray-50 flex items-center justify-center mb-5">
              <Search className="w-8 h-8 text-muted/30" />
            </div>
            <h2 className="text-xl font-bold text-navy">No Listings Yet</h2>
            <p className="mt-2 text-muted max-w-md mx-auto">
              Indian business listings in {metro.name} will appear here once published. We&apos;re working on it!
            </p>
            <Link
              href="/classifieds"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent)] hover:underline"
            >
              Browse all metros
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}

export default async function MetroPage({ params }: Props) {
  const { metro: metroSlug } = await params

  // Return a proper 404 before hitting Suspense so the HTTP status is 404
  const metro = getMetroBySlug(metroSlug)
  if (!metro) notFound()

  return (
    <div className="min-h-screen bg-paper">
      <Suspense fallback={<div className="py-24 text-center text-muted">Loading listings...</div>}>
        <MetroContent metroSlug={metroSlug} />
      </Suspense>
    </div>
  )
}
