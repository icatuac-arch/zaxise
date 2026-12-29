'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Search,
  ArrowRight,
  QrCode,
  Sparkles,
  Zap,
  Shield,
  Globe,
  FileText,
  Scissors,
  Minimize2,
  RotateCw,
  ArrowUpDown,
  FileSearch,
  Stamp,
  Merge,
  Eraser,
  Maximize2,
  RefreshCw,
  Crop,
  FileCode,
  FileImage,
  Camera,
  Star,
  LayoutGrid,
  Smartphone,
  Droplets,
  Ratio,
  Key,
  Braces,
  Binary,
  Link2,
  Palette,
  Hash,
  AlignLeft,
  Regex,
  Eye,
  GitCompare,
  Fingerprint,
  CalendarClock,
  FileDown,
  CaseSensitive,
  Replace,
  Table2,
  SplitSquareHorizontal,
  Link as LinkIcon,
  Timer,
  Coffee,
  Watch,
  StickyNote,
  CheckSquare,
  Paintbrush,
  Square,
  Image as ImageIcon,
  Code2,
  Type,
  Clock,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

/* ─── Types ─── */

interface Tool {
  name: string
  href: string
  desc: string
  icon: LucideIcon
  category?: string
}

interface Category {
  name: string
  icon: LucideIcon
  color: string
  tools: Tool[]
}

/* ─── Tool Data ─── */

const CATEGORIES: Category[] = [
  {
    name: 'PDF Tools',
    icon: FileText,
    color: '#EF4444',
    tools: [
      { name: 'PDF Merge', href: '/tools/pdf-merge', desc: 'Merge multiple PDFs into one', icon: Merge },
      { name: 'PDF Compress', href: '/tools/pdf-compress', desc: 'Reduce PDF file size', icon: Minimize2 },
      { name: 'PDF to Image', href: '/tools/pdf-to-image', desc: 'Convert PDF pages to images', icon: FileImage },
      { name: 'PDF Split', href: '/tools/pdf-split', desc: 'Extract or split PDF pages', icon: Scissors },
      { name: 'PDF Rotate', href: '/tools/pdf-rotate', desc: 'Rotate individual PDF pages', icon: RotateCw },
      { name: 'PDF to Text', href: '/tools/pdf-to-text', desc: 'Extract text content from PDFs', icon: FileSearch },
      { name: 'PDF Reorder', href: '/tools/pdf-reorder', desc: 'Drag and drop to reorder pages', icon: ArrowUpDown },
      { name: 'PDF Watermark', href: '/tools/pdf-watermark', desc: 'Add text watermarks to PDFs', icon: Stamp },
      { name: 'Image to PDF', href: '/tools/image-to-pdf', desc: 'Convert images to PDF', icon: FileImage },
    ],
  },
  {
    name: 'Image Tools',
    icon: ImageIcon,
    color: '#F59E0B',
    tools: [
      { name: 'Background Remover', href: '/tools/remove-bg', desc: 'Remove image backgrounds instantly', icon: Eraser },
      { name: 'Image Compress', href: '/tools/image-compress', desc: 'Reduce file size with quality control', icon: Minimize2 },
      { name: 'Image Resize', href: '/tools/image-resize', desc: 'Resize images to exact dimensions', icon: Maximize2 },
      { name: 'Image Convert', href: '/tools/image-convert', desc: 'Convert between JPG, PNG, WebP', icon: RefreshCw },
      { name: 'Image Crop', href: '/tools/image-crop', desc: 'Crop images precisely', icon: Crop },
      { name: 'SVG to PNG', href: '/tools/svg-to-png', desc: 'Convert SVG to raster images', icon: FileCode },
      { name: 'Passport Photo', href: '/tools/passport-photo', desc: 'Create passport-size photos', icon: Camera },
      { name: 'Aspect Ratio', href: '/tools/aspect-ratio', desc: 'Calculate image & video ratios', icon: Ratio },
      { name: 'Favicon Generator', href: '/tools/favicon', desc: 'Create favicons from images', icon: Star },
      { name: 'Image Collage', href: '/tools/image-collage', desc: 'Combine images into a grid', icon: LayoutGrid },
      { name: 'Image Watermark', href: '/tools/image-watermark', desc: 'Add text watermarks to images', icon: Droplets },
      { name: 'Screenshot Mockup', href: '/tools/screenshot-mockup', desc: 'Place screenshots in device frames', icon: Smartphone },
    ],
  },
  {
    name: 'Developer Tools',
    icon: Code2,
    color: '#6366F1',
    tools: [
      { name: 'JSON Formatter', href: '/tools/json-formatter', desc: 'Format and validate JSON', icon: Braces },
      { name: 'Color Picker', href: '/tools/color-picker', desc: 'Pick and convert colors', icon: Palette },
      { name: 'Regex Tester', href: '/tools/regex-tester', desc: 'Test regex patterns with live highlighting', icon: Regex },
      { name: 'Base64 Encoder', href: '/tools/base64', desc: 'Encode and decode Base64', icon: Binary },
      { name: 'Diff Checker', href: '/tools/diff-checker', desc: 'Compare two texts side by side', icon: GitCompare },
      { name: 'UUID Generator', href: '/tools/uuid-generator', desc: 'Generate UUIDs in bulk', icon: Fingerprint },
      { name: 'URL Encoder', href: '/tools/url-encode', desc: 'Encode and decode URLs', icon: Link2 },
      { name: 'Markdown Preview', href: '/tools/markdown-preview', desc: 'Live markdown editor with preview', icon: Eye },
      { name: 'CSS Gradient', href: '/tools/css-gradient', desc: 'Build CSS gradients visually', icon: Paintbrush },
      { name: 'Box Shadow', href: '/tools/box-shadow', desc: 'Design CSS box shadows', icon: Square },
      { name: 'Cron Builder', href: '/tools/cron-builder', desc: 'Build and explain cron expressions', icon: CalendarClock },
      { name: 'HTML to Markdown', href: '/tools/html-to-markdown', desc: 'Convert HTML to markdown', icon: FileDown },
    ],
  },
  {
    name: 'Text Tools',
    icon: Type,
    color: '#8B5CF6',
    tools: [
      { name: 'Text Counter', href: '/tools/text-counter', desc: 'Count words, characters, sentences', icon: Hash },
      { name: 'Case Converter', href: '/tools/case-converter', desc: 'UPPER, lower, camelCase, snake_case...', icon: CaseSensitive },
      { name: 'Lorem Ipsum', href: '/tools/lorem-ipsum', desc: 'Generate placeholder text', icon: AlignLeft },
      { name: 'Find & Replace', href: '/tools/find-replace', desc: 'Bulk find and replace in text', icon: Replace },
      { name: 'Text Diff', href: '/tools/text-diff', desc: 'Character-level text comparison', icon: SplitSquareHorizontal },
      { name: 'Slug Generator', href: '/tools/slug-generator', desc: 'Create URL-friendly slugs', icon: LinkIcon },
      { name: 'CSV to JSON', href: '/tools/csv-json', desc: 'Convert CSV to JSON and vice versa', icon: Table2 },
    ],
  },
  {
    name: 'Security Tools',
    icon: Shield,
    color: '#10B981',
    tools: [
      { name: 'Password Generator', href: '/tools/password-gen', desc: 'Generate strong, secure passwords', icon: Key },
    ],
  },
  {
    name: 'Time Tools',
    icon: Clock,
    color: '#F59E0B',
    tools: [
      { name: 'World Clock', href: '/tools/world-clock', desc: 'World clock and timezone converter', icon: Timer },
      { name: 'Pomodoro Timer', href: '/tools/pomodoro', desc: 'Focus timer with work/break sessions', icon: Coffee },
      { name: 'Stopwatch', href: '/tools/stopwatch', desc: 'Stopwatch with lap times', icon: Watch },
    ],
  },
  {
    name: 'Everyday Tools',
    icon: CheckSquare,
    color: '#EC4899',
    tools: [
      { name: 'Notes / Scratchpad', href: '/tools/notes', desc: 'Quick notes saved locally', icon: StickyNote },
      { name: 'Checklist Maker', href: '/tools/checklist', desc: 'Create and manage checklists', icon: CheckSquare },
    ],
  },
]

const QR_TOOL: Tool = {
  name: 'QR Code Generator',
  href: '/tools/qr-generator',
  desc: 'Create QR codes for URLs, WiFi, vCards, events, and more. Customize colors, add your logo, choose dot styles, and export as PNG, SVG, or JPG.',
  icon: QrCode,
}

const ALL_TOOLS: Tool[] = [
  ...CATEGORIES.flatMap((c) => c.tools.map((t) => ({ ...t, category: c.name }))),
  { ...QR_TOOL, category: 'QR Code' },
]

const POPULAR_TOOL_NAMES = [
  'PDF Merge', 'Background Remover', 'Image Resize', 'Image Compress',
  'JSON Formatter', 'QR Code Generator', 'Password Generator', 'Color Picker',
  'PDF Split', 'Image Crop', 'Base64 Encoder', 'Diff Checker',
]

const CATEGORY_EMOJIS: Record<string, string> = {
  'PDF Tools': '📄',
  'Image Tools': '🖼️',
  'Developer Tools': '💻',
  'Text Tools': '📝',
  'Security Tools': '🔒',
  'Time Tools': '⏰',
  'Everyday Tools': '🛠️',
  'QR Code': '📱',
}

const CATEGORY_GRADIENTS: Record<string, string> = {
  'PDF Tools': 'from-red-500 to-rose-600',
  'Image Tools': 'from-amber-500 to-orange-600',
  'Developer Tools': 'from-indigo-500 to-violet-600',
  'Text Tools': 'from-emerald-500 to-teal-600',
  'Security Tools': 'from-slate-600 to-slate-800',
  'Time Tools': 'from-blue-500 to-cyan-600',
  'Everyday Tools': 'from-pink-500 to-fuchsia-600',
  'QR Code': 'from-green-500 to-emerald-600',
}

/* ─── Main Page ─── */

export default function ToolsHomePage() {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    if (!search.trim()) return null
    const words = search.toLowerCase().trim().split(/\s+/).filter(Boolean)
    return ALL_TOOLS.filter((t) => {
      const haystack = `${t.name} ${t.desc} ${t.category || ''}`.toLowerCase()
      return words.every((word) => haystack.includes(word))
    })
  }, [search])

  const popularTools = useMemo(() => {
    return POPULAR_TOOL_NAMES.map((name) => ALL_TOOLS.find((t) => t.name === name)).filter(Boolean) as Tool[]
  }, [])

  const categoriesWithQR = useMemo(() => {
    return [
      ...CATEGORIES,
      { name: 'QR Code', icon: QrCode, color: '#10B981', tools: [QR_TOOL] },
    ]
  }, [])

  return (
    <div className="min-h-screen bg-white">
      {/* ═══ HERO — Bold gradient with search ═══ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700" />
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '32px 32px' }} />
        <div className="relative mx-auto max-w-5xl px-4 py-10 md:py-14 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm px-4 py-1.5 mb-5">
            <Shield className="h-3.5 w-3.5 text-emerald-300" />
            <span style={{color:"rgba(255,255,255,0.9)"}} className="text-xs font-medium">100% Private — files never leave your browser</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-3 tracking-tight" style={{ color: '#FFFFFF' }}>
            {ALL_TOOLS.length} Free Tools.{' '}
            <span className="bg-gradient-to-r from-amber-300 to-orange-300 bg-clip-text text-transparent">Zero Limits.</span>
          </h1>
          <p className="text-base md:text-lg text-indigo-200 max-w-xl mx-auto mb-6">
            PDF, image, developer, and text tools — all browser-based, all free.
          </p>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="What do you need? (e.g. 'merge pdf', 'resize image')"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-2xl border-0 bg-white py-4 pl-12 pr-4 text-sm text-gray-900 placeholder:text-gray-400 shadow-2xl shadow-black/20 focus:ring-4 focus:ring-white/30 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Search Results */}
      {filtered ? (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-lg font-bold text-gray-900 mb-4">
            {filtered.length} result{filtered.length !== 1 ? 's' : ''} for &ldquo;{search}&rdquo;
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((t) => (
              <Link key={t.href} href={t.href} className="group flex items-center gap-3 rounded-xl border border-gray-200 bg-white p-4 hover:border-indigo-300 hover:shadow-md transition-all">
                <div className="rounded-lg bg-indigo-50 p-2 group-hover:bg-indigo-100 transition-colors">
                  <t.icon className="h-5 w-5 text-indigo-600" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900 text-sm group-hover:text-indigo-600 transition-colors">{t.name}</h3>
                  <p className="text-xs text-gray-500 truncate">{t.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <>
          {/* ═══ CATEGORIES — Colorful gradient cards ═══ */}
          <section className="mx-auto max-w-6xl px-4 py-12">
            <div className="flex items-center gap-2 mb-6">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <h2 className="text-xl font-bold text-gray-900">Browse by Category</h2>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {categoriesWithQR.map((cat) => {
                const gradient = CATEGORY_GRADIENTS[cat.name] || 'from-gray-500 to-gray-700'
                const emoji = CATEGORY_EMOJIS[cat.name] || '🔧'
                const catId = `cat-${cat.name.replace(/\s+/g, '-')}`
                return (
                  <button
                    key={cat.name}
                    onClick={() => {
                      const el = document.getElementById(catId)
                      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
                    }}
                    className={`group relative rounded-2xl bg-gradient-to-br ${gradient} p-5 text-white overflow-hidden transition-all duration-300 hover:scale-[1.03] hover:shadow-xl text-left`}
                  >
                    <div className="absolute top-2 right-2 text-4xl opacity-20 group-hover:opacity-30 transition-opacity">{emoji}</div>
                    <div className="relative">
                      <cat.icon className="h-6 w-6 mb-3 opacity-90" />
                      <h3 className="font-bold text-sm mb-0.5">{cat.name}</h3>
                      <p className="text-xs text-white/70">{cat.tools.length} tool{cat.tools.length !== 1 ? 's' : ''} ↓</p>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/0 group-hover:bg-white/20 transition-all" />
                  </button>
                )
              })}
            </div>
          </section>

          {/* ═══ POPULAR TOOLS — Icon grid ═══ */}
          <section className="bg-gray-50 border-y border-gray-100">
            <div className="mx-auto max-w-6xl px-4 py-12">
              <div className="flex items-center gap-2 mb-6">
                <Zap className="h-5 w-5 text-amber-500" />
                <h2 className="text-xl font-bold text-gray-900">Most Popular</h2>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {popularTools.map((tool) => (
                  <Link
                    key={tool.href}
                    href={tool.href}
                    className="group flex items-center gap-3 rounded-xl bg-white border border-gray-200 p-4 hover:border-indigo-300 hover:shadow-lg transition-all duration-200"
                  >
                    <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-purple-50 p-2.5 group-hover:from-indigo-100 group-hover:to-purple-100 transition-colors">
                      <tool.icon className="h-5 w-5 text-indigo-600" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="font-semibold text-gray-900 text-sm group-hover:text-indigo-600 transition-colors">{tool.name}</h3>
                      <p className="text-[11px] text-gray-500 truncate">{tool.desc}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* ═══ ALL TOOLS — Grouped by category ═══ */}
          <section className="mx-auto max-w-6xl px-4 py-12">
            <div className="flex items-center gap-2 mb-8">
              <Globe className="h-5 w-5 text-indigo-600" />
              <h2 className="text-xl font-bold text-gray-900">All {ALL_TOOLS.length} Tools</h2>
            </div>
            <div className="space-y-10">
              {categoriesWithQR.map((cat) => {
                const gradient = CATEGORY_GRADIENTS[cat.name] || 'from-gray-500 to-gray-700'
                return (
                  <div key={cat.name} id={`cat-${cat.name.replace(/\s+/g, '-')}`} className="scroll-mt-20">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${gradient} flex items-center justify-center`}>
                        <cat.icon className="h-4 w-4 text-white" />
                      </div>
                      <h3 className="font-bold text-gray-900">{cat.name}</h3>
                      <span className="text-xs text-gray-400 bg-gray-100 rounded-full px-2 py-0.5">{cat.tools.length}</span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {cat.tools.map((tool) => (
                        <Link
                          key={tool.href}
                          href={tool.href}
                          className="group flex items-center gap-3 rounded-lg p-3 hover:bg-gray-50 transition-colors"
                        >
                          <tool.icon className="h-4 w-4 text-gray-400 group-hover:text-indigo-600 transition-colors flex-shrink-0" />
                          <div className="min-w-0">
                            <span className="text-sm font-medium text-gray-700 group-hover:text-indigo-600 transition-colors">{tool.name}</span>
                            <span className="text-xs text-gray-400 ml-2 hidden sm:inline">{tool.desc}</span>
                          </div>
                          <ArrowRight className="h-3 w-3 text-gray-300 opacity-0 group-hover:opacity-100 ml-auto flex-shrink-0 transition-opacity" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* ═══ CTA BANNER ═══ */}
          <section className="bg-gradient-to-r from-indigo-600 to-violet-600">
            <div className="mx-auto max-w-4xl px-4 py-10 text-center">
              <h2 className="text-2xl font-bold text-white mb-2">Ready to get started?</h2>
              <p className="text-indigo-200 text-sm mb-6">Pick any tool — no sign-up, no downloads, just results.</p>
              <div className="flex flex-wrap justify-center gap-4 text-sm">
                <Link href="/tools/pdf-merge" className="bg-white text-indigo-600 font-semibold px-6 py-2.5 rounded-xl hover:bg-indigo-50 transition-colors">
                  Merge PDFs
                </Link>
                <Link href="/tools/remove-bg" className="bg-white/10 border border-white/20 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-white/20 transition-colors">
                  Remove Background
                </Link>
                <Link href="/tools/json-formatter" className="bg-white/10 border border-white/20 text-white font-semibold px-6 py-2.5 rounded-xl hover:bg-white/20 transition-colors">
                  Format JSON
                </Link>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
