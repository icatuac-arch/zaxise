import { Metadata } from 'next'
import { Suspense } from 'react'
import { connection } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import {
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
  BadgeCheck,
  Sparkle,
} from 'lucide-react'
import { getMetroBySlug, getCategoryBySlug } from '@/data/classifieds'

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

interface Props {
  params: Promise<{ metro: string; id: string }>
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
  last_verified_at: string
}

async function getListing(id: string): Promise<Listing | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null

  const supabase = createClient(url, key)
  const { data } = await supabase
    .from('classifieds')
    .select('*')
    .eq('id', id)
    .is('retired_at', null)
    .maybeSingle()

  return data as Listing | null
}

export const metadata: Metadata = {
  title: 'Business Details — Indian Classifieds',
  description: 'View business details, contact info, and services on Jayoti Indian Classifieds.',
}

function isNewListing(firstSeenAt: string): boolean {
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  return new Date(firstSeenAt) >= sevenDaysAgo
}

function buildGoogleMapsUrl(listing: Listing): string {
  const parts = [listing.address, listing.city, listing.state, listing.zip_code].filter(Boolean)
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(parts.join(', '))}`
}

async function DetailContent({ metroSlug, id }: { metroSlug: string; id: string }) {
  await connection()
  const metro = getMetroBySlug(metroSlug)
  const listing = await getListing(id)
  if (!listing || !metro) notFound()

  const cat = getCategoryBySlug(listing.category)
  const isNew = isNewListing(listing.first_seen_at)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm text-muted flex items-center gap-1.5 flex-wrap">
        <Link href="/classifieds" className="hover:text-[var(--accent)] transition-colors">
          Classifieds
        </Link>
        <span>/</span>
        <Link href={`/classifieds/${metroSlug}`} className="hover:text-[var(--accent)] transition-colors">
          {metro.name}
        </Link>
        <span>/</span>
        <span className="text-navy font-medium truncate max-w-[200px]">{listing.business_name}</span>
      </nav>

      <div className="rounded-2xl border border-line bg-white overflow-hidden">
        {/* Image banner */}
        {listing.image_url && (
          <div className="relative h-48 sm:h-64 bg-gray-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={listing.image_url}
              alt={listing.business_name}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        <div className="p-6 sm:p-8">
          {/* Header */}
          <div className="flex items-start gap-4 mb-6">
            {listing.logo_url && (
              <div className="flex-shrink-0 w-16 h-16 rounded-xl border border-line overflow-hidden bg-gray-50">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={listing.logo_url}
                  alt=""
                  className="w-full h-full object-contain p-1"
                />
              </div>
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold text-navy sm:text-3xl">
                  {listing.business_name}
                </h1>
                {listing.verified && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <BadgeCheck className="w-3 h-3" />
                    Verified
                  </span>
                )}
                {isNew && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    <Sparkle className="w-3 h-3" />
                    New
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-1 text-sm text-muted flex-wrap">
                {cat && (() => {
                  const CatIcon = CATEGORY_ICON_MAP[cat.icon] || Briefcase
                  return (
                    <span className="inline-flex items-center gap-1">
                      <CatIcon className="w-4 h-4" /> {cat.name}
                    </span>
                  )
                })()}
                {listing.subcategory && (
                  <>
                    <span className="text-line">|</span>
                    <span>{listing.subcategory}</span>
                  </>
                )}
                {listing.price_range && (
                  <>
                    <span className="text-line">|</span>
                    <span>{listing.price_range}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Contact row */}
          <div className="flex flex-wrap gap-3 mb-6">
            {listing.phone && (
              <a
                href={`tel:${listing.phone}`}
                className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-navy hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                {listing.phone}
              </a>
            )}
            {listing.website && (
              <a
                href={listing.website.startsWith('http') ? listing.website : `https://${listing.website}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-navy hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
                </svg>
                Website
              </a>
            )}
            {listing.email && (
              <a
                href={`mailto:${listing.email}`}
                className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-navy hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Email
              </a>
            )}
            {(listing.address || listing.city) && (
              <a
                href={buildGoogleMapsUrl(listing)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-line px-4 py-2.5 text-sm font-medium text-navy hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                Directions
              </a>
            )}
          </div>

          {/* Address */}
          {(listing.address || listing.city) && (
            <div className="mb-6 text-sm text-muted">
              {listing.address && <p>{listing.address}</p>}
              <p>
                {listing.city}, {listing.state}
                {listing.zip_code && ` ${listing.zip_code}`}
              </p>
            </div>
          )}

          {/* Description */}
          {listing.description && (
            <div className="mb-6">
              <h2 className="text-sm font-semibold text-navy uppercase tracking-wider mb-2">About</h2>
              <p className="text-sm text-navy/80 leading-relaxed whitespace-pre-line">{listing.description}</p>
            </div>
          )}

          {/* Details grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            {listing.hours && (
              <div className="rounded-lg border border-line p-4">
                <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">Hours</h3>
                <p className="text-sm text-navy whitespace-pre-line">{listing.hours}</p>
              </div>
            )}
            {listing.languages_spoken && listing.languages_spoken.length > 0 && (
              <div className="rounded-lg border border-line p-4">
                <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-1">Languages</h3>
                <p className="text-sm text-navy">{listing.languages_spoken.join(', ')}</p>
              </div>
            )}
            {listing.services_offered && listing.services_offered.length > 0 && (
              <div className="rounded-lg border border-line p-4 sm:col-span-2">
                <h3 className="text-xs font-semibold text-muted uppercase tracking-wider mb-2">Services</h3>
                <div className="flex flex-wrap gap-1.5">
                  {listing.services_offered.map((s, i) => (
                    <span key={i} className="inline-block px-2.5 py-1 text-xs rounded-full bg-paper text-navy border border-line">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Tags (filter out internal batch/ingest tags) */}
          {(() => {
            const visibleTags = (listing.tags || []).filter(
              (t) => !/^thin-|^batch-|^ingest-/.test(t)
            );
            return visibleTags.length > 0 ? (
              <div className="mb-6">
                <div className="flex flex-wrap gap-1.5">
                  {visibleTags.map((tag, i) => (
                    <span key={i} className="inline-block px-2.5 py-1 text-xs rounded-full bg-[var(--accent)]/10 text-[var(--accent)] font-medium">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null;
          })()}

          {/* Source / meta */}
          <div className="border-t border-line pt-4 flex items-center justify-between text-xs text-muted">
            <span>
              Listed {new Date(listing.first_seen_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
              {listing.last_verified_at && (
                <> &middot; Verified {new Date(listing.last_verified_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</>
              )}
            </span>
            {listing.source && listing.source_url && (
              <a href={listing.source_url} target="_blank" rel="noopener noreferrer" className="hover:text-[var(--accent)]">
                Source: {listing.source}
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Back links */}
      <div className="mt-6 flex gap-4 text-sm">
        <Link
          href={`/classifieds/${metroSlug}`}
          className="text-[var(--accent)] hover:underline"
        >
          &larr; Back to {metro.name}
        </Link>
        <Link
          href="/classifieds"
          className="text-muted hover:text-[var(--accent)]"
        >
          All Classifieds
        </Link>
      </div>
    </div>
  )
}

async function DetailPageInner({ params }: Props) {
  const { metro: metroSlug, id } = await params
  return <DetailContent metroSlug={metroSlug} id={id} />
}

export default function DetailPage(props: Props) {
  return (
    <div className="min-h-screen bg-paper">
      <Suspense fallback={<div className="py-24 text-center text-muted">Loading...</div>}>
        <DetailPageInner {...props} />
      </Suspense>
    </div>
  )
}
