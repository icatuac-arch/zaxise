import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Color Picker',
  description: 'Pick colors and convert between HEX, RGB, HSL, and other formats.',
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
