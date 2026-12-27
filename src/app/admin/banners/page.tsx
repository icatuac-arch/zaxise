'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import {
  Loader2, Check, X, Eye, ArrowLeft, RefreshCw, Image as ImageIcon,
  ExternalLink, Calendar, Building2, AlertTriangle, Filter,
  CheckCircle2, XCircle, Clock, Megaphone
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'



/* ── Types ──────────────────────────────────────────────────────── */

interface BannerWithAdvertiser {
  id: string
  advertiser_id: string
  name: string
  banner_type: string
  width: number
  height: number
  image_url: string
  click_url: string
  status: 'pending' | 'live' | 'paused' | 'retired' | 'rejected'
  start_date: string | null
  end_date: string | null
  rotation_weight: number
  metros: string[]
  reject_reason: string | null
  created_at: string
  reviewed_by: string | null
  reviewed_at: string | null
  // Joined
  advertiser_business_name?: string
  advertiser_package?: string
  advertiser_contact_email?: string
}

type TabFilter = 'pending' | 'live' | 'all'

const STATUS_MAP: Record<string, { color: string; label: string }> = {
  live: { color: '#059669', label: 'Live' },
  paused: { color: '#D97706', label: 'Paused' },
  retired: { color: '#6B7280', label: 'Retired' },
  pending: { color: '#3B82F6', label: 'Pending' },
  rejected: { color: '#DC2626', label: 'Rejected' },
}

const TYPE_LABELS: Record<string, string> = {
  leaderboard: 'Leaderboard (728x90)',
  rectangle: 'Rectangle (300x250)',
  skyscraper: 'Skyscraper (160x600)',
  mobile: 'Mobile (320x50)',
}

/* ── Main Page ──────────────────────────────────────────────────── */

export default function AdminBannersPage() {
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [banners, setBanners] = useState<BannerWithAdvertiser[]>([])
  const [refreshing, setRefreshing] = useState(false)
  const [tab, setTab] = useState<TabFilter>('pending')

  // Review state
  const [reviewBanner, setReviewBanner] = useState<BannerWithAdvertiser | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) { router.push('/login'); return }

      const { data: profile } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', session.user.id)
        .single()

      if (!profile || profile.role !== 'admin') { router.push('/'); return }

      await fetchBanners()
      setLoading(false)
    }
    init()
  }, [])

  const fetchBanners = async () => {
    setRefreshing(true)

    // Fetch banners
    const { data: bannerData } = await supabase
      .from('advertiser_banners')
      .select('*')
      .order('created_at', { ascending: false })

    if (!bannerData || bannerData.length === 0) {
      setBanners([])
      setRefreshing(false)
      return
    }

    // Fetch associated advertisers
    const advIds = Array.from(new Set(bannerData.map((b: any) => b.advertiser_id)))
    const { data: advData } = await supabase
      .from('advertisers')
      .select('id, business_name, package, contact_email')
      .in('id', advIds)

    const advMap: Record<string, any> = {}
    for (const a of advData || []) {
      advMap[a.id] = a
    }

    const enriched = bannerData.map((b: any) => ({
      ...b,
      advertiser_business_name: advMap[b.advertiser_id]?.business_name || 'Unknown',
      advertiser_package: advMap[b.advertiser_id]?.package || 'bronze',
      advertiser_contact_email: advMap[b.advertiser_id]?.contact_email || '',
    }))

    setBanners(enriched as BannerWithAdvertiser[])
    setRefreshing(false)
  }

  const filtered = useMemo(() => {
    if (tab === 'all') return banners
    if (tab === 'pending') return banners.filter(b => b.status === 'pending')
    return banners.filter(b => b.status === 'live')
  }, [banners, tab])

  const pendingCount = banners.filter(b => b.status === 'pending').length

  const handleApprove = async (banner: BannerWithAdvertiser) => {
    setActionLoading(true)

    const { data: { session } } = await supabase.auth.getSession()

    const { error } = await supabase
      .from('advertiser_banners')
      .update({
        status: 'live',
        reviewed_by: session?.user?.id || null,
        reviewed_at: new Date().toISOString(),
        reject_reason: null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', banner.id)

    if (!error) {
      setBanners(prev => prev.map(b => b.id === banner.id ? { ...b, status: 'live' as const, reject_reason: null } : b))
      setReviewBanner(null)
    }
    setActionLoading(false)
  }

  const handleReject = async (banner: BannerWithAdvertiser) => {
    if (!rejectReason.trim()) return
    setActionLoading(true)

    const { data: { session } } = await supabase.auth.getSession()

    const { error } = await supabase
      .from('advertiser_banners')
      .update({
        status: 'rejected',
        reviewed_by: session?.user?.id || null,
        reviewed_at: new Date().toISOString(),
        reject_reason: rejectReason.trim(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', banner.id)

    if (!error) {
      setBanners(prev => prev.map(b => b.id === banner.id ? { ...b, status: 'rejected' as const, reject_reason: rejectReason.trim() } : b))
      setReviewBanner(null)
      setRejectReason('')
    }
    setActionLoading(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-surface)' }}>
        
        <div className="flex-1 flex items-center justify-center">
          <Loader2 size={32} className="animate-spin" style={{ color: 'var(--theme-primary)' }} />
        </div>
        
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-surface)' }}>
      

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/admin')}
              className="p-2 rounded-lg transition-colors"
              style={{ color: 'var(--theme-text-secondary)', border: '1px solid var(--theme-card-border)' }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1
                className="text-2xl sm:text-3xl font-bold"
                style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-primary)' }}
              >
                Banner Review Queue
              </h1>
              <p className="text-sm mt-0.5" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
                Review and approve advertiser-uploaded banners
              </p>
            </div>
          </div>
          <button
            onClick={fetchBanners}
            disabled={refreshing}
            className="p-2 rounded-lg transition-all disabled:opacity-50"
            style={{ color: 'var(--theme-text-secondary)', border: '1px solid var(--theme-card-border)' }}
            title="Refresh"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 rounded-lg p-1" style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}>
          {([
            { key: 'pending' as const, label: 'Pending Review', count: pendingCount },
            { key: 'live' as const, label: 'Live', count: banners.filter(b => b.status === 'live').length },
            { key: 'all' as const, label: 'All Banners', count: banners.length },
          ]).map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className="flex-1 px-4 py-2 rounded-md text-sm font-medium transition-all"
              style={{
                backgroundColor: tab === t.key ? 'var(--theme-primary)' : 'transparent',
                color: tab === t.key ? 'white' : 'var(--theme-text-secondary)',
                fontFamily: 'var(--theme-font-body)',
              }}
            >
              {t.label}
              {t.count > 0 && (
                <span className="ml-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-bold" style={{
                  backgroundColor: tab === t.key ? 'rgba(255,255,255,0.3)' : 'var(--theme-card-border)',
                }}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Banner List */}
        {filtered.length === 0 ? (
          <div
            className="rounded-xl p-12 text-center"
            style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}
          >
            <Megaphone size={40} className="mx-auto mb-3" style={{ color: 'var(--theme-text-muted)' }} />
            <p className="text-sm" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
              {tab === 'pending' ? 'No banners pending review.' : 'No banners found.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(banner => {
              const st = STATUS_MAP[banner.status] || STATUS_MAP.pending

              return (
                <div
                  key={banner.id}
                  className="rounded-xl p-4 sm:p-5 transition-all"
                  style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Preview */}
                    <div
                      className="shrink-0 rounded-lg overflow-hidden border flex items-center justify-center"
                      style={{
                        width: 160,
                        height: 100,
                        borderColor: 'var(--theme-card-border)',
                        backgroundColor: 'var(--theme-surface)',
                      }}
                    >
                      {banner.image_url ? (
                        <img src={banner.image_url} alt={banner.name} className="w-full h-full object-contain" />
                      ) : (
                        <ImageIcon size={24} style={{ color: 'var(--theme-text-muted)' }} />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <h3
                          className="text-sm font-bold truncate"
                          style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-text-primary)' }}
                        >
                          {banner.name}
                        </h3>
                        <span
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-white"
                          style={{ backgroundColor: st.color }}
                        >
                          {st.label}
                        </span>
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
                        style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}
                      >
                        <span className="flex items-center gap-1">
                          <Building2 size={11} />
                          {banner.advertiser_business_name}
                          <span
                            className="px-1.5 py-0.5 rounded-full text-[10px] font-semibold capitalize"
                            style={{
                              backgroundColor: banner.advertiser_package === 'gold' ? '#F59E0B20' : banner.advertiser_package === 'silver' ? '#94A3B820' : '#CD7F3220',
                              color: banner.advertiser_package === 'gold' ? '#B45309' : banner.advertiser_package === 'silver' ? '#64748B' : '#8B5E3C',
                            }}
                          >
                            {banner.advertiser_package}
                          </span>
                        </span>
                        <span>{TYPE_LABELS[banner.banner_type] || banner.banner_type}</span>
                        {banner.start_date && (
                          <span className="flex items-center gap-1">
                            <Calendar size={11} />
                            {new Date(banner.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            {banner.end_date && (
                              <>
                                {' '}&mdash;{' '}
                                {new Date(banner.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </>
                            )}
                          </span>
                        )}
                        {banner.click_url && (
                          <a
                            href={banner.click_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 hover:underline"
                            style={{ color: 'var(--theme-primary)' }}
                          >
                            <ExternalLink size={11} />
                            {(() => { try { return new URL(banner.click_url).hostname } catch { return banner.click_url } })()}
                          </a>
                        )}
                      </div>

                      {banner.metros && banner.metros.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {banner.metros.slice(0, 5).map(m => (
                            <span
                              key={m}
                              className="px-2 py-0.5 rounded-full text-[10px] font-medium"
                              style={{ backgroundColor: 'var(--theme-surface)', color: 'var(--theme-text-secondary)', border: '1px solid var(--theme-card-border)' }}
                            >
                              {m}
                            </span>
                          ))}
                          {banner.metros.length > 5 && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-medium" style={{ color: 'var(--theme-text-muted)' }}>
                              +{banner.metros.length - 5} more
                            </span>
                          )}
                        </div>
                      )}

                      {banner.reject_reason && (
                        <div className="mt-2 flex items-start gap-2 text-xs rounded-lg px-3 py-2" style={{ backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
                          <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                          <span>Rejected: {banner.reject_reason}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      {banner.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(banner)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white transition-colors"
                            style={{ backgroundColor: '#059669' }}
                          >
                            <Check size={13} />
                            Approve
                          </button>
                          <button
                            onClick={() => { setReviewBanner(banner); setRejectReason('') }}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                            style={{ color: '#DC2626', borderColor: '#FECACA' }}
                          >
                            <X size={13} />
                            Reject
                          </button>
                        </>
                      )}
                      <a
                        href={banner.image_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                        style={{ color: 'var(--theme-text-secondary)', borderColor: 'var(--theme-card-border)' }}
                      >
                        <Eye size={13} />
                        Full Size
                      </a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      

      {/* Reject Dialog */}
      {reviewBanner && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={() => setReviewBanner(null)}>
          <div
            className="rounded-xl shadow-2xl p-6 max-w-md w-full mx-4"
            style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}
            onClick={e => e.stopPropagation()}
          >
            <h3
              className="text-lg font-bold mb-2"
              style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-text-primary)' }}
            >
              Reject Banner
            </h3>
            <p className="text-sm mb-4" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
              Rejecting &ldquo;{reviewBanner.name}&rdquo; from {reviewBanner.advertiser_business_name}. The advertiser will see the reason.
            </p>

            <textarea
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              placeholder="Reason for rejection (required)..."
              rows={3}
              className="w-full px-3 py-2 rounded-lg text-sm transition-all focus:outline-none focus:ring-2 resize-none mb-4"
              style={{
                fontFamily: 'var(--theme-font-body)',
                border: '1px solid var(--theme-card-border)',
                backgroundColor: 'var(--theme-surface)',
                color: 'var(--theme-text-primary)',
              }}
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setReviewBanner(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors"
                style={{ borderColor: 'var(--theme-card-border)', color: 'var(--theme-text-secondary)' }}
              >
                Cancel
              </button>
              <button
                onClick={() => handleReject(reviewBanner)}
                disabled={actionLoading || !rejectReason.trim()}
                className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-50"
                style={{ backgroundColor: '#DC2626' }}
              >
                {actionLoading ? <Loader2 size={14} className="animate-spin" /> : <X size={14} />}
                Reject Banner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
