import type { Metadata } from 'next';
import { WeatherDashboardClient } from '@/components/WeatherDashboardClient';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://weatheraether.vercel.app';

type CityPageProps = {
  params: Promise<{ slug: string }>;
};

function slugToCityName(slug: string): string {
  const decoded = decodeURIComponent(slug || 'jakarta').trim();
  return decoded
    .split(/[-_]+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

export async function generateMetadata({ params }: CityPageProps): Promise<Metadata> {
  const { slug } = await params;
  const city = slugToCityName(slug);
  const ogUrl = `/api/og?city=${encodeURIComponent(city)}`;
  const canonicalUrl = `${SITE_URL}/city/${encodeURIComponent(slug.toLowerCase())}`;

  return {
    title: `Cuaca ${city} Hari Ini — Radar, Nowcast 15 Menit & Multi-Model | WeatherAether`,
    description: `Prakiraan cuaca real-time ${city}: nowcast hujan 15 menit, perbandingan model ECMWF & GFS, indeks UV aktual, AQI, radar Doppler, dan peringatan gempa.`,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: `Cuaca ${city} Hari Ini — WeatherAether Live Telemetry`,
      description: `Nowcast presipitasi 2 jam, radar Doppler, UV aktual, dan prakiraan 5 hari untuk ${city}.`,
      url: canonicalUrl,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: `WeatherAether — ${city}` }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `Cuaca ${city} Hari Ini — WeatherAether`,
      description: `Telemetri cuaca real-time, radar Doppler, dan nowcast 15 menit untuk ${city}.`,
      images: [ogUrl],
    },
  };
}

export default async function CityWeatherPage({ params }: CityPageProps) {
  const { slug } = await params;
  const city = slugToCityName(slug);

  const cityJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `Cuaca ${city} Hari Ini — WeatherAether`,
    url: `${SITE_URL}/city/${encodeURIComponent(slug.toLowerCase())}`,
    about: {
      '@type': 'City',
      name: city,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(cityJsonLd) }}
      />
      <WeatherDashboardClient section="overview" initialCity={city} />
    </>
  );
}
