'use client'

import React, { useEffect, useState, useRef, useCallback, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  Loader2, Upload, ArrowLeft, Image as ImageIcon, X, Check,
  AlertTriangle, Link as LinkIcon, Calendar, Hash, Gauge, Pencil
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'



/* ── Types & Constants ──────────────────────────────────────────── */

interface Advertiser {
  id: string
  business_name: string
  metros: string[]
  package: string
}

interface ExistingBanner {
  id: string
  name: string
  banner_type: string
  width: number
  height: number
  image_url: string
  click_url: string
  status: string
  start_date: string | null
  end_date: string | null
  rotation_weight: number
  metros: string[]
}

const BANNER_TYPES = [
  { key: 'leaderboard', label: 'Leaderboard', width: 728, height: 90 },
  { key: 'rectangle', label: 'Rectangle', width: 300, height: 250 },
  { key: 'skyscraper', label: 'Skyscraper', width: 160, height: 600 },
  { key: 'mobile', label: 'Mobile', width: 320, height: 50 },
]

const MAX_FILE_SIZE = 500 * 1024 // 500KB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']
const ALLOWED_EXTS = ['jpg', 'jpeg', 'png', 'webp']

/* ── Main Page ──────────────────────────────────────────────────── */

export default function AdvertiserUploadPageWrapper() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--theme-surface)' }}>
        <Loader2 size={32} className="animate-spin" style={{ color: 'var(--theme-primary)' }} />
      </div>
    }>
      <AdvertiserUploadPage />
    </Suspense>
  )
}

function AdvertiserUploadPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const editId = searchParams.get('edit') // If present, we're editing
  const supabase = createClient()
  const fileRef = useRef<HTMLInputElement>(null)

  const [loading, setLoading] = useState(true)
  const [advertiser, setAdvertiser] = useState<Advertiser | null>(null)
  const [existingBanner, setExistingBanner] = useState<ExistingBanner | null>(null)

  // Form state
  const [name, setName] = useState('')
  const [bannerType, setBannerType] = useState('')
  const [clickUrl, setClickUrl] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [rotationWeight, setRotationWeight] = useState(1)
  const [selectedMetros, setSelectedMetros] = useState<string[]>([])

  // File state
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)
  const [fileError, setFileError] = useState('')

  // Submit state
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.user) { router.push('/advertiser/login'); return }

      const userEmail = session.user.email?.toLowerCase().trim()
      const { data: advData } = await supabase
        .from('advertisers')
        .select('id, business_name, metros, package')
        .eq('contact_email', userEmail)
        .maybeSingle()

      if (!advData) { router.push('/advertiser/login'); return }
      setAdvertiser(advData as Advertiser)

      // If editing, load existing banner
      if (editId) {
        const { data: bannerData } = await supabase
          .from('advertiser_banners')
          .select('*')
          .eq('id', editId)
          .eq('advertiser_id', advData.id) // tenant guard
          .maybeSingle()

        if (bannerData) {
          const b = bannerData as ExistingBanner
          setExistingBanner(b)
          setName(b.name)
          setBannerType(b.banner_type)
          setClickUrl(b.click_url)
          setStartDate(b.start_date || '')
          setEndDate(b.end_date || '')
          setRotationWeight(b.rotation_weight || 1)
          setSelectedMetros(b.metros || [])
          setPreview(b.image_url) // Show existing image as preview
        } else {
          // Banner not found or not owned by this advertiser
          router.push('/advertiser/dashboard')
          return
        }
      } else {
        // Default dates for new banner
        const today = new Date().toISOString().split('T')[0]
        const inOneMonth = new Date(Date.now() + 30 * 86_400_000).toISOString().split('T')[0]
        setStartDate(today)
        setEndDate(inOneMonth)
      }

      setLoading(false)
    }
    init()
  }, [supabase, router, editId])

  /* ── File validation ──────────────────────────────────────────── */

  const validateFile = useCallback((f: File): Promise<string> => {
    return new Promise((resolve) => {
      if (!ALLOWED_TYPES.includes(f.type)) {
        resolve('File must be JPG, PNG, or WebP.')
        return
      }

      if (f.size > MAX_FILE_SIZE) {
        resolve(`File too large (${(f.size / 1024).toFixed(0)}KB). Maximum is 500KB.`)
        return
      }

      if (!bannerType) {
        resolve('Select a banner type first.')
        return
      }

      const bt = BANNER_TYPES.find(t => t.key === bannerType)
      if (!bt) {
        resolve('Invalid banner type.')
        return
      }

      const img = new window.Image()
      img.onload = () => {
        if (img.width !== bt.width || img.height !== bt.height) {
          resolve(`Image must be exactly ${bt.width}x${bt.height} pixels. Yours is ${img.width}x${img.height}.`)
        } else {
          resolve('')
        }
        URL.revokeObjectURL(img.src)
      }
      img.onerror = () => {
        resolve('Could not read image dimensions.')
        URL.revokeObjectURL(img.src)
      }
      img.src = URL.createObjectURL(f)
    })
  }, [bannerType])

  const handleFileSelect = useCallback(async (f: File) => {
    setFileError('')
    setFile(null)

    const error = await validateFile(f)
    if (error) {
      setFileError(error)
      return
    }

    setFile(f)
    setPreview(URL.createObjectURL(f))
  }, [validateFile])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFileSelect(f)
  }, [handleFileSelect])

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) handleFileSelect(f)
  }, [handleFileSelect])

  const clearFile = () => {
    setFile(null)
    // If editing, restore the original preview
    setPreview(existingBanner?.image_url || null)
    setFileError('')
    if (fileRef.current) fileRef.current.value = ''
  }

  /* ── Submit ───────────────────────────────────────────────────── */

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!advertiser) return

    // For new banners, file is required. For edits, file is optional (keep existing image).
    if (!editId && !file) return

    // Validate click URL
    try {
      const url = new URL(clickUrl)
      if (url.protocol !== 'https:') {
        setSubmitError('Click URL must use HTTPS.')
        return
      }
    } catch {
      setSubmitError('Enter a valid HTTPS URL for the click destination.')
      return
    }

    if (!bannerType) { setSubmitError('Select a banner type.'); return }
    if (!name.trim()) { setSubmitError('Enter a banner name.'); return }

    setSubmitting(true)
    setSubmitError('')

    try {
      const bt = BANNER_TYPES.find(t => t.key === bannerType)!
      let imageUrl = existingBanner?.image_url || ''

      // Upload new image if provided
      if (file) {
        const ext = file.name.split('.').pop()?.toLowerCase() || 'png'
        if (!ALLOWED_EXTS.includes(ext)) {
          setSubmitError('Invalid file extension.')
          setSubmitting(false)
          return
        }
        const fileName = `${advertiser.id}/${Date.now()}-${name.replace(/[^a-zA-Z0-9]/g, '_')}.${ext}`

        const { error: uploadError } = await supabase.storage
          .from('ad-banners')
          .upload(fileName, file, {
            contentType: file.type,
            upsert: false,
          })

        if (uploadError) {
          setSubmitError(`Upload failed: ${uploadError.message}`)
          setSubmitting(false)
          return
        }

        const { data: urlData } = supabase.storage
          .from('ad-banners')
          .getPublicUrl(fileName)

        imageUrl = urlData.publicUrl

        // If editing, delete old image from storage
        if (existingBanner?.image_url) {
          const oldPath = extractStoragePath(existingBanner.image_url)
          if (oldPath) {
            await supabase.storage.from('ad-banners').remove([oldPath])
          }
        }
      }

      if (editId && existingBanner) {
        // UPDATE existing banner
        const updateData: Record<string, unknown> = {
          name: name.trim(),
          banner_type: bannerType,
          width: bt.width,
          height: bt.height,
          click_url: clickUrl.trim(),
          start_date: startDate || null,
          end_date: endDate || null,
          rotation_weight: rotationWeight,
          metros: selectedMetros.length > 0 ? selectedMetros : advertiser.metros,
          updated_at: new Date().toISOString(),
        }

        // Only update image_url if a new file was uploaded
        if (file) {
          updateData.image_url = imageUrl
        }

        // If banner was rejected, resubmit as pending
        if (existingBanner.status === 'rejected') {
          updateData.status = 'pending'
          updateData.reject_reason = null
          updateData.reviewed_by = null
          updateData.reviewed_at = null
        }

        const { error: updateError } = await supabase
          .from('advertiser_banners')
          .update(updateData)
          .eq('id', editId)
          .eq('advertiser_id', advertiser.id)

        if (updateError) {
          setSubmitError(`Failed to update banner: ${updateError.message}`)
          setSubmitting(false)
          return
        }
      } else {
        // INSERT new banner
        const { error: insertError } = await supabase
          .from('advertiser_banners')
          .insert({
            advertiser_id: advertiser.id,
            name: name.trim(),
            banner_type: bannerType,
            width: bt.width,
            height: bt.height,
            image_url: imageUrl,
            click_url: clickUrl.trim(),
            status: 'pending',
            start_date: startDate || null,
            end_date: endDate || null,
            rotation_weight: rotationWeight,
            metros: selectedMetros.length > 0 ? selectedMetros : advertiser.metros,
          })

        if (insertError) {
          setSubmitError(`Failed to save banner: ${insertError.message}`)
          setSubmitting(false)
          return
        }
      }

      setSubmitted(true)
    } catch (err: any) {
      setSubmitError(err.message || 'An unexpected error occurred.')
    } finally {
      setSubmitting(false)
    }
  }

  /* ── Loading / Success states ─────────────────────────────────── */

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-surface)' }}>
        
        <div className="flex-1 flex items-center justify-center">
          <Loader2 size={32} className="animate-spin" style={{ color: 'var(--theme-primary)' }} />
        </div>
        
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-surface)' }}>
        
        <div className="flex-1 flex items-center justify-center px-4">
          <div
            className="w-full max-w-md rounded-2xl p-8 text-center"
            style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}
          >
            <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center" style={{ backgroundColor: '#05966920' }}>
              <Check size={32} style={{ color: '#059669' }} />
            </div>
            <h2
              className="text-xl font-bold mb-2"
              style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-text-primary)' }}
            >
              {editId ? 'Banner Updated' : 'Banner Submitted'}
            </h2>
            <p
              className="text-sm mb-6"
              style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}
            >
              {editId
                ? existingBanner?.status === 'rejected'
                  ? `Your banner "${name}" has been resubmitted for review.`
                  : `Your banner "${name}" has been updated successfully.`
                : `Your banner "${name}" has been submitted for review.`
              }
            </p>
            <div className="flex gap-3 justify-center">
              {!editId && (
                <button
                  onClick={() => {
                    setSubmitted(false)
                    setName('')
                    setBannerType('')
                    setClickUrl('')
                    setFile(null)
                    setPreview(null)
                    setRotationWeight(1)
                    setSelectedMetros([])
                    setExistingBanner(null)
                  }}
                  className="px-4 py-2 rounded-lg text-sm font-medium border transition-colors"
                  style={{ borderColor: 'var(--theme-card-border)', color: 'var(--theme-text-secondary)' }}
                >
                  Upload Another
                </button>
              )}
              <button
                onClick={() => router.push('/advertiser/dashboard')}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors"
                style={{ backgroundColor: 'var(--theme-primary)' }}
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        </div>
        
      </div>
    )
  }

  if (!advertiser) return null

  const selectedType = BANNER_TYPES.find(t => t.key === bannerType)
  const availableMetros = advertiser.metros?.includes('all') ? [] : (advertiser.metros || [])
  const isEditing = !!editId && !!existingBanner
  const hasImage = !!file || (isEditing && !!existingBanner?.image_url)

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--theme-surface)' }}>
      

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <button
            onClick={() => router.push('/advertiser/dashboard')}
            className="p-2 rounded-lg transition-colors"
            style={{ color: 'var(--theme-text-secondary)', border: '1px solid var(--theme-card-border)' }}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1
              className="text-2xl font-bold"
              style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-primary)' }}
            >
              {isEditing ? 'Edit Banner' : 'Upload Banner'}
            </h1>
            <p className="text-sm" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
              {isEditing
                ? existingBanner?.status === 'rejected'
                  ? 'Fix and resubmit your rejected banner'
                  : 'Update your banner details or replace the image'
                : 'Submit a new banner for review'
              }
            </p>
          </div>
        </div>

        {/* Rejected notice */}
        {isEditing && existingBanner?.status === 'rejected' && (
          <div
            className="flex items-start gap-2 text-sm rounded-lg px-4 py-3 mb-6"
            style={{ backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}
          >
            <AlertTriangle size={16} className="shrink-0 mt-0.5" />
            <span>This banner was rejected. Make changes and save to resubmit for review.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Banner Name */}
          <FieldCard title="Banner Details" icon={<Hash size={16} />}>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
                Banner Name *
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Holiday Sale Banner"
                required
                className="w-full px-3 py-2.5 rounded-lg text-sm transition-all focus:outline-none focus:ring-2"
                style={{
                  fontFamily: 'var(--theme-font-body)',
                  border: '1px solid var(--theme-card-border)',
                  backgroundColor: 'var(--theme-surface)',
                  color: 'var(--theme-text-primary)',
                }}
              />
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium mb-1.5" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
                Click URL * <span className="text-[10px]">(must be HTTPS)</span>
              </label>
              <div className="relative">
                <LinkIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--theme-text-muted)' }} />
                <input
                  type="url"
                  value={clickUrl}
                  onChange={e => setClickUrl(e.target.value)}
                  placeholder="https://yourbusiness.com/landing"
                  required
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg text-sm transition-all focus:outline-none focus:ring-2"
                  style={{
                    fontFamily: 'var(--theme-font-body)',
                    border: '1px solid var(--theme-card-border)',
                    backgroundColor: 'var(--theme-surface)',
                    color: 'var(--theme-text-primary)',
                  }}
                />
              </div>
            </div>
          </FieldCard>

          {/* Banner Type */}
          <FieldCard title="Banner Type" icon={<ImageIcon size={16} />}>
            <div className="grid grid-cols-2 gap-3">
              {BANNER_TYPES.map(bt => (
                <button
                  key={bt.key}
                  type="button"
                  onClick={() => {
                    setBannerType(bt.key)
                    // Clear new file if type changes (dimensions may differ)
                    if (file) {
                      setFile(null)
                      setPreview(existingBanner?.image_url || null)
                      setFileError('')
                      if (fileRef.current) fileRef.current.value = ''
                    }
                  }}
                  className="p-3 rounded-lg text-left transition-all border-2"
                  style={{
                    borderColor: bannerType === bt.key ? 'var(--theme-primary)' : 'var(--theme-card-border)',
                    backgroundColor: bannerType === bt.key ? 'var(--theme-primary-bg, rgba(123,31,31,0.05))' : 'var(--theme-surface)',
                  }}
                >
                  <div
                    className="text-sm font-semibold"
                    style={{
                      fontFamily: 'var(--theme-font-heading)',
                      color: bannerType === bt.key ? 'var(--theme-primary)' : 'var(--theme-text-primary)',
                    }}
                  >
                    {bt.label}
                  </div>
                  <div className="text-xs font-mono mt-0.5" style={{ color: 'var(--theme-text-muted)' }}>
                    {bt.width} x {bt.height}
                  </div>
                </button>
              ))}
            </div>
          </FieldCard>

          {/* File Upload */}
          <FieldCard title={isEditing ? 'Banner Image (replace optional)' : 'Banner Image'} icon={<Upload size={16} />}>
            {selectedType && (
              <p className="text-xs mb-3" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-muted)' }}>
                Required: {selectedType.width}x{selectedType.height}px, JPG/PNG/WebP, max 500KB
              </p>
            )}

            {/* Current image preview (editing with no new file) */}
            {isEditing && !file && preview && (
              <div className="relative rounded-xl overflow-hidden border mb-3" style={{ borderColor: 'var(--theme-card-border)' }}>
                <img src={preview} alt="Current banner" className="w-full object-contain" style={{ maxHeight: 300, backgroundColor: '#f9f9f9' }} />
                <div className="p-3 flex items-center justify-between text-xs" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)', backgroundColor: 'var(--theme-surface)' }}>
                  <span>Current image</span>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors"
                    style={{ color: 'var(--theme-primary)', borderColor: 'var(--theme-card-border)' }}
                  >
                    <Pencil size={12} />
                    Replace Image
                  </button>
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp"
                  onChange={handleInputChange}
                  className="hidden"
                />
              </div>
            )}

            {/* Upload zone (new banner, or editing with new file selected, or editing with no current image) */}
            {(!preview || file) && (
              <>
                {!file ? (
                  <div
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
                      dragOver ? 'border-blue-400' : ''
                    }`}
                    style={{
                      borderColor: dragOver ? undefined : 'var(--theme-card-border)',
                      backgroundColor: dragOver ? '#EFF6FF' : 'var(--theme-surface)',
                    }}
                    onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={handleDrop}
                    onClick={() => fileRef.current?.click()}
                  >
                    <Upload size={32} className="mx-auto mb-3" style={{ color: 'var(--theme-text-muted)' }} />
                    <p className="text-sm font-medium" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
                      Drag and drop your banner image here
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                      or click to browse
                    </p>
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.webp"
                      onChange={handleInputChange}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border" style={{ borderColor: 'var(--theme-card-border)' }}>
                    <img src={preview!} alt="Preview" className="w-full object-contain" style={{ maxHeight: 300, backgroundColor: '#f9f9f9' }} />
                    <button
                      type="button"
                      onClick={clearFile}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-white/90 shadow-lg border border-gray-200 hover:bg-white transition-colors"
                    >
                      <X size={14} className="text-gray-600" />
                    </button>
                    <div className="p-3 text-xs" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)', backgroundColor: 'var(--theme-surface)' }}>
                      {file.name} &middot; {(file.size / 1024).toFixed(0)}KB
                      {isEditing && <span className="ml-2 text-green-600 font-medium">(new image)</span>}
                    </div>
                  </div>
                )}
              </>
            )}

            {fileError && (
              <div className="mt-3 flex items-start gap-2 text-xs rounded-lg px-3 py-2" style={{ backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
                <AlertTriangle size={13} className="shrink-0 mt-0.5" />
                <span>{fileError}</span>
              </div>
            )}

            {!bannerType && !file && !isEditing && (
              <p className="mt-3 text-xs" style={{ color: 'var(--theme-text-muted)', fontFamily: 'var(--theme-font-body)' }}>
                Select a banner type above first, then upload the image.
              </p>
            )}
          </FieldCard>

          {/* Schedule & Weight */}
          <FieldCard title="Schedule & Rotation" icon={<Calendar size={16} />}>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2"
                  style={{
                    fontFamily: 'var(--theme-font-body)',
                    border: '1px solid var(--theme-card-border)',
                    backgroundColor: 'var(--theme-surface)',
                    color: 'var(--theme-text-primary)',
                  }}
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none focus:ring-2"
                  style={{
                    fontFamily: 'var(--theme-font-body)',
                    border: '1px solid var(--theme-card-border)',
                    backgroundColor: 'var(--theme-surface)',
                    color: 'var(--theme-text-primary)',
                  }}
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="block text-xs font-medium mb-1.5" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-secondary)' }}>
                Rotation Weight (1-10)
              </label>
              <div className="flex items-center gap-3">
                <Gauge size={14} style={{ color: 'var(--theme-text-muted)' }} />
                <input
                  type="range"
                  min={1}
                  max={10}
                  value={rotationWeight}
                  onChange={e => setRotationWeight(parseInt(e.target.value))}
                  className="flex-1"
                />
                <span className="text-sm font-mono w-6 text-right" style={{ color: 'var(--theme-text-primary)' }}>
                  {rotationWeight}
                </span>
              </div>
              <p className="text-[10px] mt-1" style={{ color: 'var(--theme-text-muted)' }}>
                Higher weight = shown more often relative to your other banners
              </p>
            </div>
          </FieldCard>

          {/* Metro Targeting */}
          {availableMetros.length > 0 && (
            <FieldCard title="Metro Targeting" icon={<Gauge size={16} />}>
              <p className="text-xs mb-3" style={{ fontFamily: 'var(--theme-font-body)', color: 'var(--theme-text-muted)' }}>
                Choose which metros to show this banner in (from your service area). Leave all unchecked to target all your metros.
              </p>
              <div className="flex flex-wrap gap-2">
                {availableMetros.map(metro => (
                  <button
                    key={metro}
                    type="button"
                    onClick={() => {
                      setSelectedMetros(prev =>
                        prev.includes(metro) ? prev.filter(m => m !== metro) : [...prev, metro]
                      )
                    }}
                    className="px-3 py-1.5 rounded-full text-xs font-medium border transition-all"
                    style={{
                      borderColor: selectedMetros.includes(metro) ? 'var(--theme-primary)' : 'var(--theme-card-border)',
                      backgroundColor: selectedMetros.includes(metro) ? 'var(--theme-primary-bg, rgba(123,31,31,0.05))' : 'transparent',
                      color: selectedMetros.includes(metro) ? 'var(--theme-primary)' : 'var(--theme-text-secondary)',
                    }}
                  >
                    {selectedMetros.includes(metro) && <Check size={10} className="inline mr-1" />}
                    {metro}
                  </button>
                ))}
              </div>
            </FieldCard>
          )}

          {/* Error */}
          {submitError && (
            <div className="flex items-start gap-2 text-sm rounded-lg px-4 py-3" style={{ backgroundColor: '#FEF2F2', color: '#DC2626', border: '1px solid #FECACA' }}>
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push('/advertiser/dashboard')}
              className="px-5 py-2.5 rounded-lg text-sm font-medium border transition-colors"
              style={{ borderColor: 'var(--theme-card-border)', color: 'var(--theme-text-secondary)' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !hasImage || !bannerType || !name.trim() || !clickUrl.trim()}
              className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium text-white transition-colors disabled:opacity-50"
              style={{ backgroundColor: 'var(--theme-primary)' }}
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : isEditing ? <Pencil size={16} /> : <Upload size={16} />}
              {submitting
                ? (isEditing ? 'Saving...' : 'Uploading...')
                : (isEditing
                    ? existingBanner?.status === 'rejected' ? 'Resubmit for Review' : 'Save Changes'
                    : 'Submit for Review')
              }
            </button>
          </div>
        </form>
      </main>

      
    </div>
  )
}

/* ── Helpers ────────────────────────────────────────────────────── */

function FieldCard({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-xl p-5" style={{ backgroundColor: 'var(--theme-card)', border: '1px solid var(--theme-card-border)' }}>
      <h3
        className="flex items-center gap-2 text-sm font-bold mb-4 pb-2"
        style={{ fontFamily: 'var(--theme-font-heading)', color: 'var(--theme-text-primary)', borderBottom: '1px solid var(--theme-card-border)' }}
      >
        <span style={{ color: 'var(--theme-primary)' }}>{icon}</span>
        {title}
      </h3>
      {children}
    </div>
  )
}

function extractStoragePath(imageUrl: string): string | null {
  const match = imageUrl.match(/\/storage\/v1\/object\/public\/ad-banners\/(.+)/)
  return match ? match[1] : null
}
