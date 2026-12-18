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
    title: 'Privacy Policy',
    description: `Privacy Policy for ${db.settings.siteName}, including information on cookies, third-party advertising partners such as Google AdSense, and contact inquiries.`,
    alternates: { canonical: `${base}/privacy-policy` },
  };
}

export default async function PrivacyPolicyPage() {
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
          <h1 style={{ marginTop: 0, color: '#003399' }}>Privacy Policy — {siteName}</h1>
          <p>
            At <strong>{siteName}</strong>, accessible from{' '}
            <Link href="/">{db.settings.siteUrl}</Link>, protecting visitor privacy is important
            to us. This Privacy Policy explains what information is collected and how it is used.
          </p>

          <h2>1. Log Files &amp; Technical Data</h2>
          <p>
            Like most standard websites, our hosting servers automatically record standard access
            logs such as browser type, Internet Service Provider (ISP), date/time stamp, and
            referring pages for security, uptime monitoring, and aggregate traffic analytics.
          </p>

          <h2>2. Cookies &amp; Advertising Partners (Google AdSense / Third-Party Ads)</h2>
          <p>
            {siteName} may display advertisements provided by third-party ad networks (including
            Google AdSense or other banner ad networks). Third-party vendors, including Google,
            use cookies to serve ads based on a user&apos;s prior visits to this website or other
            websites on the internet.
          </p>
          <ul>
            <li>
              Google&apos;s use of advertising cookies enables it and its partners to serve ads to
              visitors based on their visit to our site and/or other sites on the Internet.
            </li>
            <li>
              Visitors may opt out of personalized advertising by visiting{' '}
              <a
                href="https://www.google.com/settings/ads"
                target="_blank"
                rel="noopener noreferrer"
              >
                Google Ads Settings
              </a>
              .
            </li>
            <li>
              You can also disable cookies anytime through your individual browser settings.
            </li>
          </ul>

          <h2>3. Contact Form Submissions</h2>
          <p>
            If you contact us through our Contact or Game Listing Inquiry form, we only store the
            name, contact details, subject, and message you voluntarily submit so our team can
            respond to your inquiry. We do not sell personal contact details to third parties.
          </p>

          <h2>4. Consent &amp; Updates</h2>
          <p>
            By using {siteName}, you consent to this Privacy Policy and our{' '}
            <Link href="/terms-of-service">Terms of Service</Link>. If you have any privacy
            questions, please reach out via our <Link href="/contact">Contact Us</Link> page.
          </p>
        </div>
      </div>
      <SiteFooter siteName={siteName} />
    </>
  );
}
