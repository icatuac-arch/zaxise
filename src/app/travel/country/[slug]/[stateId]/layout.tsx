import { Metadata } from 'next';
import { COUNTRIES } from '@/data/travel/destinations';

type Props = {
  params: Promise<{ slug: string; stateId: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  'use cache';
  const { slug, stateId } = await params;
  const country = COUNTRIES.find((c) => c.slug === slug);
  if (!country) return { title: 'State Not Found' };
  const state = country.states.find((s) => s.id === stateId);
  if (!state) return { title: 'State Not Found' };

  const canonicalPath = `/travel/country/${slug}/${stateId}`;
  // If a city shares the state's name, differentiate the state title
  const hasSameNameCity = state.cities.some((c) => c.name === state.name);
  const regionLabel = hasSameNameCity ? `${state.name} Region` : state.name;
  const title = `${regionLabel} — ${country.name} Travel Guide`;
  const description = `Explore ${regionLabel}, ${country.name}: top cities, attractions, and travel tips for your trip.`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalPath,
    },
    openGraph: {
      type: 'article',
      title,
      description,
      url: canonicalPath,
      siteName: 'Jayoti',
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-image.png'],
    },
  };
}

export default function StateLayout({ children }: Props) {
  return <>{children}</>;
}
