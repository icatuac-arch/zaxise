'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import {
  Loader2, LogOut, Upload, Building2, Award, Calendar, MapPin,
  Pause, Play, Trash2, ExternalLink, Image as ImageIcon, AlertTriangle,
  Eye, MousePointerClick, Clock, CheckCircle2, XCircle, HelpCircle,
  Pencil, Ban, BarChart3
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'



/* ── Types ──────────────────────────────────────────────────────── */

interface Advertiser {
  id: string
  business_name: string
  contact_name: string
  contact_email: string
  website_url: string
  package: 'bronze' | 'silver' | 'gold'
  metros: string[]
  start_date: string
  end_date: string
  is_active: boolean
  total_impressions: number
  total_clicks: number
}

interface Banner {
  id: string
  advertiser_id: string
  name: string
  banner_type: string
  width: number
  height: number
  image_url: string
  click_url: string
  status: 'pending' | 'live' | 'paused' | 'retired' | 'rejected' | 'expired'
  start_date: string | null
  end_date: string | null
  rotation_weight: number
  reject_reason: string | null
  impressions: number
  clicks: number
  created_at: string
}

const TIER_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  bronze: { bg: '#CD7F3220', text: '#8B5E3C', border: '#CD7F3260' },
  silver: { bg: '#94A3B820', text: '#64748B', border: '#94A3B860' },
  gold: { bg: '#F59E0B20', text: '#B45309', border: '#F59E0B60' },
}

const STATUS_MAP: Record<string, { color: string; icon: React.ReactNode; label: string }> = {
  live: { color: '#059669', icon: <CheckCircle2 size={13} />, label: 'Live' },
  paused: { color: '#D97706', icon: <Pause size={13} />, label: 'Paused' },
  retired: { color: '#6B7280', icon: <XCircle size={13} />, label: 'Retired' },
  expired: { color: '#9333EA', icon: <Ban size={13} />, label: 'Expired' },
  pending: { color: '#3B82F6', icon: <Clock size={13} />, label: 'Pending Review' },
  rejected: { color: '#DC2626', icon: <XCircle size={13} />, label: 'Rejected' },
}

const TYPE_LABELS: Record<string, string> = {
  leaderboard: 'Leaderboard (728x90)',
  rectangle: 'Rectangle (300x250)',
  skyscraper: 'Skyscraper (160x600)',
  mobile: 'Mobile (320x50)',
}

/* ── Main Page ──────────────────────────────────────────────────── */

export default function AdvertiserDashboardPage() {
  const router = useRouter()
  const supabase = createClient()

  const [loading, setLoading] = useState(true)
  const [advertiser, setAdvertiser] = useState<Advertiser | null>(null)
  const [banners, setBanners] = useState<Banner[]>([])
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const loadData = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session?.user) {
      router.push('/advertiser/login')
      return
    }

    const userEmail = session.user.email?.toLowerCase().trim()

    const { data: advData } = await supabase
      .from('advertisers')
      .select('*')
      .eq('contact_email', userEmail)
      .maybeSingle()

    if (!advData) {
      router.push('/advertiser/login')
      return
    }

    setAdvertiser(advData as Advertiser)

    // Auto-expire banners past end_date (client-side + DB update)
    const today = new Date().toISOString().split('T')[0]
    await supabase
      .from('advertiser_banners')
      .update({ status: 'expired', updated_at: new Date().toISOString() })
      .eq('advertiser_id', advData.id)
      .eq('status', 'live')
      .not('end_date', 'is', null)
      .lt('end_date', today)

    // Fetch banners
    const { data: bannerData } = await supabase
      .from('advertiser_banners')
      .select('*')
      .eq('advertiser_id', advData.id)
      .order('created_at', { ascending: false })

    setBanners((bannerData || []) as Banner[])
    setLoading(false)
  }, [supabase, router])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleBannerAction = async (bannerId: string, action: 'pause' | 'resume' | 'retire') => {
    if (!advertiser) return
    setActionLoading(bannerId)

    const newStatus = action === 'pause' ? 'paused' : action === 'resume' ? 'live' : 'retired'

    const { error } = await supabase
      .from('advertiser_banners')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', bannerId)
      .eq('advertiser_id', advertiser.id)

    if (!error) {
      setBanners(prev => prev.map(b => b.id === bannerId ? { ...b, status: newStatus as Banner['status'] } : b))
    }

    setActionLoading(null)
  }

  const handleDelete = async (bannerId: string) => {
    if (!advertiser) return
    setActionLoading(bannerId)

    // Also delete the image from storage
    const banner = banners.find(b => b.id === bannerId)
    if (banner?.image_url) {
      const path = extractStoragePath(banner.image_url)
      if (path) {
        await supabase.storage.from('ad-banners').remove([path])
      }
    }

    const { error } = await supabase
      .from('advertiser_banners')
      .delete()
      .eq('id', bannerId)
      .eq('advertiser_id', advertiser.id)

    if (!error) {
      setBanners(prev => prev.filter(b => b.id !== bannerId))
    }

    setDeleteConfirm(null)
    setActionLoading(null)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/advertiser/login')
  }

  // Filter banners
  const filteredBanners = statusFilter === 'all'
    ? banners
    : banners.filter(b => b.status === statusFilter)

  // Counts by status
  const statusCounts = banners.reduce<Record<string, number>>((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1
    return acc
  }, {})

  // Totals across all banners
  const totalImpressions = banners.reduce((sum, b) => sum + (b.impressions || 0), 0)
  const totalClicks = banners.reduce((sum, b) => sum + (b.clicks || 0), 0)

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-surface)' }}>
        
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <Loader2 size={32} className="animate-spin mx-auto" style={{ color: 'var(--theme-primary)' }} />
            <p className="text-sm" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
              Loading your dashboard...
            </p>
          </div>
        </div>
        
      </div>
    )
  }

  if (!advertiser) return null

  const tc = TIER_COLORS[advertiser.package] || TIER_COLORS.bronze

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-surface)' }}>
      

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1
              className="text-2xl sm:text-3xl font-bold"
              style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-primary)' }}
            >
              Advertiser Dashboard
            </h1>
            <p className="text-sm mt-1" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
              Manage your banner campaigns on indianprograms.com
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push('/advertiser/upload')}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white transition-colors"
              style={{ backgroundColor: 'var(--theme-primary)' }}
            >
              <Upload size={16} />
              Upload Banner
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors"
              style={{
                color: 'var(--theme-text-secondary)',
                border: '1px solid var(--theme-card-border)',
              }}
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {/* Account Info Card */}
        <div
          className="rounded-xl p-6 mb-8"
          style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}
        >
          <div className="flex flex-col md:flex-row md:items-start gap-6">
            {/* Business Info */}
            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <h2
                  className="text-xl font-bold"
                  style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-text-primary)' }}
                >
                  <Building2 size={20} className="inline mr-2" style={{ color: 'var(--theme-primary)' }} />
                  {advertiser.business_name}
                </h2>
                <span
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize border"
                  style={{ backgroundColor: tc.bg, color: tc.text, borderColor: tc.border }}
                >
                  <Award size={12} />
                  {advertiser.package}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm" style={{ fontFamily: 'var(--theme-font-body)' }}>
                <div className="flex items-center gap-2" style={{ color: 'var(--theme-text-secondary)' }}>
                  <Calendar size={14} />
                  <span>
                    {new Date(advertiser.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    {' '}&mdash;{' '}
                    {new Date(advertiser.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>

                <div className="flex items-center gap-2" style={{ color: 'var(--theme-text-secondary)' }}>
                  <MapPin size={14} />
                  <span>
                    {advertiser.metros?.includes('all') || !advertiser.metros?.length
                      ? 'All Metros'
                      : advertiser.metros.join(', ')}
                  </span>
                </div>
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-6 shrink-0">
              <div className="text-center">
                <div className="flex items-center gap-1 text-xs mb-1" style={{ color: 'var(--theme-text-muted)', fontFamily: 'var(--theme-font-body)' }}>
                  <Eye size={12} /> Impressions
                </div>
                <div className="text-2xl font-bold" style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-text-primary)' }}>
                  {formatNum(totalImpressions)}
                </div>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-1 text-xs mb-1" style={{ color: 'var(--theme-text-muted)', fontFamily: 'var(--theme-font-body)' }}>
                  <MousePointerClick size={12} /> Clicks
                </div>
                <div className="text-2xl font-bold" style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-text-primary)' }}>
                  {formatNum(totalClicks)}
                </div>
              </div>
              <div className="text-center">
                <div className="flex items-center gap-1 text-xs mb-1" style={{ color: 'var(--theme-text-muted)', fontFamily: 'var(--theme-font-body)' }}>
                  <BarChart3 size={12} /> Banners
                </div>
                <div className="text-2xl font-bold" style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-text-primary)' }}>
                  {banners.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Banners Section */}
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h2
            className="text-lg font-bold"
            style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-text-primary)' }}
          >
            Your Banners ({filteredBanners.length})
          </h2>

          {/* Status filter pills */}
          {banners.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <FilterPill
                label="All"
                count={banners.length}
                active={statusFilter === 'all'}
                onClick={() => setStatusFilter('all')}
              />
              {Object.entries(statusCounts).sort().map(([status, count]) => (
                <FilterPill
                  key={status}
                  label={STATUS_MAP[status]?.label || status}
                  count={count}
                  color={STATUS_MAP[status]?.color}
                  active={statusFilter === status}
                  onClick={() => setStatusFilter(status)}
                />
              ))}
            </div>
          )}
        </div>

        {filteredBanners.length === 0 && banners.length === 0 ? (
          <div
            className="rounded-xl p-12 text-center"
            style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}
          >
            <ImageIcon size={40} className="mx-auto mb-3" style={{ color: 'var(--theme-text-muted)' }} />
            <p className="text-sm mb-4" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
              No banners yet. Upload your first banner to get started.
            </p>
            <button
              onClick={() => router.push('/advertiser/upload')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white transition-colors"
              style={{ backgroundColor: 'var(--theme-primary)' }}
            >
              <Upload size={16} />
              Upload Banner
            </button>
          </div>
        ) : filteredBanners.length === 0 ? (
          <div
            className="rounded-xl p-8 text-center"
            style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}
          >
            <p className="text-sm" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
              No banners with status &ldquo;{STATUS_MAP[statusFilter]?.label || statusFilter}&rdquo;.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredBanners.map(banner => {
              const st = STATUS_MAP[banner.status] || STATUS_MAP.pending
              const isLoading = actionLoading === banner.id
              const isDead = banner.status === 'retired' || banner.status === 'expired'
              const canEdit = banner.status !== 'retired' && banner.status !== 'expired'

              return (
                <div
                  key={banner.id}
                  className={`rounded-xl p-4 sm:p-5 transition-all ${isDead ? 'opacity-60' : ''}`}
                  style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}
                >
                  <div className="flex flex-col sm:flex-row gap-4">
                    {/* Thumbnail */}
                    <div
                      className="shrink-0 rounded-lg overflow-hidden border flex items-center justify-center"
                      style={{
                        width: 120,
                        height: 80,
                        borderColor: 'var(--theme-card-border)',
                        backgroundColor: 'var(--theme-surface)',
                      }}
                    >
                      {banner.image_url ? (
                        <img
                          src={banner.image_url}
                          alt={banner.name}
                          className="w-full h-full object-contain"
                        />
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
                          {st.icon}
                          {st.label}
                        </span>
                      </div>

                      <div
                        className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs"
                        style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}
                      >
                        <span>{TYPE_LABELS[banner.banner_type] || banner.banner_type}</span>
                        {banner.start_date && banner.end_date && (
                          <span className="flex items-center gap-1">
                            <Calendar size={11} />
                            {new Date(banner.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            {' '}&mdash;{' '}
                            {new Date(banner.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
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

                      {/* Per-banner stats */}
                      <div className="flex items-center gap-4 mt-2 text-xs" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-muted)' }}>
                        <span className="flex items-center gap-1">
                          <Eye size={11} />
                          {formatNum(banner.impressions || 0)} views
                        </span>
                        <span className="flex items-center gap-1">
                          <MousePointerClick size={11} />
                          {formatNum(banner.clicks || 0)} clicks
                        </span>
                        {(banner.impressions || 0) > 0 && (
                          <span>
                            CTR: {(((banner.clicks || 0) / (banner.impressions || 1)) * 100).toFixed(1)}%
                          </span>
                        )}
                      </div>

                      {banner.status === 'rejected' && banner.reject_reason && (
                        <div
                          className="mt-2 flex items-start gap-2 text-xs rounded-lg px-3 py-2"
                          style={{ backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}
                        >
                          <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                          <span>Rejected: {banner.reject_reason}</span>
                        </div>
                      )}

                      {banner.status === 'expired' && (
                        <div
                          className="mt-2 flex items-start gap-2 text-xs rounded-lg px-3 py-2"
                          style={{ backgroundColor: '#F5F3FF', color: '#7C3AED', border: '1px solid #DDD6FE' }}
                        >
                          <Ban size={13} className="shrink-0 mt-0.5" />
                          <span>This banner expired on {banner.end_date ? new Date(banner.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'its end date'}.</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 shrink-0">
                      {/* Edit button (not for retired/expired) */}
                      {canEdit && (
                        <button
                          onClick={() => router.push(`/advertiser/upload?edit=${banner.id}`)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                          style={{
                            color: 'var(--theme-primary)',
                            borderColor: 'var(--theme-card-border)',
                          }}
                        >
                          <Pencil size={13} />
                          Edit
                        </button>
                      )}

                      {banner.status === 'live' && (
                        <button
                          onClick={() => handleBannerAction(banner.id, 'pause')}
                          disabled={isLoading}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                          style={{ color: '#D97706', borderColor: '#FDE68A' }}
                        >
                          {isLoading ? <Loader2 size={13} className="animate-spin" /> : <Pause size={13} />}
                          Pause
                        </button>
                      )}

                      {banner.status === 'paused' && (
                        <button
                          onClick={() => handleBannerAction(banner.id, 'resume')}
                          disabled={isLoading}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                          style={{ color: '#059669', borderColor: '#A7F3D0' }}
                        >
                          {isLoading ? <Loader2 size={13} className="animate-spin" /> : <Play size={13} />}
                          Resume
                        </button>
                      )}

                      {(banner.status === 'live' || banner.status === 'paused') && (
                        <button
                          onClick={() => handleBannerAction(banner.id, 'retire')}
                          disabled={isLoading}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                          style={{ color: '#6B7280', borderColor: '#D1D5DB' }}
                        >
                          <XCircle size={13} />
                          Retire
                        </button>
                      )}

                      {banner.status === 'pending' && (
                        <span
                          className="flex items-center gap-1 px-3 py-1.5 text-xs"
                          style={{ color: 'var(--theme-text-muted)', fontFamily: 'var(--theme-font-body)' }}
                        >
                          <HelpCircle size={13} />
                          Awaiting review
                        </span>
                      )}

                      {/* Delete button — always available */}
                      {deleteConfirm === banner.id ? (
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleDelete(banner.id)}
                            disabled={isLoading}
                            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white transition-colors"
                            style={{ backgroundColor: '#DC2626' }}
                          >
                            {isLoading ? <Loader2 size={13} className="animate-spin" /> : 'Yes, Delete'}
                          </button>
                          <button
                            onClick={() => setDeleteConfirm(null)}
                            className="px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                            style={{ color: 'var(--theme-text-secondary)', borderColor: 'var(--theme-card-border)' }}
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setDeleteConfirm(banner.id)}
                          className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                          style={{ color: '#DC2626', borderColor: '#FECACA' }}
                          title="Delete banner permanently"
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      
    </div>
  )
}

/* ── Helpers ────────────────────────────────────────────────────── */

function FilterPill({ label, count, color, active, onClick }: {
  label: string; count: number; color?: string; active: boolean; onClick: () => void
}) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all"
      style={{
        backgroundColor: active ? (color || 'var(--theme-primary)') : 'transparent',
        color: active ? 'white' : 'var(--theme-text-secondary)',
        borderColor: active ? (color || 'var(--theme-primary)') : 'var(--theme-card-border)',
      }}
    >
      {label}
      <span style={{
        backgroundColor: active ? 'rgba(255,255,255,0.3)' : 'var(--theme-card-border)',
        padding: '0 5px',
        borderRadius: '9999px',
        fontSize: '10px',
      }}>
        {count}
      </span>
    </button>
  )
}

function formatNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K'
  return n.toString()
}

function extractStoragePath(imageUrl: string): string | null {
  // Extract path from Supabase storage URL: .../storage/v1/object/public/ad-banners/PATH
  const match = imageUrl.match(/\/storage\/v1\/object\/public\/ad-banners\/(.+)/)
  return match ? match[1] : null
}
