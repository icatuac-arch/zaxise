'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'

export default function ClassifiedsSearch() {
  const [query, setQuery] = useState('')
  const router = useRouter()

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault()
      const q = query.trim()
      if (!q) return
      router.push(`/classifieds?q=${encodeURIComponent(q)}`)
    },
    [query, router]
  )

  return (
    <form onSubmit={handleSearch} className="mb-10 max-w-2xl mx-auto">
      <div className="relative">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search businesses, cities, services..."
          className="w-full rounded-xl border border-line bg-white pl-12 pr-24 py-3.5 text-sm text-navy placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] transition-all"
        />
        <button
          type="submit"
          className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 transition-opacity"
        >
          Search
        </button>
      </div>
    </form>
  )
}
