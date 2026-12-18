import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { getCachedDatabase } from '@/lib/store';
import { getCanonicalBase } from '@/lib/board';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const db = await getCachedDatabase();
  const base = getCanonicalBase(db.settings.siteUrl);
  return {
    title: 'About Us',
    description: `Learn about ${db.settings.siteName} — an independent informational portal providing Delhi Bajar, Gali, Desawar, Faridabad and Ghaziabad historical record charts.`,
    alternates: { canonical: `${base}/about` },
  };
}

export default async function AboutPage() {
  const db = await getCachedDatabase();
  const siteName = db.settings.siteName;

  return (
    <>
      <SiteHeader siteName={siteName} />
      <div id="section">
        <div
          id="container"
          style={{
            background: '#ffffff',
            border: '1px solid #cccccc',
            padding: '20px',
            marginTop: '12px',
            textAlign: 'left',
          }}
        >
          <h1 style={{ marginTop: 0, color: '#003399' }}>About {siteName}</h1>
          <p>
            <strong>{siteName}</strong> is an independent, non-transactional informational
            archive dedicated to organizing and displaying daily result schedules and historical
            monthly and yearly record charts for popular regional markets including{' '}
            <strong>Delhi Bajar</strong>, <strong>Desawar</strong>, <strong>Faridabad</strong>,{' '}
            <strong>Ghaziabad</strong>, <strong>Gali</strong>, and <strong>Shri Ganesh</strong>.
          </p>

          <h2>What We Provide</h2>
          <ul>
            <li>Fast daily informational updates with clear IST timestamps.</li>
            <li>
              Combined monthly comparison charts (<code>DLBZ</code>, <code>DSWR</code>,{' '}
              <code>FRBD</code>, <code>GZBD</code>, <code>GALI</code>) with month and year
              archive filters.
            </li>
            <li>Dedicated January-to-December yearly record charts for each individual market.</li>
            <li>Mobile-friendly, lightweight tables designed for instant reference.</li>
          </ul>

          <h2>Non-Transactional Notice</h2>
          <p>
            {siteName} does not operate any betting, gambling, or monetary exchange platform. All
            charts and figures published on this website are strictly for informational,
            journalistic, and statistical record-keeping purposes only.
          </p>

          <div style={{ marginTop: '20px', display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Link href="/" className="btn-primary" style={{ color: '#ffffff' }}>
              View Live Results
            </Link>
            <Link href="/contact" className="btn-secondary">
              Contact Us
            </Link>
          </div>
        </div>
      </div>
      <SiteFooter siteName={siteName} />
    </>
  );
}
