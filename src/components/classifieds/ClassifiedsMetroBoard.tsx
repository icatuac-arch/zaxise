'use client'

import { useState, useMemo } from 'react'
import { stripPipelineTags } from '@/data/classifieds'
import Link from 'next/link'
import {
  Search,
  BadgeCheck,
  Sparkle,
  Phone,
  Globe,
  ArrowUpDown,
  MapPin,
  MessageCircleQuestion,
  ShieldCheck,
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
  Languages as LanguagesIcon,
} from 'lucide-react'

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
  languages_spoken?: string[]
}

interface Category {
  slug: string
  name: string
  icon: string
  description: string
}

interface Props {
  listings: Listing[]
  categoryCounts: Record<string, number>
  categories: Category[]
  metroSlug: string
  metroName: string
}

type SortMode = 'newest' | 'az'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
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

function getCategoryIcon(iconName: string) {
  return ICON_MAP[iconName] || Briefcase
}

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
  metroName,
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
          (l.subcategory && l.subcategory.toLowerCase().includes(q)) ||
          (l.tags && l.tags.some((t) => t.toLowerCase().includes(q)))
      )
    }

    if (sort === 'az') {
      result = [...result].sort((a, b) => a.business_name.localeCompare(b.business_name))
    }

    return result
  }, [listings, activeCategory, searchQuery, sort])

  const activeCategories = categories.filter((c) => categoryCounts[c.slug])

  return (
    <div>
      {/* Trust strip */}
      <div className="mb-8 flex items-center justify-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3">
        <ShieldCheck className="w-5 h-5 text-emerald-600 flex-shrink-0" />
        <p className="text-sm text-emerald-800 font-medium">
          Every listing verified by a real person — no scraping, no paid placement
        </p>
      </div>

      {/* Search bar */}
      <div className="mb-6">
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted/50 pointer-events-none group-focus-within:text-[var(--accent)] transition-colors" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search businesses in ${metroName}...`}
            className="w-full rounded-xl border-2 border-line bg-white pl-12 pr-4 py-3.5 text-sm text-navy placeholder:text-muted/50 focus:outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10 transition-all shadow-sm"
          />
        </div>
      </div>

      {/* Category chips + sort */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full border-2 transition-all ${
              !activeCategory
                ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm'
                : 'bg-white text-navy/70 border-line hover:border-[var(--accent)]/40 hover:text-navy'
            }`}
          >
            All ({listings.length})
          </button>
          {activeCategories.map((cat) => {
            const Icon = getCategoryIcon(cat.icon)
            return (
              <button
                key={cat.slug}
                onClick={() => setActiveCategory(activeCategory === cat.slug ? null : cat.slug)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-full border-2 transition-all ${
                  activeCategory === cat.slug
                    ? 'bg-[var(--accent)] text-white border-[var(--accent)] shadow-sm'
                    : 'bg-white text-navy/70 border-line hover:border-[var(--accent)]/40 hover:text-navy'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cat.name} ({categoryCounts[cat.slug]})
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-1.5 rounded-lg border-2 border-line bg-white p-1 flex-shrink-0">
          <ArrowUpDown className="w-3.5 h-3.5 text-muted ml-2" />
          <button
            onClick={() => setSort('newest')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              sort === 'newest'
                ? 'bg-[var(--accent)] text-white shadow-sm'
                : 'text-muted hover:text-navy'
            }`}
          >
            Newest
          </button>
          <button
            onClick={() => setSort('az')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              sort === 'az'
                ? 'bg-[var(--accent)] text-white shadow-sm'
                : 'text-muted hover:text-navy'
            }`}
          >
            A-Z
          </button>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm font-medium text-navy/70">
          <span className="text-navy font-bold">{filtered.length}</span> verified Indian business{filtered.length !== 1 ? 'es' : ''}
          {activeCategory ? ` in ${activeCategories.find((c) => c.slug === activeCategory)?.name || activeCategory}` : ''}
          {searchQuery && ` matching "${searchQuery}"`}
          {' '}in {metroName}
        </p>
      </div>

      {/* Listing cards */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((listing) => {
            const isNew = isNewListing(listing.first_seen_at)
            const cat = categories.find((c) => c.slug === listing.category)
            const CatIcon = cat ? getCategoryIcon(cat.icon) : Briefcase

            return (
              <div
                key={listing.id}
                className="group rounded-2xl border-2 border-line bg-white overflow-hidden hover:shadow-xl hover:shadow-[var(--accent)]/5 hover:border-[var(--accent)]/30 transition-all duration-300"
              >
                {/* Top color accent */}
                {listing.image_url ? (
                  <div className="relative h-40 bg-gray-100 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={listing.image_url}
                      alt={listing.business_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
                    <div className="absolute top-3 left-3 flex gap-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-500 text-white shadow-sm">
                        <BadgeCheck className="w-3 h-3" />
                        Verified
                      </span>
                      {isNew && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-500 text-white shadow-sm">
                          <Sparkle className="w-3 h-3" />
                          New
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="relative h-3 bg-gradient-to-r from-[var(--accent)] via-[var(--accent)]/70 to-[var(--accent)]/40" />
                )}

                <div className="p-5">
                  {/* Badges for non-image cards */}
                  {!listing.image_url && (
                    <div className="flex gap-1.5 mb-3">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <BadgeCheck className="w-3 h-3" />
                        Verified
                      </span>
                      {isNew && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                          <Sparkle className="w-3 h-3" />
                          New
                        </span>
                      )}
                    </div>
                  )}

                  {/* Business name */}
                  <Link
                    href={`/classifieds/${metroSlug}/${listing.id}`}
                    className="block"
                  >
                    <h3 className="font-bold text-navy text-base group-hover:text-[var(--accent)] transition-colors leading-tight">
                      {listing.business_name}
                    </h3>
                  </Link>

                  {/* Category + subcategory */}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold rounded-md bg-[var(--accent)]/5 text-[var(--accent)] border border-[var(--accent)]/10">
                      <CatIcon className="w-3 h-3" />
                      {cat?.name || listing.category}
                    </span>
                    {listing.subcategory && (
                      <span className="text-[11px] text-muted font-medium">
                        {listing.subcategory}
                      </span>
                    )}
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-1 mt-2 text-xs text-navy/60">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>{listing.city}, {listing.state}</span>
                  </div>

                  {/* Description */}
                  {listing.description && (
                    <p className="text-xs text-navy/60 mt-3 line-clamp-2 leading-relaxed">
                      {stripPipelineTags(listing.description)}
                    </p>
                  )}

                  {/* Languages */}
                  {listing.languages_spoken && listing.languages_spoken.length > 0 && (
                    <div className="flex items-center gap-1.5 mt-2.5">
                      <LanguagesIcon className="w-3.5 h-3.5 text-muted" />
                      <span className="text-[11px] text-muted">
                        {listing.languages_spoken.slice(0, 3).join(', ')}
                        {listing.languages_spoken.length > 3 && ` +${listing.languages_spoken.length - 3}`}
                      </span>
                    </div>
                  )}

                  {/* Tags */}
                  {listing.tags && listing.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-3">
                      {listing.tags.slice(0, 3).map((tag, i) => (
                        <span
                          key={i}
                          className="inline-block px-2 py-0.5 text-[10px] font-medium rounded-full bg-gray-50 text-muted border border-gray-100"
                        >
                          {tag}
                        </span>
                      ))}
                      {listing.tags.length > 3 && (
                        <span className="text-[10px] text-muted self-center">+{listing.tags.length - 3}</span>
                      )}
                    </div>
                  )}

                  {/* Contact row */}
                  <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
                    {listing.phone && (
                      <a
                        href={`tel:${listing.phone}`}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[var(--accent)]/5 text-[var(--accent)] hover:bg-[var(--accent)]/10 transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Call
                      </a>
                    )}
                    {listing.website && (
                      <a
                        href={listing.website.startsWith('http') ? listing.website : `https://${listing.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-navy/5 text-navy/70 hover:bg-navy/10 transition-colors"
                      >
                        <Globe className="w-3.5 h-3.5" />
                        Website
                      </a>
                    )}
                    <Link
                      href={`/classifieds/${metroSlug}/${listing.id}`}
                      className="ml-auto text-xs font-semibold text-[var(--accent)] hover:underline"
                    >
                      Details
                    </Link>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border-2 border-dashed border-line bg-white py-16 text-center">
          <div className="mx-auto w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center mb-4">
            <Search className="w-7 h-7 text-muted/40" />
          </div>
          <p className="text-navy font-semibold">
            {activeCategory
              ? `No ${activeCategories.find((c) => c.slug === activeCategory)?.name || activeCategory} listings in ${metroName} yet`
              : 'No listings match your filters'
            }
          </p>
          <p className="text-sm text-muted mt-1">Try a different search or category</p>
        </div>
      )}

      {/* Can't find it CTA */}
      <div className="mt-10 rounded-2xl bg-gradient-to-br from-[var(--accent)]/5 via-white to-amber-50/50 border-2 border-[var(--accent)]/15 p-8 text-center">
        <div className="mx-auto w-14 h-14 rounded-2xl bg-[var(--accent)]/10 flex items-center justify-center mb-4">
          <MessageCircleQuestion className="w-7 h-7 text-[var(--accent)]" />
        </div>
        <h3 className="text-lg font-bold text-navy">Can&apos;t find what you&apos;re looking for?</h3>
        <p className="text-sm text-muted mt-1 max-w-md mx-auto">
          Tell us what you need and we&apos;ll find it for you. We&apos;re constantly adding new verified businesses.
        </p>
        <Link
          href="/contact"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--accent)]/90 active:scale-[0.97] transition-all shadow-sm"
        >
          Ask Us
        </Link>
      </div>
    </div>
  )
}
