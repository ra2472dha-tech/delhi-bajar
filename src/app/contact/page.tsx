import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ContactFormCard } from '@/components/ContactFormCard';
import { getCachedDatabase } from '@/lib/store';
import { getCanonicalBase } from '@/lib/board';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const db = await getCachedDatabase();
  const base = getCanonicalBase(db.settings.siteUrl);
  return {
    title: 'Contact Us',
    description: `Contact ${db.settings.siteName} for advertising, market chart inquiries, corrections, or general support.`,
    alternates: { canonical: `${base}/contact` },
  };
}

export default async function ContactPage() {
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
            maxWidth: '640px',
          }}
        >
          <h1 style={{ marginTop: 0, color: '#003399' }}>Contact {siteName}</h1>
          <p>
            Use the form below to contact the {siteName} team for advertising inquiries, game
            listing requests, or chart corrections.
          </p>
          <ContactFormCard
            siteName={siteName}
            contactEmail={db.settings.contactEmail}
            contactWhatsapp={db.settings.contactWhatsapp}
            contactTelegram={db.settings.contactTelegram}
          />
        </div>
      </div>
      <SiteFooter siteName={siteName} />
    </>
  );
}
