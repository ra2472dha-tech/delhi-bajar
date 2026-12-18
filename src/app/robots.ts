import type { MetadataRoute } from 'next';
import { getDatabase } from '@/lib/store';
import { getCanonicalBase } from '@/lib/board';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const db = await getDatabase();
  const base = getCanonicalBase(db.settings.siteUrl);

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/admin/'],
      },
    ],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
