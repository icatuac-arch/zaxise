import type { Metadata } from 'next'
import { Suspense } from 'react'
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
    <div className="tools-section" style={{ background: '#FFFFFF', color: '#334155', fontFamily: "Inter, system-ui, sans-serif" }}>
      <Suspense fallback={<div className="min-h-screen p-8 text-center text-gray-500">Loading tool...</div>}>
        {children}
      </Suspense>
      <ToolsFooter />
    </div>
  )
}
