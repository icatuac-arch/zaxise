'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { getCategoryMeta } from '@/data/facts/categories'

/* ── Types ── */

interface Fact {
  id: string
  category: string
  text: string
  source: { name: string; url: string }
  tags: string[]
  difficulty: 'easy' | 'medium' | 'hard'
  publishedAt: string
}

interface CategoryCounts {
  categories: string[]
  counts: Record<string, number>
}

/* ── Sub-page directory ── */

const SUB_PAGES = [
  { href: '/facts/challenge', label: 'Challenge', desc: 'Timed quiz — beat the clock', icon: 'Zap' },
  { href: '/facts/learn',    label: 'Learn',     desc: 'Guided learning paths',       icon: 'GraduationCap' },
  { href: '/facts/quiz',     label: 'Quiz',      desc: 'Test your knowledge',         icon: 'HelpCircle' },
  { href: '/facts/browse',   label: 'Browse',    desc: 'Search the full catalogue',   icon: 'Search' },
  { href: '/facts/explore',  label: 'Explore',   desc: 'Discover by theme',           icon: 'Compass' },
  { href: '/facts/daily',    label: 'Daily',     desc: 'A new fact every day',        icon: 'Calendar' },
  { href: '/facts/collections', label: 'Collections', desc: 'Curated fact sets',      icon: 'Layers' },
  { href: '/facts/stats',    label: 'Stats',     desc: 'Your reading stats',          icon: 'BarChart3' },
  { href: '/facts/chains',   label: 'Chains',    desc: 'Connected fact chains',       icon: 'Link2' },
  { href: '/facts/compare',  label: 'Compare',   desc: 'Higher or lower game',        icon: 'Scale' },
  { href: '/facts/map',      label: 'Map',       desc: 'Facts on a world map',        icon: 'Globe' },
] as const

/* ── Main component ── */

export default function FactsHome() {
  const [heroFact, setHeroFact] = useState<Fact | null>(null)
  const [categoryCounts, setCategoryCounts] = useState<CategoryCounts | null>(null)
  const [mounted, setMounted] = useState(false)

  /* ── Fetch data ── */

  const fetchRandom = useCallback(async () => {
    let retries = 3
    while (retries > 0) {
      try {
        const res = await fetch('/api/facts?random=true')
        const data = await res.json()
        if (data.fact && data.fact.text && data.fact.text.trim()) {
          setHeroFact(data.fact)
          return
        }
      } catch { /* silent */ }
      retries--
    }
  }, [])

  const fetchCounts = useCallback(async () => {
    try {
      const res = await fetch('/api/facts?counts=true')
      const data: CategoryCounts = await res.json()
      setCategoryCounts(data)
    } catch { /* silent */ }
  }, [])

  useEffect(() => {
    setMounted(true)
    fetchRandom()
    fetchCounts()
  }, [fetchRandom, fetchCounts])

  const totalFacts = categoryCounts
    ? Object.values(categoryCounts.counts).reduce((a, b) => a + b, 0)
    : null

  if (!mounted) {
    return (
      <div style={{ minHeight: '100vh', background: 'var(--dark)', color: 'white', padding: '80px 16px', textAlign: 'center' }}>
        <h1 style={{ fontSize: 'clamp(40px, 8vw, 80px)', fontWeight: 650, letterSpacing: '-1px', lineHeight: 1.05, margin: '0 0 16px' }}>
          Explore the world, <span style={{ color: 'var(--accent)' }}>one fact at a time</span>
        </h1>
        <p style={{ fontSize: 16, color: 'rgba(255,255,255,.65)', maxWidth: 520, margin: '0 auto' }}>42,000+ verified facts across 60+ categories.</p>
      </div>
    )
  }

  return (
    <div style={{ color: 'var(--ink)', fontFamily: 'system-ui, sans-serif' }}>

      {/* ═══════════════════════════════════════════════════════
          HERO
          ═══════════════════════════════════════════════════════ */}
      <section style={{
        position: 'relative',
        overflow: 'hidden',
        background: 'var(--dark)',
        color: '#fff',
        padding: '80px 24px 72px',
      }}>
        {/* subtle gradient overlay */}
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse 80% 60% at 50% 0%, var(--primary) 0%, transparent 70%)',
          opacity: 0.25,
          pointerEvents: 'none',
        }} />

        <div style={{ position: 'relative', maxWidth: 1512, margin: '0 auto', textAlign: 'center' }}>
          {/* count badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,.08)',
            border: '1px solid rgba(255,255,255,.12)',
            borderRadius: 999, padding: '6px 16px',
            fontSize: 13, fontWeight: 600, letterSpacing: '.02em',
            marginBottom: 24, color: 'rgba(255,255,255,.85)',
          }}>
            <span style={{ display: 'inline-block', width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)' }} />
            {totalFacts !== null ? `${totalFacts.toLocaleString()}+` : '40,000+'} verified facts
          </div>

          <h1 style={{
            fontSize: 'clamp(40px, 8vw, 80px)',
            fontWeight: 650,
            letterSpacing: '-1px',
            lineHeight: 1.05,
            margin: '0 0 16px',
          }}>
            Explore the world,{' '}
            <span style={{ color: 'var(--accent)' }}>one fact at a time</span>
          </h1>

          <p style={{
            fontSize: 'clamp(16px, 2.2vw, 22px)',
            color: 'rgba(255,255,255,.65)',
            maxWidth: 640,
            margin: '0 auto 40px',
            lineHeight: 1.5,
          }}>
            {categoryCounts?.categories.length ?? 41} categories spanning science, history,
            nature, culture, and everything in between.
          </p>

          {/* hero fact card */}
          {heroFact && (
            <div style={{
              maxWidth: 720,
              margin: '0 auto',
              background: 'rgba(255,255,255,.06)',
              border: '1px solid rgba(255,255,255,.1)',
              borderRadius: 18,
              padding: '32px 28px',
              textAlign: 'left',
              backdropFilter: 'blur(12px)',
              animation: 'fadeUp .5s ease both',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                <span style={{ fontSize: 28 }}>{getCategoryMeta(heroFact.category).emoji}</span>
                <span style={{
                  fontSize: 12, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' as const,
                  color: 'rgba(255,255,255,.55)',
                }}>
                  {heroFact.category}
                </span>
              </div>

              <p style={{
                fontSize: 'clamp(18px, 2.5vw, 24px)',
                fontWeight: 500,
                lineHeight: 1.55,
                margin: '0 0 20px',
                color: 'rgba(255,255,255,.92)',
              }}>
                {heroFact.text}
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' as const }}>
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,.4)' }}>
                  Source: {heroFact.source.name}
                </span>
                <button
                  onClick={fetchRandom}
                  style={{
                    marginLeft: 'auto',
                    background: 'var(--primary)',
                    color: '#fff',
                    border: 'none',
                    borderRadius: 10,
                    padding: '8px 18px',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'opacity .15s',
                  }}
                  onMouseEnter={e => (e.currentTarget.style.opacity = '.85')}
                  onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                >
                  Another fact
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          SUB-PAGES NAVIGATION
          ═══════════════════════════════════════════════════════ */}
      <section style={{ maxWidth: 1512, margin: '0 auto', padding: '40px 24px' }}>
        <h2 style={{
          fontSize: 'clamp(24px, 4vw, 36px)',
          fontWeight: 650,
          letterSpacing: '-1px',
          margin: '0 0 8px',
        }}>
          Ways to explore
        </h2>
        <p style={{ fontSize: 15, color: 'var(--muted)', margin: '0 0 28px', maxWidth: 480 }}>
          Choose your style — casual browsing, timed challenges, or guided learning paths.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
          gap: 14,
        }}>
          {SUB_PAGES.map(sp => (
            <Link
              key={sp.href}
              href={sp.href}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
                padding: '20px 18px',
                borderRadius: 14,
                border: '1px solid var(--line)',
                background: 'var(--surface)',
                textDecoration: 'none',
                color: 'var(--ink)',
                transition: 'border-color .15s, box-shadow .15s',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = 'var(--primary)'
                e.currentTarget.style.boxShadow = '0 2px 12px rgba(0,0,0,.06)'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'var(--line)'
                e.currentTarget.style.boxShadow = 'none'
              }}
            >
              <span style={{ fontSize: 16, fontWeight: 650 }}>{sp.label}</span>
              <span style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.4 }}>{sp.desc}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          CATEGORIES
          ═══════════════════════════════════════════════════════ */}
      {categoryCounts && (
        <section style={{ maxWidth: 1512, margin: '0 auto', padding: '0 24px 40px' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 28, flexWrap: 'wrap' as const }}>
            <h2 style={{
              fontSize: 'clamp(24px, 4vw, 36px)',
              fontWeight: 650,
              letterSpacing: '-1px',
              margin: 0,
            }}>
              Browse by category
            </h2>
            <span style={{
              fontSize: 13,
              color: 'var(--muted)',
              fontWeight: 500,
            }}>
              {categoryCounts.categories.length} categories
            </span>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
            gap: 14,
          }}>
            {categoryCounts.categories.map(cat => {
              const meta = getCategoryMeta(cat)
              const count = categoryCounts.counts[cat] || 0
              return (
                <Link
                  key={cat}
                  href={`/facts/browse?category=${encodeURIComponent(cat)}`}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 12,
                    padding: '18px 16px',
                    borderRadius: 14,
                    border: '1px solid var(--line)',
                    background: 'var(--surface)',
                    textDecoration: 'none',
                    color: 'var(--ink)',
                    transition: 'border-color .15s, box-shadow .15s, transform .15s',
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = meta.accent
                    e.currentTarget.style.boxShadow = `0 2px 14px ${meta.accent}18`
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = 'var(--line)'
                    e.currentTarget.style.boxShadow = 'none'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  <span style={{ fontSize: 28, lineHeight: 1, flexShrink: 0 }}>{meta.emoji}</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 650, lineHeight: 1.2, marginBottom: 2 }}>
                      {cat}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      {count.toLocaleString()} facts
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════
          STATS STRIP
          ═══════════════════════════════════════════════════════ */}
      <section style={{
        background: 'var(--tint)',
        borderTop: '1px solid var(--line)',
        borderBottom: '1px solid var(--line)',
        padding: '40px 24px',
      }}>
        <div style={{
          maxWidth: 960,
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
          gap: 24,
          textAlign: 'center',
        }}>
          {[
            { value: totalFacts !== null ? totalFacts.toLocaleString() + '+' : '...', label: 'Facts' },
            { value: String(categoryCounts?.categories.length ?? 41), label: 'Categories' },
            { value: 'Free', label: 'Always' },
            { value: '11', label: 'Ways to explore' },
          ].map(s => (
            <div key={s.label}>
              <div style={{
                fontSize: 'clamp(28px, 5vw, 42px)',
                fontWeight: 650,
                letterSpacing: '-1px',
                color: 'var(--ink)',
                lineHeight: 1.1,
              }}>
                {s.value}
              </div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4, fontWeight: 500 }}>
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════
          FOOTER CTA
          ═══════════════════════════════════════════════════════ */}
      <section style={{ maxWidth: 720, margin: '0 auto', padding: '56px 24px 72px', textAlign: 'center' }}>
        <h2 style={{
          fontSize: 'clamp(24px, 4vw, 36px)',
          fontWeight: 650,
          letterSpacing: '-1px',
          margin: '0 0 12px',
        }}>
          Ready to get smarter?
        </h2>
        <p style={{ fontSize: 15, color: 'var(--muted)', margin: '0 0 28px' }}>
          Start with a random fact, dive into a category, or test yourself with a challenge.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' as const }}>
          <Link
            href="/facts/browse"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '12px 28px',
              borderRadius: 10,
              background: 'var(--primary)',
              color: '#fff',
              fontSize: 15,
              fontWeight: 600,
              textDecoration: 'none',
              transition: 'opacity .15s',
            }}
          >
            Browse all facts
          </Link>
          <Link
            href="/facts/challenge"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '12px 28px',
              borderRadius: 10,
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              color: 'var(--ink)',
              fontSize: 15,
              fontWeight: 600,
              textDecoration: 'none',
              transition: 'border-color .15s',
            }}
          >
            Take a challenge
          </Link>
        </div>
      </section>

      {/* animations */}
      <style jsx>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  )
}
