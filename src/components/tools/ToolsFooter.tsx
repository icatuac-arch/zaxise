'use client'

import Link from 'next/link'

export default function ToolsFooter() {
  return (
    <footer className="bg-[#0F172A]">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand */}
          <div className="text-center md:text-left">
            <Link href="/tools" className="flex items-center gap-2.5 justify-center md:justify-start mb-2">
              <span className="font-extrabold text-lg text-white tracking-tight">
                Jayoti<span className="text-indigo-400">Tools</span>
              </span>
            </Link>
            <p className="mt-1 text-xs text-slate-400">
              Free browser-based tools. Your files never leave your device.
            </p>
          </div>

          {/* Links */}
          <div className="flex flex-wrap justify-center gap-6">
            <Link href="/tools" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">All Tools</Link>
            <Link href="/calc" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">Calculators</Link>
            <Link href="/time" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">Time & Space</Link>
            <Link href="/" className="text-sm text-slate-400 hover:text-indigo-400 transition-colors">Jayoti Home</Link>
          </div>
        </div>

        <div className="mt-8 text-center text-xs text-slate-500">
          &copy; 2026 Jayoti.com. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
