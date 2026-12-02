'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'

interface Listing {
  id: string
  metro: string
  category: string
  subcategory: string | null
  business_name: string
  city: string
  state: string
  phone: string | null
  website: string | null
  description: string | null
  image_url: string | null
  logo_url: string | null
  tags: string[]
  verified: boolean
  first_seen_at: string
  price_range: string | null
}

interface Category {
  slug: string
  name: string
  icon: string
}

interface Props {
  listings: Listing[]
  categoryCounts: Record<string, number>
  categories: Category[]
  metroSlug: string
}

type SortMode = 'newest' | 'az'

function isNewListing(firstSeenAt: string): boolean {
  const sevenDaysAgo = new Date()
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
  return new Date(firstSeenAt) >= sevenDaysAgo
}

export default function ClassifiedsMetroBoard({
  listings,
  categoryCounts,
  categories,
  metroSlug,
}: Props) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [sort, setSort] = useState<SortMode>('newest')

  const filtered = useMemo(() => {
    let result = listings

    if (activeCategory) {
      result = result.filter((l) => l.category === activeCategory)
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      result = result.filter(
        (l) =>
          l.business_name.toLowerCase().includes(q) ||
          l.city.toLowerCase().includes(q) ||
          (l.description && l.description.toLowerCase().includes(q)) ||
          (l.tags && l.tags.some((t) => t.toLowerCase().includes(q)))
      )
    }

    if (sort === 'az') {
      result = [...result].sort((a, b) => a.business_name.localeCompare(b.business_name))
    }
    // newest is default from server

    return result
  }, [listings, activeCategory, searchQuery, sort])

  // Only show categories that have listings
  const activeCategories = categories.filter((c) => categoryCounts[c.slug])

  return (
    <div>
      {/* Search + sort bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 mb-6">
        <div className="relative flex-1">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in this metro..."
            className="w-full rounded-lg border border-line bg-white pl-10 pr-4 py-2.5 text-sm text-navy placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] transition-all"
          />
        </div>
        <div className="flex gap-1 rounded-lg border border-line bg-white p-1">
          <button
            onClick={() => setSort('newest')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              sort === 'newest'
                ? 'bg-[var(--accent)] text-white'
                : 'text-muted hover:text-navy'
            }`}
          >
            Newest
          </button>
          <button
            onClick={() => setSort('az')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              sort === 'az'
                ? 'bg-[var(--accent)] text-white'
                : 'text-muted hover:text-navy'
            }`}
          >
            A-Z
          </button>
        </div>
      </div>

      {/* Category chips */}
      {activeCategories.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => setActiveCategory(null)}
            className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
              !activeCategory
                ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                : 'bg-white text-muted border-line hover:border-[var(--accent)] hover:text-navy'
            }`}
          >
            All ({listings.length})
          </button>
          {activeCategories.map((cat) => (
            <button
              key={cat.slug}
              onClick={() => setActiveCategory(activeCategory === cat.slug ? null : cat.slug)}
              className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
                activeCategory === cat.slug
                  ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                  : 'bg-white text-muted border-line hover:border-[var(--accent)] hover:text-navy'
              }`}
            >
              {cat.icon} {cat.name} ({categoryCounts[cat.slug]})
            </button>
          ))}
        </div>
      )}

      {/* Results count */}
      <p className="text-xs text-muted mb-4">
        {filtered.length} result{filtered.length !== 1 ? 's' : ''}
        {activeCategory && ` in ${activeCategories.find((c) => c.slug === activeCategory)?.name || activeCategory}`}
        {searchQuery && ` matching "${searchQuery}"`}
      </p>

      {/* Listing cards */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((listing) => {
            const isNew = isNewListing(listing.first_seen_at)
            const cat = categories.find((c) => c.slug === listing.category)

            return (
              <Link
                key={listing.id}
                href={`/classifieds/${metroSlug}/${listing.id}`}
                className="group rounded-xl border border-line bg-white overflow-hidden hover:shadow-lg hover:border-[var(--accent)] transition-all"
              >
                {/* Image or color band */}
                {listing.image_url ? (
                  <div className="relative h-36 bg-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={listing.image_url}
                      alt={listing.business_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {(isNew || listing.verified) && (
                      <div className="absolute top-2 left-2 flex gap-1">
                        {listing.verified && (
                          <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-blue-600/90 text-white backdrop-blur-sm">
                            Verified
                          </span>
                        )}
                        {isNew && (
                          <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-green-600/90 text-white backdrop-blur-sm">
                            New
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-2 bg-gradient-to-r from-[var(--accent)] to-[var(--accent)]/60" />
                )}

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-navy text-sm group-hover:text-[var(--accent)] transition-colors truncate">
                        {listing.business_name}
                      </h3>
                      <p className="text-xs text-muted mt-0.5">
                        {listing.city}, {listing.state}
                        {listing.price_range && <> &middot; {listing.price_range}</>}
                      </p>
                    </div>
                    {!listing.image_url && (isNew || listing.verified) && (
                      <div className="flex gap-1 flex-shrink-0">
                        {listing.verified && (
                          <span className="px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider rounded-full bg-blue-100 text-blue-700">
                            Verified
                          </span>
                        )}
                        {isNew && (
                          <span className="px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider rounded-full bg-green-100 text-green-700">
                            New
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {cat && (
                    <p className="text-xs text-muted mt-1.5">
                      {cat.icon} {cat.name}
                      {listing.subcategory && <> &middot; {listing.subcategory}</>}
                    </p>
                  )}

                  {listing.description && (
                    <p className="text-xs text-navy/70 mt-2 line-clamp-2 leading-relaxed">
                      {listing.description}
                    </p>
                  )}

                  {listing.tags && listing.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {listing.tags.slice(0, 3).map((tag, i) => (
                        <span
                          key={i}
                          className="inline-block px-2 py-0.5 text-[10px] rounded-full bg-paper text-muted border border-line"
                        >
                          {tag}
                        </span>
                      ))}
                      {listing.tags.length > 3 && (
                        <span className="text-[10px] text-muted">+{listing.tags.length - 3}</span>
                      )}
                    </div>
                  )}

                  {/* Contact shortcuts */}
                  <div className="flex gap-3 mt-3 pt-3 border-t border-line">
                    {listing.phone && (
                      <span className="text-xs text-muted flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                        </svg>
                        Call
                      </span>
                    )}
                    {listing.website && (
                      <span className="text-xs text-muted flex items-center gap-1">
                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
                        </svg>
                        Web
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-line bg-white py-12 text-center">
          <p className="text-muted text-sm">No listings match your filters.</p>
        </div>
      )}
    </div>
  )
}
