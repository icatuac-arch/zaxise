import type { Metadata } from 'next'
import { Suspense } from 'react'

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
    <div className="tools-section">
      <Suspense fallback={<div className="min-h-screen p-8 text-center text-gray-500">Loading tool...</div>}>
        {children}
      </Suspense>
    </div>
  )
}
