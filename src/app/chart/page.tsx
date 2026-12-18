import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
import { MonthlyChartTable } from '@/components/MonthlyChartTable';
import { ChartSelectorFooter } from '@/components/ChartSelectorFooter';
import { SeoInfoSection } from '@/components/SeoInfoSection';
import { FloatingControls } from '@/components/FloatingControls';
import { AdSlot } from '@/components/AdSlot';
import { SiteFooter } from '@/components/SiteFooter';
import { getCachedDatabase } from '@/lib/store';
import { buildMonthlyChart, getCanonicalBase } from '@/lib/board';
import { formatIsoToIstDisplay, getIstNow, getMonthName } from '@/lib/date';

export const dynamic = 'force-dynamic';

interface ChartPageProps {
  searchParams: Promise<{ month?: string; year?: string }>;
}

function parseMonthYear(monthParam?: string, yearParam?: string) {
  const ist = getIstNow();
  const parsedMonth = parseInt(monthParam || '', 10);
  const parsedYear = parseInt(yearParam || '', 10);
  const month =
    !Number.isNaN(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
      ? parsedMonth
      : ist.month;
  const year =
    !Number.isNaN(parsedYear) && parsedYear >= 2015 && parsedYear <= 2030
      ? parsedYear
      : ist.year;
  return { month, year };
}

export async function generateMetadata({ searchParams }: ChartPageProps): Promise<Metadata> {
  const params = await searchParams;
  const { month, year } = parseMonthYear(params.month, params.year);
  const monthName = getMonthName(month);
  const db = await getCachedDatabase();
  const base = getCanonicalBase(db.settings.siteUrl);

  return {
    title: `${db.settings.siteName} Monthly Satta King Chart of ${monthName} ${year}`,
    description: `Complete ${monthName} ${year} Monthly Satta King Result Chart for Delhi Bajar, Desawar, Faridabad, Ghaziabad and Gali on ${db.settings.siteName}.`,
    alternates: {
      canonical: `${base}/chart`,
    },
  };
}

export default async function ChartPage({ searchParams }: ChartPageProps) {
  const params = await searchParams;
  const { month, year } = parseMonthYear(params.month, params.year);
  const monthName = getMonthName(month);

  const db = await getCachedDatabase();
  const mixChart = buildMonthlyChart(db, year, month);
  const siteName = db.settings.siteName;

  return (
    <>
      <SiteHeader siteName={siteName} activeNav="chart" />
      <div id="section">
        <div id="container">
          <DisclaimerBanner
            seoHeadline={`${siteName} Monthly Satta King Result Chart of ${monthName} ${year} for Delhi Bajar, Desawar, Faridabad, Ghaziabad and Gali`}
            disclaimerText={db.settings.disclaimerText}
            updatedDisplay={formatIsoToIstDisplay(db.settings.updatedAt)}
            updatedIso={db.settings.updatedAt}
          />

          <AdSlot enabled={db.settings.adsEnabled} code={db.settings.adTopCode} />

          <MonthlyChartTable chart={mixChart} siteName={siteName} basePath="/chart" />

          <AdSlot enabled={db.settings.adsEnabled} code={db.settings.adBottomCode} />

          <div className="nav-link">
            <Link href="/">Back to Today&apos;s Live {siteName} Result Board</Link>
          </div>

          <ChartSelectorFooter
            actionPath="/chart"
            selectedMonth={month}
            selectedYear={year}
            siteName={siteName}
          />

          <SeoInfoSection siteName={siteName} monthLabel={monthName} year={year} />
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
