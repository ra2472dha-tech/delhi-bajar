import type { Metadata } from 'next';
import { Hind } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { getCachedDatabase } from '@/lib/store';
import { getCanonicalBase } from '@/lib/board';
import { HeadAdInjector } from '@/components/AdSlot';

const hind = Hind({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const db = await getCachedDatabase();
  const base = getCanonicalBase(db.settings.siteUrl);
  const adsenseId = (db.settings.adsenseClientId || '').trim();

  return {
    metadataBase: new URL(base),
    title: {
      default: db.settings.metaTitle,
      template: `%s | ${db.settings.siteName}`,
    },
    description: db.settings.metaDescription,
    keywords: db.settings.metaKeywords.split(',').map((k) => k.trim()),
    alternates: {
      canonical: base,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
      },
    },
    openGraph: {
      type: 'website',
      url: base,
      siteName: db.settings.siteName,
      title: db.settings.metaTitle,
      description: db.settings.metaDescription,
      locale: 'en_IN',
    },
    twitter: {
      card: 'summary_large_image',
      title: db.settings.metaTitle,
      description: db.settings.metaDescription,
    },
    verification: db.settings.googleVerification
      ? { google: db.settings.googleVerification }
      : undefined,
    other: adsenseId ? { 'google-adsense-account': adsenseId } : undefined,
    icons: {
      icon: '/icon.svg',
      shortcut: '/icon.svg',
      apple: '/icon.svg',
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const db = await getCachedDatabase();
  const adsEnabled = Boolean(db.settings.adsEnabled);
  const adsenseId = (db.settings.adsenseClientId || '').trim();

  return (
    <html lang="en" className={hind.className}>
      <body>
        {adsEnabled && adsenseId ? (
          <Script
            id="adsense-global"
            async
            strategy="afterInteractive"
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(adsenseId)}`}
            crossOrigin="anonymous"
          />
        ) : null}
        <HeadAdInjector enabled={adsEnabled} code={db.settings.adHeadCode} />
        {children}
      </body>
    </html>
  );
}
