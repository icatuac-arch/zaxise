'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { useRouter } from 'next/navigation'


import { createClient } from '@/lib/supabase/client'
import {
  Megaphone, Plus, Search, Filter, ArrowUpDown, ChevronDown, ChevronUp,
  Edit3, Power, PowerOff, Eye, MousePointerClick, Calendar, Building2,
  Mail, Globe, CreditCard, X, Save, Loader2, AlertTriangle, Check,
  TrendingUp, Users, Award, BarChart3, RefreshCw, Trash2, ArrowLeft
} from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────
type Package = 'bronze' | 'silver' | 'gold'
type PaymentStatus = 'pending' | 'paid'
type PaymentMethod = 'zelle' | 'paypal' | ''

interface AdCreative {
  id: string
  size: string
  image_url: string
  click_url: string
  alt_text?: string
  impressions: number
  clicks: number
  is_active: boolean
}

interface Advertiser {
  id: string
  business_name: string
  contact_name: string
  contact_email: string
  website_url: string
  package: Package
  metros: string[]
  categories: string[]
  start_date: string
  end_date: string
  is_active: boolean
  payment_status: PaymentStatus
  payment_method: string | null
  design_changes_remaining: number
  total_impressions: number
  total_clicks: number
  notes: string | null
  created_at: string
  updated_at: string
  ad_creatives: AdCreative[]
}

interface CreativeForm {
  size: string
  image_url: string
  click_url: string
  alt_text: string
}

interface AdvertiserForm {
  business_name: string
  contact_name: string
  contact_email: string
  website_url: string
  package: Package
  metros: string[]
  categories: string[]
  start_date: string
  end_date: string
  payment_method: PaymentMethod
  payment_status: PaymentStatus
  notes: string
  creatives: CreativeForm[]
  create_login: boolean
  password: string
}

// ─── Constants ────────────────────────────────────────────────────
const METROS = [
  'Atlanta', 'Austin', 'Bay Area', 'Boston', 'Charlotte', 'Chicago',
  'Dallas', 'Denver', 'Detroit', 'Houston', 'Los Angeles', 'Minneapolis',
  'New Jersey', 'New York', 'Orlando', 'Philadelphia', 'Phoenix',
  'Portland', 'Raleigh', 'Sacramento', 'San Diego', 'Seattle', 'Tampa',
  'Washington DC'
]

const CATEGORIES = [
  'Music & Dance', 'Cultural & Religious', 'Food & Dining', 'Comedy & Theater',
  'Business & Networking', 'Education & Workshop', 'Sports & Fitness',
  'Family & Kids', 'Festival & Fair', 'Community & Social', 'Other'
]

const CREATIVE_SIZES = [
  { key: 'leaderboard', label: 'Leaderboard', dims: '728 x 90' },
  { key: 'rectangle', label: 'Rectangle', dims: '300 x 250' },
  { key: 'skyscraper', label: 'Skyscraper', dims: '160 x 600' },
  { key: 'mobile', label: 'Mobile', dims: '320 x 50' },
]

const PACKAGE_DESIGN_CHANGES: Record<Package, number> = { bronze: 1, silver: 2, gold: 4 }

const TIER_COLORS: Record<Package, { bg: string; text: string; border: string }> = {
  bronze: { bg: '#CD7F3220', text: '#8B5E3C', border: '#CD7F3260' },
  silver: { bg: '#94A3B820', text: '#64748B', border: '#94A3B860' },
  gold: { bg: '#F59E0B20', text: '#B45309', border: '#F59E0B60' },
}

type StatusView = 'all' | 'active' | 'inactive' | 'expired'
type SortKey = 'name' | 'start_date' | 'impressions'

function emptyForm(): AdvertiserForm {
  // Use lazy date computation to avoid Next.js prerender error
  const today = typeof window !== 'undefined' ? new Date().toISOString().split('T')[0] : '2026-01-01'
  const nextYear = typeof window !== 'undefined' ? new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0] : '2027-01-01'
  return {
    business_name: '', contact_name: '', contact_email: '', website_url: '',
    package: 'bronze', metros: [], categories: [], start_date: today, end_date: nextYear,
    payment_method: '', payment_status: 'pending', notes: '',
    creatives: CREATIVE_SIZES.map(s => ({ size: s.key, image_url: '', click_url: '', alt_text: '' })),
    create_login: true, password: '',
  }
}

function formFromAdvertiser(a: Advertiser): AdvertiserForm {
  const creatives = CREATIVE_SIZES.map(s => {
    const existing = a.ad_creatives?.find(c => c.size === s.key && c.is_active)
    return {
      size: s.key,
      image_url: existing?.image_url || '',
      click_url: existing?.click_url || '',
      alt_text: existing?.alt_text || '',
    }
  })
  return {
    business_name: a.business_name,
    contact_name: a.contact_name || '',
    contact_email: a.contact_email,
    website_url: a.website_url || '',
    package: a.package,
    metros: a.metros || [],
    categories: a.categories || [],
    start_date: a.start_date || '',
    end_date: a.end_date || '',
    payment_method: (a.payment_method || '') as PaymentMethod,
    payment_status: a.payment_status || 'pending',
    notes: a.notes || '',
    creatives,
    create_login: false, password: '',
  }
}

function getAdvertiserStatus(a: Advertiser): 'active' | 'inactive' | 'expired' {
  if (!a.is_active) return 'inactive'
  if (a.end_date && new Date(a.end_date) < new Date()) return 'expired'
  return 'active'
}

// ─── Sub-components ───────────────────────────────────────────────

function TierBadge({ tier }: { tier: Package }) {
  const c = TIER_COLORS[tier]
  return (
    <span
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold capitalize border"
      style={{ backgroundColor: c.bg, color: c.text, borderColor: c.border }}
    >
      <Award size={12} />
      {tier}
    </span>
  )
}

function StatusBadge({ status }: { status: 'active' | 'inactive' | 'expired' }) {
  const map = {
    active: { bg: '#059669', label: 'Active' },
    inactive: { bg: '#6B7280', label: 'Inactive' },
    expired: { bg: '#DC2626', label: 'Expired' },
  }
  const s = map[status]
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-white"
      style={{ backgroundColor: s.bg }}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-white/60" />
      {s.label}
    </span>
  )
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
      status === 'paid'
        ? 'bg-green-100 text-green-700 border border-green-200'
        : 'bg-amber-100 text-amber-700 border border-amber-200'
    }`}>
      {status === 'paid' ? <Check size={10} /> : <AlertTriangle size={10} />}
      {status === 'paid' ? 'Paid' : 'Pending'}
    </span>
  )
}

// ─── Multi-select dropdown ────────────────────────────────────────
function MultiSelect({ label, options, selected, onChange, allLabel = 'All' }: {
  label: string
  options: string[]
  selected: string[]
  onChange: (v: string[]) => void
  allLabel?: string
}) {
  const [open, setOpen] = useState(false)
  const isAll = selected.length === 0 || (selected.length === 1 && selected[0] === 'all')

  return (
    <div className="relative">
      <label className="block text-xs font-medium text-gray-500 mb-1" style={{ fontFamily: 'var(--theme-font-body)' }}>{label}</label>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 bg-white border border-[#E8DFD0] rounded-lg text-sm text-gray-700 hover:border-[#7B1F1F]/40 transition-colors"
      >
        <span className="truncate">
          {isAll ? allLabel : selected.length <= 3 ? selected.join(', ') : `${selected.length} selected`}
        </span>
        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute z-50 mt-1 w-full max-h-56 overflow-auto bg-white border border-[#E8DFD0] rounded-xl shadow-xl py-1">
            <button
              type="button"
              className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-[#FDF8F0] transition-colors ${isAll ? 'text-[#7B1F1F] font-medium' : 'text-gray-600'}`}
              onClick={() => { onChange([]); setOpen(false) }}
            >
              {isAll && <Check size={14} />}
              <span className={isAll ? '' : 'ml-5'}>{allLabel}</span>
            </button>
            {options.map(opt => {
              const checked = selected.includes(opt)
              return (
                <button
                  key={opt}
                  type="button"
                  className={`w-full flex items-center gap-2 px-3 py-1.5 text-sm hover:bg-[#FDF8F0] transition-colors ${checked ? 'text-[#7B1F1F] font-medium' : 'text-gray-600'}`}
                  onClick={() => {
                    const next = checked ? selected.filter(s => s !== opt) : [...selected.filter(s => s !== 'all'), opt]
                    onChange(next.length === 0 ? [] : next)
                  }}
                >
                  {checked && <Check size={14} />}
                  <span className={checked ? '' : 'ml-5'}>{opt}</span>
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}

// ─── Confirmation dialog ──────────────────────────────────────────
function ConfirmDialog({ title, message, onConfirm, onCancel, destructive }: {
  title: string; message: string; onConfirm: () => void; onCancel: () => void; destructive?: boolean
}) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40" onClick={onCancel}>
      <div className="bg-white rounded-xl border border-[#E8DFD0] shadow-2xl p-6 max-w-md w-full mx-4" onClick={e => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-gray-900 mb-2" style={{ fontFamily: 'var(--theme-font-heading)' }}>{title}</h3>
        <p className="text-sm text-gray-600 mb-6" style={{ fontFamily: 'var(--theme-font-body)' }}>{message}</p>
        <div className="flex justify-end gap-3">
          <button onClick={onCancel} className="px-4 py-2 rounded-lg text-sm font-medium text-gray-600 border border-[#E8DFD0] hover:bg-gray-50 transition-colors">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${destructive ? 'bg-red-600 hover:bg-red-700' : 'bg-[#7B1F1F] hover:bg-[#5C1717]'}`}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════
// MAIN PAGE
// ═══════════════════════════════════════════════════════════════════
export default function AdvertisersAdminPage() {
  const router = useRouter()
  const supabase = createClient()

  // Auth
  const [loading, setLoading] = useState(true)

  // Data
  const [advertisers, setAdvertisers] = useState<Advertiser[]>([])
  const [refreshing, setRefreshing] = useState(false)

  // Filters & sort
  const [statusFilter, setStatusFilter] = useState<StatusView>('all')
  const [tierFilter, setTierFilter] = useState<Package | 'all'>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortKey, setSortKey] = useState<SortKey>('start_date')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  // Panel
  const [panelOpen, setPanelOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<AdvertiserForm>(emptyForm())
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  // Confirm dialog
  const [confirm, setConfirm] = useState<{ title: string; message: string; action: () => void; destructive?: boolean } | null>(null)

  // ─── Auth check ──────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      const currentUser = session?.user
      if (!currentUser) { router.push('/login'); return }

      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentUser.id)
        .single()

      if (!profileData || profileData.role !== 'admin') { router.push('/'); return }

      await fetchAdvertisers()
      setLoading(false)
    }
    init()
  }, [])

  // ─── Data fetching ───────────────────────────────────────────
  const fetchAdvertisers = async () => {
    setRefreshing(true)
    const { data, error } = await supabase
      .from('advertisers')
      .select(`
        *,
        ad_creatives (id, size, image_url, click_url, alt_text, impressions, clicks, is_active)
      `)
      .order('created_at', { ascending: false })

    if (!error && data) setAdvertisers(data as Advertiser[])
    setRefreshing(false)
  }

  // ─── Filtered & sorted list ──────────────────────────────────
  const filtered = useMemo(() => {
    let list = [...advertisers]

    // Status filter
    if (statusFilter !== 'all') {
      list = list.filter(a => getAdvertiserStatus(a) === statusFilter)
    }

    // Tier filter
    if (tierFilter !== 'all') {
      list = list.filter(a => a.package === tierFilter)
    }

    // Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      list = list.filter(a =>
        a.business_name.toLowerCase().includes(q) ||
        a.contact_name?.toLowerCase().includes(q) ||
        a.contact_email?.toLowerCase().includes(q)
      )
    }

    // Sort
    list.sort((a, b) => {
      let cmp = 0
      if (sortKey === 'name') cmp = a.business_name.localeCompare(b.business_name)
      else if (sortKey === 'start_date') cmp = (a.start_date || '').localeCompare(b.start_date || '')
      else if (sortKey === 'impressions') cmp = (a.total_impressions || 0) - (b.total_impressions || 0)
      return sortDir === 'desc' ? -cmp : cmp
    })

    return list
  }, [advertisers, statusFilter, tierFilter, searchQuery, sortKey, sortDir])

  // ─── Stats ───────────────────────────────────────────────────
  const stats = useMemo(() => {
    const active = advertisers.filter(a => getAdvertiserStatus(a) === 'active')
    const gold = active.filter(a => a.package === 'gold').length
    const silver = active.filter(a => a.package === 'silver').length
    const bronze = active.filter(a => a.package === 'bronze').length
    const totalImpressions = advertisers.reduce((sum, a) => sum + (a.total_impressions || 0), 0)
    const totalClicks = advertisers.reduce((sum, a) => sum + (a.total_clicks || 0), 0)
    return { active: active.length, gold, silver, bronze, totalImpressions, totalClicks }
  }, [advertisers])

  // ─── Handlers ────────────────────────────────────────────────
  const openNew = () => {
    setEditingId(null)
    setForm(emptyForm())
    setSaveError('')
    setPanelOpen(true)
  }

  const openEdit = (a: Advertiser) => {
    setEditingId(a.id)
    setForm(formFromAdvertiser(a))
    setSaveError('')
    setPanelOpen(true)
  }

  const closePanel = () => {
    setPanelOpen(false)
    setEditingId(null)
    setSaveError('')
  }

  const handleSave = async () => {
    if (!form.business_name.trim() || !form.contact_email.trim()) {
      setSaveError('Business name and contact email are required.')
      return
    }

    setSaving(true)
    setSaveError('')

    const designChanges = PACKAGE_DESIGN_CHANGES[form.package]

    const advertiserData: Record<string, unknown> = {
      business_name: form.business_name.trim(),
      contact_name: form.contact_name.trim(),
      contact_email: form.contact_email.trim(),
      website_url: form.website_url.trim(),
      package: form.package,
      metros: form.metros.length === 0 ? ['all'] : form.metros,
      categories: form.categories.length === 0 ? ['all'] : form.categories,
      start_date: form.start_date,
      end_date: form.end_date,
      payment_method: form.payment_method || null,
      payment_status: form.payment_status,
      design_changes_remaining: designChanges,
      is_active: true,
      updated_at: new Date().toISOString(),
      notes: form.notes.trim() || null,
    }

    try {
      let advertiserId: string

      // Get auth token for API calls
      const { data: { session } } = await supabase.auth.getSession()
      const token = session?.access_token || ''

      if (editingId) {
        // Check if package changed — keep existing design_changes if not
        const existing = advertisers.find(a => a.id === editingId)
        if (existing && existing.package === form.package) {
          delete advertiserData.design_changes_remaining
        }

        const res = await fetch('/api/admin/advertisers', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({ id: editingId, ...advertiserData }),
        })
        const result = await res.json()
        if (!result.ok) throw new Error(result.error || 'Failed to update')
        advertiserId = editingId
      } else {
        const res = await fetch('/api/admin/advertisers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify(advertiserData),
        })
        const result = await res.json()
        if (!result.ok) throw new Error(result.error || 'Failed to create')
        advertiserId = result.id
      }

      // Upsert creatives
      const SIZE_DIMS: Record<string, [number, number]> = {
        leaderboard: [728, 90],
        rectangle: [300, 250],
        skyscraper: [160, 600],
        mobile: [320, 50],
      }

      for (const creative of form.creatives) {
        if (!creative.image_url.trim()) continue
        const dims = SIZE_DIMS[creative.size]
        if (!dims) continue

        // Deactivate old creative of same size
        await supabase.from('ad_creatives')
          .update({ is_active: false })
          .eq('advertiser_id', advertiserId)
          .eq('size', creative.size)

        // Insert new creative
        const { error } = await supabase.from('ad_creatives').insert({
          advertiser_id: advertiserId,
          size: creative.size,
          width: dims[0],
          height: dims[1],
          image_url: creative.image_url.trim(),
          alt_text: creative.alt_text.trim() || form.business_name.trim(),
          click_url: creative.click_url.trim() || form.website_url.trim(),
          is_active: true,
        })
        if (error) console.error('Creative insert error:', error.message)
      }

      // Create login account if requested
      if (form.create_login && form.contact_email.trim()) {
        try {
          const pw = form.password.trim() || Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)
          const res = await fetch('/api/advertisers/create-account', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              email: form.contact_email.trim().toLowerCase(),
              password: pw,
              advertiser_id: advertiserId,
              contact_name: form.contact_name.trim(),
            }),
          })
          const result = await res.json()
          if (!result.ok && result.error !== 'already_exists') {
            console.error('Account creation error:', result.message)
          }
        } catch (e) {
          console.error('Account creation error:', e)
        }
      }

      await fetchAdvertisers()
      closePanel()
    } catch (err: any) {
      setSaveError(err.message || 'Failed to save advertiser.')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (a: Advertiser, activate: boolean) => {
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch('/api/admin/advertisers', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${session?.access_token || ''}` },
      body: JSON.stringify({ id: a.id, is_active: activate, updated_at: new Date().toISOString() }),
    })
    const result = await res.json()
    if (result.ok) await fetchAdvertisers()
  }

  const handleToggleClick = (a: Advertiser) => {
    const status = getAdvertiserStatus(a)
    if (status === 'active') {
      setConfirm({
        title: 'Deactivate Advertiser',
        message: `Are you sure you want to deactivate "${a.business_name}"? Their ads will stop serving immediately.`,
        destructive: true,
        action: () => { toggleActive(a, false); setConfirm(null) },
      })
    } else {
      setConfirm({
        title: 'Reactivate Advertiser',
        message: `Reactivate "${a.business_name}"? Their ads will begin serving again.`,
        action: () => { toggleActive(a, true); setConfirm(null) },
      })
    }
  }

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  const updateForm = (patch: Partial<AdvertiserForm>) => setForm(f => ({ ...f, ...patch }))
  const updateCreative = (idx: number, patch: Partial<CreativeForm>) => {
    setForm(f => ({
      ...f,
      creatives: f.creatives.map((c, i) => i === idx ? { ...c, ...patch } : c),
    }))
  }

  // ─── Loading state ───────────────────────────────────────────
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-surface)' }}>
        
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center space-y-3">
            <Loader2 size={32} className="animate-spin text-[#7B1F1F] mx-auto" />
            <p className="text-sm text-gray-500" style={{ fontFamily: 'var(--theme-font-body)' }}>Loading advertiser management...</p>
          </div>
        </div>
        
      </div>
    )
  }

  // ─── Render ──────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-surface)' }}>
      

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/admin')}
              className="p-2 rounded-lg text-gray-500 hover:text-[#7B1F1F] hover:bg-white border border-transparent hover:border-[#E8DFD0] transition-all"
              title="Back to Admin"
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-[#7B1F1F]" style={{ fontFamily: 'var(--theme-font-heading)' }}>
                Advertiser Management
              </h1>
              <p className="text-sm text-gray-500 mt-0.5" style={{ fontFamily: 'var(--theme-font-body)' }}>
                Manage banner advertisers on indianprograms.com
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchAdvertisers}
              disabled={refreshing}
              className="p-2 rounded-lg text-gray-500 hover:text-[#7B1F1F] hover:bg-white border border-[#E8DFD0] transition-all disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} />
            </button>
            <button
              onClick={openNew}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-white transition-colors"
              style={{ backgroundColor: 'var(--theme-primary)' }}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--theme-primary-hover)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'var(--theme-primary)')}
            >
              <Plus size={16} />
              Onboard Advertiser
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          <StatCard icon={<Users size={18} />} label="Active" value={stats.active} color="#059669" />
          <StatCard icon={<Award size={18} />} label="Gold" value={stats.gold} color="#B45309" />
          <StatCard icon={<Award size={18} />} label="Silver" value={stats.silver} color="#64748B" />
          <StatCard icon={<Award size={18} />} label="Bronze" value={stats.bronze} color="#8B5E3C" />
          <StatCard icon={<Eye size={18} />} label="Impressions" value={formatNum(stats.totalImpressions)} color="#7B1F1F" />
          <StatCard icon={<MousePointerClick size={18} />} label="Clicks" value={formatNum(stats.totalClicks)} color="#7B1F1F" />
        </div>

        {/* Filters Bar */}
        <div className="bg-white border border-[#E8DFD0] rounded-xl p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1 min-w-0">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, contact, or email..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-[#E8DFD0] rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7B1F1F]/20 focus:border-[#7B1F1F]/40 transition-all"
                style={{ fontFamily: 'var(--theme-font-body)' }}
              />
            </div>

            {/* Status filter */}
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as StatusView)}
              className="px-3 py-2 border border-[#E8DFD0] rounded-lg text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#7B1F1F]/20 focus:border-[#7B1F1F]/40"
              style={{ fontFamily: 'var(--theme-font-body)' }}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="expired">Expired</option>
            </select>

            {/* Tier filter */}
            <select
              value={tierFilter}
              onChange={e => setTierFilter(e.target.value as Package | 'all')}
              className="px-3 py-2 border border-[#E8DFD0] rounded-lg text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#7B1F1F]/20 focus:border-[#7B1F1F]/40"
              style={{ fontFamily: 'var(--theme-font-body)' }}
            >
              <option value="all">All Tiers</option>
              <option value="gold">Gold</option>
              <option value="silver">Silver</option>
              <option value="bronze">Bronze</option>
            </select>

            {/* Sort */}
            <div className="flex items-center gap-1">
              <SortButton label="Name" active={sortKey === 'name'} dir={sortKey === 'name' ? sortDir : undefined} onClick={() => toggleSort('name')} />
              <SortButton label="Date" active={sortKey === 'start_date'} dir={sortKey === 'start_date' ? sortDir : undefined} onClick={() => toggleSort('start_date')} />
              <SortButton label="Impr." active={sortKey === 'impressions'} dir={sortKey === 'impressions' ? sortDir : undefined} onClick={() => toggleSort('impressions')} />
            </div>
          </div>
        </div>

        {/* Advertiser List */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#E8DFD0] rounded-xl p-12 text-center">
            <Megaphone size={40} className="mx-auto text-gray-300 mb-3" />
            <p className="text-gray-500 text-sm" style={{ fontFamily: 'var(--theme-font-body)' }}>
              {advertisers.length === 0 ? 'No advertisers yet. Click "Onboard Advertiser" to get started.' : 'No advertisers match your filters.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map(a => {
              const status = getAdvertiserStatus(a)
              const isRetired = status === 'inactive'
              const creativeCount = a.ad_creatives?.filter(c => c.is_active).length || 0

              return (
                <div
                  key={a.id}
                  className={`bg-white border border-[#E8DFD0] rounded-xl p-4 sm:p-5 transition-all hover:shadow-md ${isRetired ? 'opacity-60' : ''}`}
                >
                  {/* Top row */}
                  <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
                    {/* Left — name & badges */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <h3
                          className="text-base font-bold text-gray-900 truncate"
                          style={{ fontFamily: 'var(--theme-font-heading)' }}
                        >
                          {a.business_name}
                        </h3>
                        <TierBadge tier={a.package} />
                        <StatusBadge status={status} />
                        <PaymentBadge status={a.payment_status as PaymentStatus} />
                      </div>

                      {/* Contact row */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500" style={{ fontFamily: 'var(--theme-font-body)' }}>
                        {a.contact_name && (
                          <span className="flex items-center gap-1"><Building2 size={12} />{a.contact_name}</span>
                        )}
                        <span className="flex items-center gap-1"><Mail size={12} />{a.contact_email}</span>
                        {a.website_url && (
                          <a href={a.website_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[#7B1F1F] hover:underline">
                            <Globe size={12} />{new URL(a.website_url).hostname}
                          </a>
                        )}
                      </div>

                      {/* Metros */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(a.metros?.includes('all') || !a.metros?.length) ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-[#7B1F1F]/10 text-[#7B1F1F] border border-[#7B1F1F]/20">All Metros</span>
                        ) : (
                          a.metros.slice(0, 6).map(m => (
                            <span key={m} className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-600 border border-gray-200">{m}</span>
                          ))
                        )}
                        {a.metros && !a.metros.includes('all') && a.metros.length > 6 && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-gray-100 text-gray-500 border border-gray-200">+{a.metros.length - 6} more</span>
                        )}
                      </div>
                    </div>

                    {/* Right — stats & dates */}
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <div className="flex items-center gap-4 text-xs text-gray-500" style={{ fontFamily: 'var(--theme-font-body)' }}>
                        <span className="flex items-center gap-1" title="Impressions">
                          <Eye size={13} className="text-gray-400" />
                          {formatNum(a.total_impressions || 0)}
                        </span>
                        <span className="flex items-center gap-1" title="Clicks">
                          <MousePointerClick size={13} className="text-gray-400" />
                          {formatNum(a.total_clicks || 0)}
                        </span>
                        <span className="flex items-center gap-1" title="Active creatives">
                          <Megaphone size={13} className="text-gray-400" />
                          {creativeCount} banner{creativeCount !== 1 ? 's' : ''}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-gray-400" style={{ fontFamily: 'var(--theme-font-body)' }}>
                        <Calendar size={11} />
                        {a.start_date ? new Date(a.start_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                        {' '}—{' '}
                        {a.end_date ? new Date(a.end_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-2 mt-1">
                        <button
                          onClick={() => openEdit(a)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#7B1F1F] border border-[#7B1F1F]/20 hover:bg-[#7B1F1F]/5 transition-colors"
                        >
                          <Edit3 size={13} />
                          Edit
                        </button>
                        <button
                          onClick={() => handleToggleClick(a)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
                            status === 'active' || status === 'expired'
                              ? 'text-red-600 border-red-200 hover:bg-red-50'
                              : 'text-green-600 border-green-200 hover:bg-green-50'
                          }`}
                        >
                          {status === 'active' || status === 'expired' ? <PowerOff size={13} /> : <Power size={13} />}
                          {status === 'active' || status === 'expired' ? 'Deactivate' : 'Reactivate'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>

      

      {/* Slide-out Panel */}
      {panelOpen && (
        <div className="fixed inset-0 z-[90]">
          <div className="absolute inset-0 bg-black/30" onClick={closePanel} />
          <div className="absolute right-0 top-0 h-full w-full max-w-2xl bg-[#FDF8F0] shadow-2xl overflow-y-auto">
            {/* Panel header */}
            <div className="sticky top-0 z-10 bg-white border-b border-[#E8DFD0] px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#7B1F1F]" style={{ fontFamily: 'var(--theme-font-heading)' }}>
                {editingId ? 'Edit Advertiser' : 'Onboard New Advertiser'}
              </h2>
              <button onClick={closePanel} className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-500">
                <X size={20} />
              </button>
            </div>

            {/* Panel body */}
            <div className="px-6 py-6 space-y-6">
              {/* Business Info */}
              <SectionCard title="Business Information">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Business Name *" value={form.business_name} onChange={v => updateForm({ business_name: v })} placeholder="Acme Corp" />
                  <FormField label="Contact Name" value={form.contact_name} onChange={v => updateForm({ contact_name: v })} placeholder="John Doe" />
                  <FormField label="Contact Email *" value={form.contact_email} onChange={v => updateForm({ contact_email: v })} placeholder="john@acme.com" type="email" />
                  <FormField label="Website URL" value={form.website_url} onChange={v => updateForm({ website_url: v })} placeholder="https://acme.com" />
                </div>
              </SectionCard>

              {/* Package & Payment */}
              <SectionCard title="Package & Payment">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1" style={{ fontFamily: 'var(--theme-font-body)' }}>Package Tier *</label>
                    <div className="flex gap-2">
                      {(['bronze', 'silver', 'gold'] as Package[]).map(tier => (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => updateForm({ package: tier })}
                          className={`flex-1 px-3 py-2.5 rounded-lg text-sm font-medium capitalize border-2 transition-all ${
                            form.package === tier
                              ? 'border-[#7B1F1F] bg-[#7B1F1F]/5 text-[#7B1F1F]'
                              : 'border-[#E8DFD0] bg-white text-gray-500 hover:border-gray-300'
                          }`}
                        >
                          <Award size={14} className="mx-auto mb-1" style={{ color: TIER_COLORS[tier].text }} />
                          {tier}
                        </button>
                      ))}
                    </div>
                    {editingId && form.package !== advertisers.find(a => a.id === editingId)?.package && (
                      <p className="text-[11px] text-amber-600 mt-1 flex items-center gap-1">
                        <AlertTriangle size={11} />
                        Package change will reset design changes to {PACKAGE_DESIGN_CHANGES[form.package]}
                      </p>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1" style={{ fontFamily: 'var(--theme-font-body)' }}>Payment Method</label>
                      <select
                        value={form.payment_method}
                        onChange={e => updateForm({ payment_method: e.target.value as PaymentMethod })}
                        className="w-full px-3 py-2 border border-[#E8DFD0] rounded-lg text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#7B1F1F]/20 focus:border-[#7B1F1F]/40"
                      >
                        <option value="">Not specified</option>
                        <option value="zelle">Zelle</option>
                        <option value="paypal">PayPal</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1" style={{ fontFamily: 'var(--theme-font-body)' }}>Payment Status</label>
                      <div className="flex gap-2">
                        {(['pending', 'paid'] as PaymentStatus[]).map(ps => (
                          <button
                            key={ps}
                            type="button"
                            onClick={() => updateForm({ payment_status: ps })}
                            className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium capitalize border-2 transition-all ${
                              form.payment_status === ps
                                ? ps === 'paid' ? 'border-green-500 bg-green-50 text-green-700' : 'border-amber-500 bg-amber-50 text-amber-700'
                                : 'border-[#E8DFD0] bg-white text-gray-500 hover:border-gray-300'
                            }`}
                          >
                            {ps}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </SectionCard>

              {/* Targeting */}
              <SectionCard title="Targeting">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <MultiSelect
                    label="Metros"
                    options={METROS}
                    selected={form.metros}
                    onChange={v => updateForm({ metros: v })}
                    allLabel="All Metros"
                  />
                  <MultiSelect
                    label="Categories"
                    options={CATEGORIES}
                    selected={form.categories}
                    onChange={v => updateForm({ categories: v })}
                    allLabel="All Categories"
                  />
                </div>
              </SectionCard>

              {/* Dates */}
              <SectionCard title="Campaign Dates">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Start Date" value={form.start_date} onChange={v => updateForm({ start_date: v })} type="date" />
                  <FormField label="End Date" value={form.end_date} onChange={v => updateForm({ end_date: v })} type="date" />
                </div>
              </SectionCard>

              {/* Creatives */}
              <SectionCard title="Banner Creatives">
                <div className="space-y-4">
                  {CREATIVE_SIZES.map((size, idx) => (
                    <div key={size.key} className="bg-[#FDF8F0] border border-[#E8DFD0] rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-gray-700" style={{ fontFamily: 'var(--theme-font-body)' }}>
                          {size.label}
                        </span>
                        <span className="text-[11px] text-gray-400 font-mono">{size.dims}</span>
                      </div>
                      <div className="space-y-2">
                        <input
                          type="text"
                          placeholder="Image URL"
                          value={form.creatives[idx].image_url}
                          onChange={e => updateCreative(idx, { image_url: e.target.value })}
                          className="w-full px-3 py-2 border border-[#E8DFD0] rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7B1F1F]/20 focus:border-[#7B1F1F]/40"
                          style={{ fontFamily: 'var(--theme-font-body)' }}
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Click URL"
                            value={form.creatives[idx].click_url}
                            onChange={e => updateCreative(idx, { click_url: e.target.value })}
                            className="w-full px-3 py-2 border border-[#E8DFD0] rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7B1F1F]/20 focus:border-[#7B1F1F]/40"
                            style={{ fontFamily: 'var(--theme-font-body)' }}
                          />
                          <input
                            type="text"
                            placeholder="Alt Text"
                            value={form.creatives[idx].alt_text}
                            onChange={e => updateCreative(idx, { alt_text: e.target.value })}
                            className="w-full px-3 py-2 border border-[#E8DFD0] rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7B1F1F]/20 focus:border-[#7B1F1F]/40"
                            style={{ fontFamily: 'var(--theme-font-body)' }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionCard>

              {/* Login Account */}
              <SectionCard title="Portal Login Account">
                <div className="space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.create_login}
                      onChange={e => updateForm({ create_login: e.target.checked })}
                      className="w-4 h-4 rounded border-gray-300 text-[#7B1F1F] focus:ring-[#7B1F1F]"
                    />
                    <span className="text-sm text-gray-700" style={{ fontFamily: 'var(--theme-font-body)' }}>
                      {editingId ? 'Create / reset login account' : 'Create login account for advertiser portal'}
                    </span>
                  </label>
                  {form.create_login && (
                    <div className="pl-7 space-y-3">
                      {/* Link to existing advertiser (when creating new) */}
                      {!editingId && advertisers.length > 0 && (
                        <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1" style={{ fontFamily: 'var(--theme-font-body)' }}>
                            Link to existing advertiser (optional)
                          </label>
                          <select
                            className="w-full px-3 py-2 border border-[#E8DFD0] rounded-lg text-sm text-gray-700 bg-white focus:outline-none focus:ring-2 focus:ring-[#7B1F1F]/20 focus:border-[#7B1F1F]/40"
                            onChange={e => {
                              const adv = advertisers.find(a => a.id === e.target.value)
                              if (adv) {
                                updateForm({
                                  business_name: adv.business_name,
                                  contact_name: adv.contact_name || '',
                                  contact_email: adv.contact_email,
                                  website_url: adv.website_url || '',
                                  package: adv.package,
                                  metros: adv.metros || [],
                                  categories: adv.categories || [],
                                  start_date: adv.start_date || '',
                                  end_date: adv.end_date || '',
                                  payment_method: (adv.payment_method || '') as PaymentMethod,
                                  payment_status: adv.payment_status as PaymentStatus || 'pending',
                                  notes: adv.notes || '',
                                })
                                setEditingId(adv.id)
                              }
                            }}
                            defaultValue=""
                          >
                            <option value="">— Create new advertiser —</option>
                            {advertisers.map(a => (
                              <option key={a.id} value={a.id}>
                                {a.business_name} ({a.contact_email})
                              </option>
                            ))}
                          </select>
                          <p className="text-[11px] text-gray-400 mt-1">Select an existing advertiser to just create their login account.</p>
                        </div>
                      )}
                      <FormField
                        label="Password (leave blank to auto-generate)"
                        value={form.password}
                        onChange={v => updateForm({ password: v })}
                        placeholder="Enter password or leave blank"
                        type="text"
                      />
                      <p className="text-[11px] text-gray-400 mt-1" style={{ fontFamily: 'var(--theme-font-body)' }}>
                        The advertiser will log in at /advertiser/login with their email and this password.
                      </p>
                    </div>
                  )}
                </div>
              </SectionCard>

              {/* Notes */}
              <SectionCard title="Notes">
                <textarea
                  value={form.notes}
                  onChange={e => updateForm({ notes: e.target.value })}
                  placeholder="Internal notes about this advertiser..."
                  rows={3}
                  className="w-full px-3 py-2 border border-[#E8DFD0] rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7B1F1F]/20 focus:border-[#7B1F1F]/40 resize-none"
                  style={{ fontFamily: 'var(--theme-font-body)' }}
                />
              </SectionCard>

              {/* Error */}
              {saveError && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-700 flex items-center gap-2">
                  <AlertTriangle size={16} />
                  {saveError}
                </div>
              )}

              {/* Save button */}
              <div className="sticky bottom-0 bg-[#FDF8F0] border-t border-[#E8DFD0] -mx-6 px-6 py-4 flex justify-end gap-3">
                <button
                  onClick={closePanel}
                  className="px-5 py-2.5 rounded-lg text-sm font-medium text-gray-600 border border-[#E8DFD0] hover:bg-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-60"
                  style={{ backgroundColor: 'var(--theme-primary)' }}
                  onMouseEnter={e => { if (!saving) e.currentTarget.style.backgroundColor = 'var(--theme-primary-hover)' }}
                  onMouseLeave={e => { if (!saving) e.currentTarget.style.backgroundColor = 'var(--theme-primary)' }}
                >
                  {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
                  {saving ? 'Saving...' : editingId ? 'Update Advertiser' : 'Save Advertiser'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm dialog */}
      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          message={confirm.message}
          onConfirm={confirm.action}
          onCancel={() => setConfirm(null)}
          destructive={confirm.destructive}
        />
      )}
    </div>
  )
}

// ─── Helper components ─────────────────────────────────────────────

function StatCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string | number; color: string }) {
  return (
    <div className="bg-white border border-[#E8DFD0] rounded-xl p-4 flex flex-col items-center text-center">
      <div className="mb-1.5" style={{ color }}>{icon}</div>
      <div className="text-xl font-bold text-gray-900" style={{ fontFamily: 'var(--theme-font-heading)' }}>{value}</div>
      <div className="text-[11px] text-gray-500 uppercase tracking-wide" style={{ fontFamily: 'var(--theme-font-body)' }}>{label}</div>
    </div>
  )
}

function SortButton({ label, active, dir, onClick }: { label: string; active: boolean; dir?: 'asc' | 'desc'; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium transition-colors ${
        active ? 'text-[#7B1F1F] bg-[#7B1F1F]/5 border border-[#7B1F1F]/20' : 'text-gray-500 border border-transparent hover:bg-gray-50'
      }`}
    >
      {label}
      {active && dir === 'asc' && <ChevronUp size={12} />}
      {active && dir === 'desc' && <ChevronDown size={12} />}
      {!active && <ArrowUpDown size={11} className="opacity-40" />}
    </button>
  )
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-[#E8DFD0] rounded-xl p-5">
      <h3 className="text-sm font-bold text-gray-800 mb-4 pb-2 border-b border-[#E8DFD0]" style={{ fontFamily: 'var(--theme-font-heading)' }}>{title}</h3>
      {children}
    </div>
  )
}

function FormField({ label, value, onChange, placeholder, type = 'text' }: {
  label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1" style={{ fontFamily: 'var(--theme-font-body)' }}>{label}</label>
      <input
        type={type}
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 border border-[#E8DFD0] rounded-lg text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#7B1F1F]/20 focus:border-[#7B1F1F]/40 transition-all"
        style={{ fontFamily: 'var(--theme-font-body)' }}
      />
    </div>
  )
}

function formatNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + 'M'
  if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K'
  return n.toString()
}
