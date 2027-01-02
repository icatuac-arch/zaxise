import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'World Food Guide',
  description:
    'Discover local dishes, restaurant recommendations, vegetarian and vegan options, halal dining, food etiquette, and street food safety tips worldwide.',
  alternates: { canonical: '/travel/food-guide' },
}

export default function FoodGuideLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
