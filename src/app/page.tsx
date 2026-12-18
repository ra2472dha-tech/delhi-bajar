import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
import { QuickResultBoard } from '@/components/QuickResultBoard';
import { MonthlyChartTable } from '@/components/MonthlyChartTable';
import { ChartSelectorFooter } from '@/components/ChartSelectorFooter';
import { SeoInfoSection } from '@/components/SeoInfoSection';
import { FloatingControls } from '@/components/FloatingControls';
import { AdSlot } from '@/components/AdSlot';
import { SiteFooter } from '@/components/SiteFooter';
import { getCachedDatabase } from '@/lib/store';
import {
  buildMonthlyChart,
  buildQuickBoardSections,
  getCanonicalBase,
} from '@/lib/board';
import { formatIsoToIstDisplay, getIstNow, getMonthName } from '@/lib/date';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const db = await getCachedDatabase();
  const ist = getIstNow();
  const board = buildQuickBoardSections(db);
  const mixChart = buildMonthlyChart(db, ist.year, ist.month);
  const monthLabel = getMonthName(ist.month);
  const siteName = db.settings.siteName;
  const baseUrl = getCanonicalBase(db.settings.siteUrl);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: siteName,
        url: baseUrl,
        description: db.settings.metaDescription,
      },
      {
        '@type': 'Organization',
        name: siteName,
        url: baseUrl,
        logo: `${baseUrl}/logo.svg`,
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is the daily Delhi Bajar Satta King result time?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Delhi Bajar draw results are typically published around 03:00 PM IST daily alongside Faridabad (06:00 PM), Ghaziabad (09:55 PM), Gali (11:25 PM), and Desawar (05:00 AM).',
            },
          },
          {
            '@type': 'Question',
            name: 'How can I check old monthly and yearly Delhi Bajar charts?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Select any Month and Year in the chart selector or open a game Record Chart link to view full monthly and yearly archives.',
            },
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader siteName={siteName} activeNav="home" />
      <div id="section">
        <div id="container">
          <DisclaimerBanner
            seoHeadline={`Daily Superfast ${siteName} Satta King Result of ${ist.todayFullDate} And Full Record Chart for Delhi Bajar, Gali, Desawar, Ghaziabad and Faridabad (${monthLabel} ${ist.year})`}
            disclaimerText={db.settings.disclaimerText}
            announcementText={db.settings.announcementText}
            updatedDisplay={formatIsoToIstDisplay(db.settings.updatedAt)}
            updatedIso={db.settings.updatedAt}
          />

          <AdSlot enabled={db.settings.adsEnabled} code={db.settings.adTopCode} />

          <QuickResultBoard
            boardTitle={`${siteName} Fast Results of ${ist.todayFullDate} & ${ist.yesterdayFullDate}`}
            yesterdayHeading={ist.yesterdayHeading}
            todayHeading={ist.todayHeading}
            liveRows={board.liveRows}
            nextRows={board.nextRows}
            allRows={board.allRows}
          />

          <AdSlot enabled={db.settings.adsEnabled} code={db.settings.adMiddleCode} />

          <MonthlyChartTable chart={mixChart} siteName={siteName} basePath="/chart" />

          <AdSlot enabled={db.settings.adsEnabled} code={db.settings.adBottomCode} />

          <div
            className="nav-link"
            title={`${monthLabel}-${ist.year} ${siteName} Satta Result Chart With Record`}
          >
            <Link href="/chart#mix-chart">
              Click here to view the latest chart for Delhi Bajar, Gali, Desawar, Ghaziabad,
              and Faridabad for {monthLabel}-{ist.year}
            </Link>
          </div>

          <ChartSelectorFooter
            actionPath="/chart"
            selectedMonth={ist.month}
            selectedYear={ist.year}
            siteName={siteName}
          />

          <SeoInfoSection siteName={siteName} monthLabel={monthLabel} year={ist.year} />
        </div>
      </div>

      <SiteFooter siteName={siteName} />

      <FloatingControls
        siteName={siteName}
        contactEmail={db.settings.contactEmail}
        contactWhatsapp={db.settings.contactWhatsapp}
        contactTelegram={db.settings.contactTelegram}
      />
    </>
  );
}
