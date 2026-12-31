'use client';

import { useState, useEffect, useCallback, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { Search, ArrowRight, X, Sparkles, Loader2 } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  Types                                                                    */
/* ═══════════════════════════════════════════════════════════════════════════ */

interface SearchResult {
  type: string;
  id: string;
  title: string;
  description: string;
  url: string;
  category: string;
  metro: string;
  image_url: string;
  metadata: Record<string, unknown> | null;
  score: number;
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  Section styles — consistent with Jayoti design tokens                    */
/* ═══════════════════════════════════════════════════════════════════════════ */

const TYPE_LABELS: Record<string, string> = {
  tool: 'Tools',
  calculator: 'Calculators',
  guide: 'Guides',
  event: 'Events',
  classified: 'Local',
  internship: 'Careers',
  deal: 'Deals',
  travel: 'Travel',
};

const TYPE_STYLES: Record<string, { bg: string; text: string; border: string }> = {
  tool:        { bg: '#FDE8EF', text: 'var(--primary)', border: '#E9C1D2' },
  calculator:  { bg: '#E8F0FD', text: '#1C4580', border: '#B8CCE9' },
  guide:       { bg: '#E8F5E9', text: '#2E7D32', border: '#A5D6A7' },
  event:       { bg: '#E8FDF0', text: '#1C8045', border: '#B8E9C1' },
  classified:  { bg: '#FFF3E0', text: '#E65100', border: '#FFCC80' },
  internship:  { bg: '#E3F2FD', text: '#1565C0', border: '#90CAF9' },
  deal:        { bg: '#F5FDE8', text: '#5C801C', border: '#D2E9B8' },
  travel:      { bg: '#FDE8E8', text: '#801C1C', border: '#E9B8B8' },
};

const DEFAULT_STYLE = { bg: 'var(--tint)', text: 'var(--primary)', border: 'var(--line)' };

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  Search component                                                         */
/* ═══════════════════════════════════════════════════════════════════════════ */

export default function SearchPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-paper text-ink flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" />
      </div>
    }>
      <SearchPageInner />
    </Suspense>
  );
}

function SearchPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const abortRef = useRef<AbortController>(undefined);
  const internalNavRef = useRef(false);

  const initialQuery = searchParams.get('q') || '';
  const [inputValue, setInputValue] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(!!initialQuery);

  /* ── Fetch from API ── */
  const fetchResults = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    // Cancel previous in-flight request
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setLoading(true);
    try {
      const res = await fetch(`/api/v1/search?q=${encodeURIComponent(q.trim())}&limit=40`, {
        signal: controller.signal,
      });
      if (!res.ok) throw new Error('Search failed');
      const json = await res.json();
      if (!controller.signal.aborted) {
        setResults(json.data || []);
      }
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return;
      if (!controller.signal.aborted) {
        setResults([]);
      }
    } finally {
      if (!controller.signal.aborted) setLoading(false);
    }
  }, []);

  /* ── Debounced search trigger ── */
  const handleSearch = useCallback((value: string) => {
    setInputValue(value);
    clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      const trimmed = value.trim();
      setActiveQuery(trimmed);
      internalNavRef.current = true;
      if (trimmed) {
        router.replace(`/search?q=${encodeURIComponent(trimmed)}`, { scroll: false });
      } else {
        router.replace('/search', { scroll: false });
      }
      fetchResults(trimmed);
    }, 300);
  }, [router, fetchResults]);

  /* Sync URL param changes (only from external navigation, not our own updates) */
  useEffect(() => {
    if (internalNavRef.current) {
      internalNavRef.current = false;
      return;
    }
    const q = searchParams.get('q') || '';
    setInputValue(q);
    setActiveQuery(q);
    if (q) fetchResults(q);
  }, [searchParams, fetchResults]);

  /* Auto-focus on mount */
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  /* Cleanup on unmount */
  useEffect(() => {
    return () => {
      clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clearTimeout(debounceRef.current);
    const trimmed = inputValue.trim();
    setActiveQuery(trimmed);
    internalNavRef.current = true;
    if (trimmed) {
      router.replace(`/search?q=${encodeURIComponent(trimmed)}`, { scroll: false });
    } else {
      router.replace('/search', { scroll: false });
    }
    fetchResults(trimmed);
  };

  /* ── Group results by type ── */
  const grouped = groupByType(results);

  /* ── Popular searches ── */
  const POPULAR = ['PDF tools', 'OCI passport', 'BMI calculator', 'world clock', 'ISS tracker', 'rent or buy', 'Indian groceries', 'internships'];

  return (
    <div className="min-h-screen bg-paper text-ink">
      {/* ── Hero / Search Bar ── */}
      <div className="border-b border-line" style={{ background: 'linear-gradient(180deg, var(--tint) 0%, var(--paper) 100%)' }}>
        <div className="mx-auto max-w-[800px] px-6 py-12 sm:py-16">
          <h1 className="text-center text-[32px] sm:text-[40px] font-[850] leading-[1.1] mb-2" style={{ letterSpacing: '-1.4px', color: 'var(--ink)' }}>
            Search <span style={{ color: 'var(--primary)' }}>Everything</span>
          </h1>
          <p className="text-center text-[14px] text-muted mb-8">
            Search across tools, calculators, events, deals, guides, and more
          </p>

          <form onSubmit={handleSubmit} className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder="Search tools, calculators, travel, facts..."
              className="w-full pl-12 pr-12 py-4 rounded-2xl border border-line bg-white text-[16px] outline-none focus:ring-2 focus:ring-[var(--focus-ring)] focus:border-transparent shadow-sm transition-shadow focus:shadow-md"
              aria-label="Search the site"
            />
            {inputValue && (
              <button
                type="button"
                onClick={() => handleSearch('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[var(--line)] hover:bg-[#D4C5CC] flex items-center justify-center transition-colors"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5 text-muted" />
              </button>
            )}
          </form>

          {/* Popular searches */}
          {!activeQuery && (
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
              <span className="text-xs text-muted font-medium mr-1">Popular:</span>
              {POPULAR.map((term) => (
                <button
                  key={term}
                  onClick={() => handleSearch(term)}
                  className="px-3 py-1.5 rounded-full bg-white border border-line text-xs font-medium text-ink hover:border-[var(--focus-ring)] hover:text-[var(--primary)] transition-colors"
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Results ── */}
      <main className="mx-auto max-w-[800px] px-6 py-8 pb-20">
        {/* Loading indicator */}
        {loading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-[var(--primary)]" />
            <span className="ml-3 text-sm text-muted">Searching...</span>
          </div>
        )}

        {/* Result count */}
        {!loading && activeQuery && (
          <div className="mb-6 flex items-center justify-between">
            <p className="text-sm text-muted">
              <span className="font-semibold text-ink">{results.length}</span>{' '}
              {results.length === 1 ? 'result' : 'results'} for{' '}
              <span className="font-semibold text-[var(--primary)]">&ldquo;{activeQuery}&rdquo;</span>
            </p>
            {grouped.length > 1 && (
              <p className="text-xs text-muted">
                across {grouped.length} sections
              </p>
            )}
          </div>
        )}

        {/* No results */}
        {!loading && activeQuery && results.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-full bg-[var(--tint)] flex items-center justify-center mx-auto mb-4">
              <Search className="w-7 h-7 text-[var(--primary)]" />
            </div>
            <h2 className="text-xl font-bold mb-2">No results found</h2>
            <p className="text-sm text-muted max-w-md mx-auto mb-6">
              We couldn&apos;t find anything matching &ldquo;{activeQuery}&rdquo;. Try different keywords or browse our popular sections below.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {[
                { label: 'Tools', href: '/tools' },
                { label: 'Calculators', href: '/calc' },
                { label: 'Time & Space', href: '/time' },
                { label: 'Travel', href: '/travel' },
                { label: 'Guides', href: '/life' },
                { label: 'Classifieds', href: '/classifieds' },
                { label: 'Deals', href: '/deals' },
                { label: 'Careers', href: '/internships' },
                { label: 'Facts', href: '/facts' },
              ].map((section) => (
                <Link
                  key={section.label}
                  href={section.href}
                  className="px-4 py-2 rounded-lg border border-line text-sm font-medium hover:border-[var(--focus-ring)] hover:text-[var(--primary)] transition-colors"
                >
                  {section.label}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Browse links for sections not represented in results */}
        {!loading && activeQuery && results.length > 0 && (() => {
          const resultTypes = new Set(results.map(r => r.type));
          const ALL_SECTIONS = [
            { type: 'tool', title: 'Tools', href: '/tools' },
            { type: 'calculator', title: 'Calculators', href: '/calc' },
            { type: 'guide', title: 'Guides', href: '/life' },
            { type: 'travel', title: 'Travel', href: '/travel' },
            { type: 'classified', title: 'Classifieds', href: '/classifieds' },
            { type: 'internship', title: 'Careers', href: '/internships' },
            { type: 'deal', title: 'Deals', href: '/deals' },
            { type: 'event', title: 'Events', href: 'https://indianprograms.com' },
          ];
          const missing = ALL_SECTIONS.filter(s => !resultTypes.has(s.type));
          if (missing.length === 0) return null;
          return (
            <div className="mb-8 p-4 rounded-xl border border-line bg-[var(--tint)]">
              <p className="text-xs text-muted mb-2 font-medium">Not finding what you need? Browse more sections:</p>
              <div className="flex flex-wrap gap-2">
                {missing.map(s => (
                  <Link
                    key={s.type}
                    href={s.href}
                    className="px-3 py-1.5 rounded-full bg-white border border-line text-xs font-medium text-ink hover:border-[var(--focus-ring)] hover:text-[var(--primary)] transition-colors"
                  >
                    Browse {s.title}
                  </Link>
                ))}
              </div>
            </div>
          );
        })()}

        {/* Grouped results */}
        {!loading && grouped.map(([typeKey, items]) => {
          const style = TYPE_STYLES[typeKey] || DEFAULT_STYLE;
          const label = TYPE_LABELS[typeKey] || typeKey.charAt(0).toUpperCase() + typeKey.slice(1);

          return (
            <div key={typeKey} className="mb-8">
              {/* Section heading */}
              <div className="flex items-center gap-3 mb-3">
                <span
                  className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
                  style={{ background: style.bg, color: style.text, border: `1px solid ${style.border}` }}
                >
                  {label}
                </span>
                <span className="text-xs text-muted">{items.length} {items.length === 1 ? 'result' : 'results'}</span>
              </div>

              {/* Result cards */}
              <div className="space-y-2">
                {items.map((item) => (
                  <Link
                    key={`${item.type}-${item.id}`}
                    href={item.url}
                    className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-white px-5 py-4 hover:border-[var(--focus-ring)] hover:shadow-md transition-all"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h3 className="font-semibold text-ink group-hover:text-[var(--primary)] transition-colors truncate">
                          <HighlightMatch text={item.title} query={activeQuery} />
                        </h3>
                      </div>
                      <p className="text-xs text-muted truncate">
                        <HighlightMatch text={item.description} query={activeQuery} />
                      </p>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0 text-muted group-hover:text-[var(--primary)] transition-colors" />
                  </Link>
                ))}
              </div>
            </div>
          );
        })}

        {/* Empty state — show sections grid */}
        {!activeQuery && !loading && (
          <div>
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="w-4 h-4 text-[var(--primary)]" />
              <h2 className="text-lg font-bold">Browse Sections</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { title: 'Tools', desc: 'Free browser-based utilities', href: '/tools', type: 'tool' },
                { title: 'Calculators', desc: 'Converters & calculators', href: '/calc', type: 'calculator' },
                { title: 'Events', desc: 'Upcoming community events', href: 'https://indianprograms.com', type: 'event' },
                { title: 'Deals', desc: 'Tech deals & discounts', href: '/deals', type: 'deal' },
                { title: 'Travel', desc: 'Destinations, guides & planning', href: '/travel', type: 'travel' },
                { title: 'Guides', desc: 'Life in America resources', href: '/life', type: 'guide' },
                { title: 'Local', desc: 'Indian businesses near you', href: '/classifieds', type: 'classified' },
                { title: 'Careers', desc: 'Internships & opportunities', href: '/internships', type: 'internship' },
              ].map((s) => {
                const style = TYPE_STYLES[s.type] || DEFAULT_STYLE;
                return (
                  <Link
                    key={s.title}
                    href={s.href}
                    className="group flex items-center gap-4 rounded-xl border border-line bg-white px-5 py-4 hover:border-[var(--focus-ring)] hover:shadow-md transition-all"
                  >
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                      style={{ background: style.bg }}
                    >
                      <Search className="w-4 h-4" style={{ color: style.text }} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-ink group-hover:text-[var(--primary)] transition-colors">{s.title}</h3>
                      <p className="text-xs text-muted">{s.desc}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 shrink-0 text-muted group-hover:text-[var(--primary)] transition-colors ml-auto" />
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  Group results by source_type                                             */
/* ═══════════════════════════════════════════════════════════════════════════ */

function groupByType(results: SearchResult[]): [string, SearchResult[]][] {
  const map = new Map<string, SearchResult[]>();
  for (const r of results) {
    const existing = map.get(r.type) || [];
    existing.push(r);
    map.set(r.type, existing);
  }
  return Array.from(map.entries());
}

/* ═══════════════════════════════════════════════════════════════════════════ */
/*  Highlight matching text                                                  */
/* ═══════════════════════════════════════════════════════════════════════════ */

function HighlightMatch({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;

  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const escaped = terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) => {
        const isMatch = terms.some(t => part.toLowerCase() === t);
        return isMatch ? (
          <mark key={i} className="bg-[#FDE8EF] text-[var(--primary)] rounded-sm px-0.5 font-semibold" style={{ textDecoration: 'none' }}>
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        );
      })}
    </>
  );
}
