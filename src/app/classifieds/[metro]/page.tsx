import { Metadata } from 'next'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { METROS, CATEGORIES, getMetroBySlug } from '@/data/classifieds'
import ClassifiedsMetroBoard from '@/components/classifieds/ClassifiedsMetroBoard'

interface Props {
  params: Promise<{ metro: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { metro: metroSlug } = await params
  const metro = getMetroBySlug(metroSlug)
  if (!metro) return { title: 'Not Found' }

  return {
    title: `Indian Businesses in ${metro.name} — Classifieds | Zaxise`,
    description: `Find Indian restaurants, groceries, beauty salons, temples, and professionals in ${metro.name}. Browse verified listings.`,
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
  const { data } = await supabase
    .from('classifieds')
    .select('*')
    .eq('metro', metroSlug)
    .is('retired_at', null)
    .order('first_seen_at', { ascending: false })

  const listings = (data || []) as Listing[]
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-muted flex items-center gap-1.5">
        <Link href="/classifieds" className="hover:text-[var(--accent)] transition-colors">
          Classifieds
        </Link>
        <span>/</span>
        <span className="text-navy font-medium">{metro.name}</span>
      </nav>

      <div className="mb-8">
        <h1 className="text-3xl font-bold text-navy sm:text-4xl">
          Indian Businesses in {metro.name}
        </h1>
        <p className="mt-2 text-muted">
          {listings.length > 0
            ? `${listings.length} listing${listings.length !== 1 ? 's' : ''} across ${Object.keys(categoryCounts).length} categories`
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
        />
      ) : (
        <div className="rounded-2xl border border-line bg-white py-16 text-center">
          <p className="text-4xl mb-4">📋</p>
          <h2 className="text-xl font-bold text-navy">No Listings Yet</h2>
          <p className="mt-2 text-muted">
            Indian business listings in {metro.name} will appear here once published.
          </p>
          <Link
            href="/classifieds"
            className="mt-4 inline-block text-sm text-[var(--accent)] hover:underline"
          >
            Browse all metros
          </Link>
        </div>
      )}
    </div>
  )
}

export default async function MetroPage({ params }: Props) {
  const { metro: metroSlug } = await params

  return (
    <div className="min-h-screen bg-paper">
      <Suspense fallback={<div className="py-24 text-center text-muted">Loading listings...</div>}>
        <MetroContent metroSlug={metroSlug} />
      </Suspense>
    </div>
  )
}
