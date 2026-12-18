import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { getCachedDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Terms of Service & Disclaimer',
  description:
    'Terms of Service and Non-Transactional Informational Portal Disclaimer for Delhi Bajar.',
};

export default async function TermsOfServicePage() {
  const db = await getCachedDatabase();
  const siteName = db.settings.siteName;

  return (
    <>
      <SiteHeader siteName={siteName} activeNav="terms" />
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
          <h1 style={{ marginTop: 0, color: '#003399' }}>
            Terms of Service &amp; Disclaimer — {siteName}
          </h1>
          <p>{db.settings.disclaimerText}</p>
          <h2>1. Informational &amp; Archival Portal Only</h2>
          <p>
            {siteName} operates strictly as an independent informational archive that publishes
            historical result tables and monthly/yearly record charts. We do not collect bets,
            process payments, or operate any wagering service.
          </p>
          <h2>2. User Responsibility</h2>
          <p>
            Visitors are solely responsible for complying with all local, state, and national laws
            applicable in their jurisdiction. This site is intended for informational reference
            only.
          </p>
          <h2>3. Accuracy Notice</h2>
          <p>
            While we strive to keep daily updates and monthly charts accurate, {siteName} makes no
            warranties regarding completeness or timeliness and assumes no liability for errors.
          </p>
          <div style={{ marginTop: '20px' }}>
            <Link href="/" className="btn-primary" style={{ color: '#ffffff' }}>
              Back to {siteName} Home
            </Link>
          </div>
        </div>
      </div>
      <SiteFooter siteName={siteName} />
    </>
  );
}
