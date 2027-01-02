import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Travel Guides',
  description:
    'Browse curated travel guides — from first-time traveler tips to solo safety, budget travel, family trips, and more.',
  openGraph: {
    title: 'Travel Guides',
    description: 'Curated travel guides for every kind of traveler.',
  },
  alternates: { canonical: '/travel/guides' },
};

export default function GuidesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
