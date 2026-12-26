'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { stripPipelineTags } from '@/data/classifieds'
import Link from 'next/link'
import { Search, Loader2, X, MapPin, BadgeCheck } from 'lucide-react'

interface SearchResult {
  type: string
  id: string
  title: string
  description: string
  url: string
  category: string
  metro: string
  image_url: string
  metadata: Record<string, unknown> | null
  score: number
}

interface Props {
  placeholder?: string
  size?: 'default' | 'large'
  initialQuery?: string
}

export default function ClassifiedsSearch({
  placeholder = 'Search businesses across all metros...',
  size = 'default',
  initialQuery = '',
}: Props) {
  const searchParams = useSearchParams()
  const urlQuery = searchParams.get('q') || ''
  const [query, setQuery] = useState(initialQuery || urlQuery)
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const router = useRouter()
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null)
  const abortRef = useRef<AbortController | null>(null)

  const doSearch = useCallback(async (q: string) => {
    const trimmed = q.trim()
    if (!trimmed) {
      setResults([])
      setSearched(false)
      return
    }

    // Cancel any in-flight request
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setLoading(true)
    setSearched(true)

    try {
      const params = new URLSearchParams({
        q: trimmed,
        type: 'classified',
        limit: '40',
      })
      const res = await fetch(`/api/v1/search?${params}`, {
        signal: controller.signal,
      })
      const json = await res.json()
      if (!controller.signal.aborted) {
        setResults(json.data || [])
      }
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setResults([])
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoading(false)
      }
    }
  }, [])

  // Fire search on initial query from URL
  useEffect(() => {
    const q = initialQuery || urlQuery
    if (q) {
      setQuery(q)
      doSearch(q)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // Debounced search on query change
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => {
      doSearch(query)
      // Update URL without navigation
      const url = query.trim()
        ? `/classifieds?q=${encodeURIComponent(query.trim())}`
        : '/classifieds'
      router.replace(url, { scroll: false })
    }, 350)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [query]) // eslint-disable-line react-hooks/exhaustive-deps

  const clearSearch = () => {
    setQuery('')
    setResults([])
    setSearched(false)
    router.replace('/classifieds', { scroll: false })
  }

  const isLarge = size === 'large'

  return (
    <div className={`${isLarge ? 'mb-12' : 'mb-8'} max-w-3xl mx-auto`}>
      <div className={`relative group ${isLarge ? 'shadow-lg shadow-[var(--accent)]/5' : 'shadow-sm'} rounded-2xl transition-shadow hover:shadow-xl hover:shadow-[var(--accent)]/10`}>
        {loading ? (
          <Loader2
            className={`absolute ${isLarge ? 'left-5 w-6 h-6' : 'left-4 w-5 h-5'} top-1/2 -translate-y-1/2 text-[var(--accent)] pointer-events-none animate-spin`}
          />
        ) : (
          <Search
            className={`absolute ${isLarge ? 'left-5 w-6 h-6' : 'left-4 w-5 h-5'} top-1/2 -translate-y-1/2 text-muted/50 pointer-events-none group-focus-within:text-[var(--accent)] transition-colors`}
          />
        )}
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-2xl border-2 border-line bg-white ${
            isLarge ? 'pl-14 pr-32 py-5 text-base' : 'pl-12 pr-28 py-3.5 text-sm'
          } text-navy placeholder:text-muted/50 focus:outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10 transition-all`}
        />
        {query && (
          <button
            type="button"
            onClick={clearSearch}
            className={`absolute ${isLarge ? 'right-4' : 'right-3'} top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-muted/50 hover:text-navy hover:bg-gray-100 transition-colors`}
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Search results */}
      {searched && !loading && (
        <div className="mt-6">
          {results.length > 0 ? (
            <>
              <p className="text-sm font-medium text-navy/70 mb-4">
                <span className="text-navy font-bold">{results.length}</span> result{results.length !== 1 ? 's' : ''} for &ldquo;{query.trim()}&rdquo;
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {results.map((r) => (
                  <Link
                    key={r.id}
                    href={r.url || `/classifieds/${r.metro}/${r.id}`}
                    className="group/card rounded-2xl border-2 border-line bg-white p-5 hover:shadow-lg hover:shadow-[var(--accent)]/5 hover:border-[var(--accent)]/30 transition-all duration-300"
                  >
                    <div className="flex items-center gap-1.5 mb-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <BadgeCheck className="w-2.5 h-2.5" />
                        Verified
                      </span>
                      {r.category && (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-[var(--accent)]/5 text-[var(--accent)] border border-[var(--accent)]/10">
                          {r.category}
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-navy text-sm group-hover/card:text-[var(--accent)] transition-colors">
                      {r.title}
                    </h3>
                    {r.description && (
                      <p className="text-xs text-navy/60 mt-1.5 line-clamp-2 leading-relaxed">
                        {stripPipelineTags(r.description)}
                      </p>
                    )}
                    {r.metro && (
                      <div className="flex items-center gap-1 mt-2 text-xs text-navy/50">
                        <MapPin className="w-3 h-3" />
                        <span>{r.metro}</span>
                      </div>
                    )}
                  </Link>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-2xl border-2 border-dashed border-line bg-white py-10 text-center">
              <Search className="w-7 h-7 text-muted/30 mx-auto mb-3" />
              <p className="text-navy font-semibold text-sm">No businesses found for &ldquo;{query.trim()}&rdquo;</p>
              <p className="text-xs text-muted mt-1">Try a different search term or browse by metro/category below</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
