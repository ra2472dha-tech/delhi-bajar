import type { MetadataRoute } from 'next';
import { getCachedDatabase } from '@/lib/store';
import { getCanonicalBase } from '@/lib/board';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = await getCachedDatabase();
  const base = getCanonicalBase(db.settings.siteUrl);
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${base}/`,
      lastModified: now,
      changeFrequency: 'always',
      priority: 1.0,
    },
    {
      url: `${base}/chart`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${base}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${base}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${base}/privacy-policy`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${base}/terms-of-service`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  const gameRoutes: MetadataRoute.Sitemap = db.games
    .filter((g) => g.active)
    .map((g) => ({
      url: `${base}/${g.slug}/satta-result-chart/${g.code.toLowerCase()}`,
      lastModified: now,
      changeFrequency: 'daily',
      priority: g.code === 'DB' || g.highlight ? 0.9 : 0.75,
    }));

  return [...staticRoutes, ...gameRoutes];
}
