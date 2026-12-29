import { Metadata } from 'next';
import { COUNTRIES } from '@/data/travel/destinations';

type Props = {
  params: Promise<{ slug: string; stateId: string; cityId: string }>;
  children: React.ReactNode;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  'use cache';
  const { slug, stateId, cityId } = await params;
  const country = COUNTRIES.find((c) => c.slug === slug);
  if (!country) return { title: 'City Not Found' };
  const state = country.states.find((s) => s.id === stateId);
  if (!state) return { title: 'City Not Found' };
  const city = state.cities.find((c) => c.id === cityId);
  if (!city) return { title: 'City Not Found' };

  const canonicalPath = `/travel/country/${slug}/${stateId}/${cityId}`;
  const title = city.name === state.name
    ? `${city.name} — ${country.name} Travel Guide`
    : `${city.name}, ${state.name} — ${country.name} Travel Guide`;
  const description = city.name === state.name
    ? `Explore ${city.name}, ${country.name}: top attractions, things to do, weather, accommodation tips, and travel planning.`
    : `Explore ${city.name} in ${state.name}, ${country.name}: top attractions, things to do, weather, accommodation tips, and travel planning.`;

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

export default function CityLayout({ children }: Props) {
  return <>{children}</>;
}
