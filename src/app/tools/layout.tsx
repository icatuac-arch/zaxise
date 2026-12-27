import type { Metadata } from 'next'
import { Suspense } from 'react'
import ToolsNavbar from '@/components/tools/ToolsNavbar'
import ToolsFooter from '@/components/tools/ToolsFooter'

export const metadata: Metadata = {
  title: {
    default: 'Free Online Tools — Jayoti',
    template: '%s | Jayoti Tools',
  },
  description: 'Free browser-based tools for images, PDFs, text, and developers. No uploads, no signups, 100% private.',
  alternates: { canonical: '/tools' },
}

export default function ToolsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="tools-section min-h-screen flex flex-col bg-white text-slate-700 antialiased" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
      <ToolsNavbar />
      <main className="flex-1">
        <Suspense fallback={<div className="min-h-screen p-8 text-center text-gray-500">Loading tool...</div>}>
          {children}
        </Suspense>
      </main>
      <ToolsFooter />
    </div>
  )
}
