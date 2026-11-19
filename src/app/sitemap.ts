import type { MetadataRoute } from 'next';

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') || 'https://weatheraether.vercel.app';

export const SEO_CITY_SLUGS = [
  'jakarta',
  'bandung',
  'surabaya',
  'yogyakarta',
  'denpasar',
  'semarang',
  'medan',
  'makassar',
  'malang',
  'bogor',
  'palembang',
  'balikpapan',
  'manado',
  'singapore',
  'kuala-lumpur',
  'bangkok',
  'tokyo',
  'osaka',
  'seoul',
  'taipei',
  'hong-kong',
  'sydney',
  'melbourne',
  'dubai',
  'riyadh',
  'london',
  'paris',
  'berlin',
  'amsterdam',
  'new-york',
  'los-angeles',
  'san-francisco',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const corePages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: 'hourly', priority: 1.0 },
    { url: `${SITE_URL}/radar`, lastModified: now, changeFrequency: 'hourly', priority: 0.9 },
    { url: `${SITE_URL}/operational`, lastModified: now, changeFrequency: 'hourly', priority: 0.85 },
    { url: `${SITE_URL}/travel`, lastModified: now, changeFrequency: 'hourly', priority: 0.85 },
    { url: `${SITE_URL}/explore`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
  ];

  const cityPages: MetadataRoute.Sitemap = SEO_CITY_SLUGS.map((slug) => ({
    url: `${SITE_URL}/city/${slug}`,
    lastModified: now,
    changeFrequency: 'hourly',
    priority: 0.78,
  }));

  return [...corePages, ...cityPages];
}
