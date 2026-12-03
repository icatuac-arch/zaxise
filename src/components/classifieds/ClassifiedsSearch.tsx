'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Search } from 'lucide-react'

interface Props {
  placeholder?: string
  size?: 'default' | 'large'
}

export default function ClassifiedsSearch({
  placeholder = 'Search businesses across all metros...',
  size = 'default',
}: Props) {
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

  const isLarge = size === 'large'

  return (
    <form onSubmit={handleSearch} className={`${isLarge ? 'mb-12' : 'mb-8'} max-w-3xl mx-auto`}>
      <div className={`relative group ${isLarge ? 'shadow-lg shadow-[var(--accent)]/5' : 'shadow-sm'} rounded-2xl transition-shadow hover:shadow-xl hover:shadow-[var(--accent)]/10`}>
        <Search
          className={`absolute ${isLarge ? 'left-5 w-6 h-6' : 'left-4 w-5 h-5'} top-1/2 -translate-y-1/2 text-muted/50 pointer-events-none group-focus-within:text-[var(--accent)] transition-colors`}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-2xl border-2 border-line bg-white ${
            isLarge ? 'pl-14 pr-32 py-5 text-base' : 'pl-12 pr-28 py-3.5 text-sm'
          } text-navy placeholder:text-muted/50 focus:outline-none focus:border-[var(--accent)] focus:ring-4 focus:ring-[var(--accent)]/10 transition-all`}
        />
        <button
          type="submit"
          className={`absolute right-2.5 top-1/2 -translate-y-1/2 rounded-xl bg-[var(--accent)] ${
            isLarge ? 'px-6 py-3 text-sm' : 'px-5 py-2.5 text-sm'
          } font-semibold text-white hover:bg-[var(--accent)]/90 active:scale-[0.97] transition-all shadow-sm`}
        >
          Search
        </button>
      </div>
    </form>
  )
}
