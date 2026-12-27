'use client';

import { useState, useCallback, useEffect } from 'react';
import Link from 'next/link';
import {
  Search, Lock, Upload, ArrowRight, ChevronDown, Copy, Check,
  FileText, Scissors, Minimize2, RotateCw, ArrowUpDown, FileSearch, Stamp, Merge,
  Eraser, Maximize2, RefreshCw, Crop, FileCode, FileImage, Camera, Star, LayoutGrid, Smartphone, Droplets, Ratio,
  Key, Braces, Binary, Link2, Palette, Hash, AlignLeft, Regex, Eye, GitCompare, Fingerprint, CalendarClock, FileDown,
  CaseSensitive, Replace, Table2, SplitSquareHorizontal, Link as LinkIcon,
  Timer, Coffee, Watch, StickyNote, CheckSquare, QrCode, Paintbrush, Square,
  Image as ImageIcon, Code2, Type, Shield, Clock,
  Infinity,
} from 'lucide-react';

/* ─── Tool Data ─── */

const CATEGORIES = [
  {
    name: 'PDF Tools', icon: FileText, color: '#EF4444',
    gradient: 'from-red-500/10 to-rose-500/10', border: 'border-red-200',
    pill: 'bg-red-50 text-red-700 hover:bg-red-100',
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
    name: 'Image Tools', icon: ImageIcon, color: '#F59E0B',
    gradient: 'from-amber-500/10 to-yellow-500/10', border: 'border-amber-200',
    pill: 'bg-amber-50 text-amber-700 hover:bg-amber-100',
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
    name: 'Developer Tools', icon: Code2, color: '#6366F1',
    gradient: 'from-indigo-500/10 to-violet-500/10', border: 'border-indigo-200',
    pill: 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100',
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
    name: 'Text Tools', icon: Type, color: '#8B5CF6',
    gradient: 'from-violet-500/10 to-purple-500/10', border: 'border-violet-200',
    pill: 'bg-violet-50 text-violet-700 hover:bg-violet-100',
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
    name: 'Security', icon: Shield, color: '#10B981',
    gradient: 'from-emerald-500/10 to-green-500/10', border: 'border-emerald-200',
    pill: 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
    tools: [
      { name: 'Password Generator', href: '/tools/password-gen', desc: 'Generate strong, secure passwords', icon: Key },
    ],
  },
  {
    name: 'Time Tools', icon: Clock, color: '#F59E0B',
    gradient: 'from-amber-500/10 to-orange-500/10', border: 'border-amber-200',
    pill: 'bg-amber-50 text-amber-700 hover:bg-amber-100',
    tools: [
      { name: 'World Clock', href: '/tools/world-clock', desc: 'World clock and timezone converter', icon: Timer },
      { name: 'Pomodoro Timer', href: '/tools/pomodoro', desc: 'Focus timer with work/break sessions', icon: Coffee },
      { name: 'Stopwatch', href: '/tools/stopwatch', desc: 'Stopwatch with lap times', icon: Watch },
    ],
  },
  {
    name: 'Everyday', icon: CheckSquare, color: '#EC4899',
    gradient: 'from-pink-500/10 to-rose-500/10', border: 'border-pink-200',
    pill: 'bg-pink-50 text-pink-700 hover:bg-pink-100',
    tools: [
      { name: 'QR Code Generator', href: '/tools/qr-generator', desc: 'Create QR codes for URLs, WiFi, and more', icon: QrCode },
      { name: 'Notes', href: '/tools/notes', desc: 'Quick notes saved locally', icon: StickyNote },
      { name: 'Checklist', href: '/tools/checklist', desc: 'Create and manage checklists', icon: CheckSquare },
    ],
  },
];

const ALL_TOOLS = CATEGORIES.flatMap((c) => c.tools.map((t) => ({ ...t, category: c.name })));

/* ─── Hero with Drop Zone ─── */
function DropZoneHero({ search, setSearch }: { search: string; setSearch: (s: string) => void }) {
  const [isDragOver, setIsDragOver] = useState(false);

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-purple-700">
      <div className="absolute top-0 left-1/4 w-64 h-64 bg-purple-400/15 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-64 h-64 bg-indigo-300/15 rounded-full blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4 py-8 md:py-10 text-center">
        <h1 className="text-3xl md:text-5xl font-extrabold text-white mb-3 tracking-tight">
          Drop a File. We&apos;ll Find the Right Tool.
        </h1>
        <p className="text-base text-indigo-200 max-w-2xl mx-auto mb-6">
          {ALL_TOOLS.length} browser-based tools for images, PDFs, developers, and more. 100% private.
        </p>

        <div
          onDragOver={(e) => { e.preventDefault(); setIsDragOver(true); }}
          onDragLeave={() => setIsDragOver(false)}
          onDrop={(e) => { e.preventDefault(); setIsDragOver(false); }}
          className={`mx-auto max-w-2xl rounded-2xl border-2 border-dashed p-6 mb-5 transition-all duration-300 cursor-pointer ${
            isDragOver ? 'border-white bg-white/20 scale-[1.02]' : 'border-indigo-300/50 bg-white/5 hover:bg-white/10 hover:border-indigo-300/80'
          }`}
        >
          <Upload className={`mx-auto h-10 w-10 mb-3 transition-all duration-300 ${isDragOver ? 'text-white scale-110' : 'text-indigo-300'}`} />
          {isDragOver ? (
            <p className="text-white font-semibold text-lg animate-pulse">Drop to find the right tool!</p>
          ) : (
            <p className="text-indigo-200 text-sm">Drop an image, PDF, or any file here — or search below</p>
          )}
        </div>

        <div className="relative max-w-xl mx-auto mb-5">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search tools... (e.g. 'compress pdf', 'resize image')"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-2xl border-0 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 placeholder:text-gray-400 focus:ring-4 focus:ring-white/30 focus:outline-none shadow-2xl shadow-black/20"
          />
        </div>

        <div className="flex items-center justify-center gap-6 text-sm text-indigo-200">
          <span className="flex items-center gap-1.5"><span className="font-bold text-white">{ALL_TOOLS.length}</span> Tools</span>
          <span className="w-1 h-1 rounded-full bg-indigo-400" />
          <span className="flex items-center gap-1.5"><span className="font-bold text-white">100%</span> Free</span>
          <span className="w-1 h-1 rounded-full bg-indigo-400" />
          <span className="flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> Works in Your Browser</span>
        </div>
      </div>
    </section>
  );
}

/* ─── Bento Grid ─── */
function BentoGrid() {
  const items = [
    { name: 'PDF Merge', href: '/tools/pdf-merge', className: 'md:col-span-2 md:row-span-2', bg: 'bg-gradient-to-br from-red-500 to-rose-600',
      visual: <div className="flex items-center justify-center gap-3"><div className="flex flex-col gap-1"><div className="w-12 h-16 rounded-md bg-white/30 border-2 border-white/50 flex items-center justify-center"><FileText className="h-6 w-6 text-white/80" /></div><div className="w-12 h-16 rounded-md bg-white/30 border-2 border-white/50 flex items-center justify-center"><FileText className="h-6 w-6 text-white/80" /></div></div><ArrowRight className="h-8 w-8 text-white/70" /><div className="w-16 h-20 rounded-md bg-white/40 border-2 border-white/70 flex items-center justify-center shadow-lg"><FileText className="h-8 w-8 text-white" /></div></div> },
    { name: 'Background Remover', href: '/tools/remove-bg', className: 'md:col-span-1 md:row-span-1', bg: 'bg-gradient-to-br from-amber-500 to-orange-600',
      visual: <Eraser className="h-10 w-10 text-white/80 mx-auto" /> },
    { name: 'Image Resize', href: '/tools/image-resize', className: 'md:col-span-1 md:row-span-2', bg: 'bg-gradient-to-br from-sky-500 to-cyan-600',
      visual: <div className="flex flex-col items-center gap-2"><div className="relative w-16 h-16 border-2 border-dashed border-white/50 rounded-md flex items-center justify-center"><ImageIcon className="h-6 w-6 text-white/70" /></div><div className="text-white/80 text-xs font-mono">1920 x 1080</div></div> },
    { name: 'Color Picker', href: '/tools/color-picker', className: 'md:col-span-1 md:row-span-1', bg: 'bg-gradient-to-br from-violet-500 to-purple-600',
      visual: <div className="flex gap-0.5 h-8 rounded-lg overflow-hidden mx-auto w-full max-w-[120px]">{['bg-red-400','bg-orange-400','bg-yellow-400','bg-green-400','bg-blue-400','bg-indigo-400','bg-purple-400'].map(c => <div key={c} className={`flex-1 ${c}`} />)}</div> },
    { name: 'JSON Formatter', href: '/tools/json-formatter', className: 'md:col-span-1 md:row-span-1', bg: 'bg-gradient-to-br from-indigo-500 to-blue-600',
      visual: <div className="font-mono text-xs text-left max-w-[120px] mx-auto leading-relaxed"><span className="text-yellow-300">{'{'}</span><br/><span className="text-white/50">{'  '}</span><span className="text-cyan-300">&quot;key&quot;</span><span className="text-white/70">: </span><span className="text-green-300">&quot;val&quot;</span><br/><span className="text-yellow-300">{'}'}</span></div> },
    { name: 'QR Code Generator', href: '/tools/qr-generator', className: 'md:col-span-1 md:row-span-1', bg: 'bg-gradient-to-br from-emerald-500 to-teal-600',
      visual: <QrCode className="h-10 w-10 text-white/80 mx-auto" /> },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Most Popular</h2>
      <p className="text-gray-500 mb-8">The tools people reach for every day</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[160px]">
        {items.map((item) => (
          <Link key={item.href} href={item.href} className={`group relative rounded-2xl ${item.bg} ${item.className} p-6 overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl`}>
            <div className="relative z-10 h-full flex flex-col justify-between">
              <div className="flex-1 flex items-center justify-center">{item.visual}</div>
              <div className="flex items-center justify-between mt-3">
                <span className="text-white font-semibold text-sm md:text-base">{item.name}</span>
                <span className="text-white/0 group-hover:text-white/90 text-xs font-medium transition-all duration-300 flex items-center gap-1">Open <ArrowRight className="h-3 w-3" /></span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ─── Category Strips ─── */
function CategoryStrips() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16">
      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Browse by Category</h2>
      <p className="text-gray-500 mb-8">Find exactly the tool you need</p>
      <div className="space-y-4">
        {CATEGORIES.map((cat) => (
          <div key={cat.name} className={`rounded-2xl bg-gradient-to-r ${cat.gradient} border ${cat.border} p-5 md:p-6`}>
            <div className="flex items-start md:items-center gap-4 flex-col md:flex-row">
              <div className="flex items-center gap-2.5 flex-shrink-0 min-w-[160px]">
                <cat.icon className="h-5 w-5" style={{ color: cat.color }} />
                <span className="font-bold text-gray-900 text-sm">{cat.name}</span>
              </div>
              <div className="flex gap-2 flex-wrap">
                {cat.tools.map((tool) => (
                  <Link key={tool.href} href={tool.href} className={`${cat.pill} px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 whitespace-nowrap hover:shadow-sm`}>
                    {tool.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ─── Live Demos ─── */
function LiveDemos() {
  const [color, setColor] = useState('#6366f1');
  const [text, setText] = useState('');
  const [password, setPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const generatePassword = useCallback(() => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let pw = '';
    for (let i = 0; i < 20; i++) pw += chars.charAt(Math.floor(Math.random() * chars.length));
    setPassword(pw); setCopied(false);
  }, []);

  useEffect(() => { generatePassword(); }, [generatePassword]);

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const hexToRgb = (hex: string) => { const r = parseInt(hex.slice(1, 3), 16); const g = parseInt(hex.slice(3, 5), 16); const b = parseInt(hex.slice(5, 7), 16); return `${r}, ${g}, ${b}`; };

  return (
    <section className="bg-gray-50 border-t border-gray-200">
      <div className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">Try it Right Here</h2>
        <p className="text-gray-500 mb-10">Mini tools that work instantly</p>
        <div className="grid gap-6 md:grid-cols-3">
          {/* Color Picker */}
          <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4"><Palette className="h-5 w-5 text-indigo-600" /><h3 className="font-semibold text-gray-900">Color Picker</h3></div>
            <div className="flex items-center gap-4 mb-4">
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="w-16 h-16 rounded-xl border-2 border-gray-200 cursor-pointer appearance-none bg-transparent [&::-webkit-color-swatch-wrapper]:p-0 [&::-webkit-color-swatch]:rounded-lg [&::-webkit-color-swatch]:border-0" />
              <div className="flex-1 h-16 rounded-xl border border-gray-200" style={{ backgroundColor: color }} />
            </div>
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm"><span className="text-gray-500">HEX</span><span className="font-mono font-medium text-gray-900">{color.toUpperCase()}</span></div>
              <div className="flex justify-between text-sm"><span className="text-gray-500">RGB</span><span className="font-mono font-medium text-gray-900">{hexToRgb(color)}</span></div>
            </div>
            <Link href="/tools/color-picker" className="mt-4 block text-center text-xs text-indigo-600 font-medium hover:text-indigo-800">Full Color Picker →</Link>
          </div>

          {/* Text Counter */}
          <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4"><Hash className="h-5 w-5 text-violet-600" /><h3 className="font-semibold text-gray-900">Text Counter</h3></div>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Start typing to count words and characters..." className="w-full h-28 rounded-xl border border-gray-200 p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 focus:outline-none resize-none" />
            <div className="flex gap-4 mt-3">
              <div className="flex-1 rounded-xl bg-violet-50 p-3 text-center"><div className="text-2xl font-bold text-violet-700">{wordCount}</div><div className="text-xs text-violet-500 mt-0.5">words</div></div>
              <div className="flex-1 rounded-xl bg-violet-50 p-3 text-center"><div className="text-2xl font-bold text-violet-700">{text.length}</div><div className="text-xs text-violet-500 mt-0.5">characters</div></div>
            </div>
            <Link href="/tools/text-counter" className="mt-4 block text-center text-xs text-violet-600 font-medium hover:text-violet-800">Full Text Counter →</Link>
          </div>

          {/* Password Generator */}
          <div className="rounded-2xl bg-white border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-4"><Key className="h-5 w-5 text-emerald-600" /><h3 className="font-semibold text-gray-900">Password Generator</h3></div>
            <div className="rounded-xl bg-gray-900 p-4 mb-4"><p className="font-mono text-sm text-emerald-400 break-all leading-relaxed min-h-[3rem]">{password}</p></div>
            <div className="flex gap-2">
              <button onClick={generatePassword} className="flex-1 rounded-xl bg-emerald-50 text-emerald-700 py-2.5 text-sm font-medium hover:bg-emerald-100 transition-colors">Generate New</button>
              <button onClick={() => { navigator.clipboard.writeText(password); setCopied(true); setTimeout(() => setCopied(false), 2000); }} className="flex items-center gap-1.5 rounded-xl bg-gray-100 text-gray-700 px-4 py-2.5 text-sm font-medium hover:bg-gray-200 transition-colors">
                {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}{copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <Link href="/tools/password-gen" className="mt-4 block text-center text-xs text-emerald-600 font-medium hover:text-emerald-800">Full Password Generator →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Trust Section ─── */
function TrustSection() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-16">
      <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-2">Why JayotiTools?</h2>
      <p className="text-gray-500 text-center mb-10">Built for privacy, speed, and simplicity</p>
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm hover:shadow-md transition-shadow">
          <div className="mx-auto mb-5 w-20 h-20 rounded-2xl bg-indigo-50 flex items-center justify-center"><Lock className="h-8 w-8 text-indigo-600" /></div>
          <h3 className="font-bold text-gray-900 mb-2 text-lg">100% Private</h3>
          <p className="text-sm text-gray-500">Everything runs in your browser. Your files are never uploaded to any server.</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm hover:shadow-md transition-shadow">
          <div className="mx-auto mb-5 w-20 h-20 rounded-2xl bg-amber-50 flex items-center justify-center"><Infinity className="h-10 w-10 text-amber-500" /></div>
          <h3 className="font-bold text-gray-900 mb-2 text-lg">No Limits</h3>
          <p className="text-sm text-gray-500">No file size limits, no daily caps, no watermarks. Use as much as you need, completely free.</p>
        </div>
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm hover:shadow-md transition-shadow">
          <div className="mx-auto mb-5 w-20 h-20 rounded-2xl bg-violet-50 flex items-center justify-center"><Smartphone className="h-8 w-8 text-violet-600" /></div>
          <h3 className="font-bold text-gray-900 mb-2 text-lg">Any Device</h3>
          <p className="text-sm text-gray-500">Works on any device with a modern browser. No app downloads or installations required.</p>
        </div>
      </div>
    </section>
  );
}

/* ─── All Tools A-Z ─── */
function AllToolsList() {
  const [isOpen, setIsOpen] = useState(false);
  const sorted = [...ALL_TOOLS].sort((a, b) => a.name.localeCompare(b.name));

  return (
    <section className="border-t border-gray-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12">
        <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center justify-between group">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 text-left">All {ALL_TOOLS.length} Tools A-Z</h2>
            <p className="text-gray-500 text-sm mt-1 text-left">Click to {isOpen ? 'collapse' : 'expand'} the full list</p>
          </div>
          <ChevronDown className={`h-6 w-6 text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        {isOpen && (
          <div className="mt-8 grid gap-x-8 gap-y-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {sorted.map((tool) => (
              <Link key={tool.href} href={tool.href} className="group flex items-center gap-2 py-2 text-sm text-gray-700 hover:text-indigo-600 transition-colors">
                <tool.icon className="h-4 w-4 text-gray-400 group-hover:text-indigo-500 flex-shrink-0" />
                <span className="truncate">{tool.name}</span>
                <span className="text-xs text-gray-400 ml-auto flex-shrink-0 hidden sm:inline">{tool.category}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── Main Page ─── */
export default function ToolsHomePage() {
  const [search, setSearch] = useState('');

  const filtered = search.trim()
    ? ALL_TOOLS.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()) || t.desc.toLowerCase().includes(search.toLowerCase()) || t.category.toLowerCase().includes(search.toLowerCase()))
    : null;

  return (
    <>
      <DropZoneHero search={search} setSearch={setSearch} />
      {filtered ? (
        <section className="mx-auto max-w-6xl px-4 py-12">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">{filtered.length} result{filtered.length !== 1 ? 's' : ''} for &ldquo;{search}&rdquo;</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((t) => (
              <Link key={t.href} href={t.href} className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-indigo-50 p-2"><t.icon className="h-5 w-5 text-indigo-600" /></div>
                  <div>
                    <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">{t.name}</h3>
                    <p className="text-sm text-gray-500 mt-1">{t.desc}</p>
                    <span className="text-xs text-gray-400 mt-1 block">{t.category}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <>
          <BentoGrid />
          <CategoryStrips />
          <LiveDemos />
          <TrustSection />
          <AllToolsList />
        </>
      )}
    </>
  );
}
