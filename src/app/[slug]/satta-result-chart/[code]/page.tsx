import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { DisclaimerBanner } from '@/components/DisclaimerBanner';
import { MonthlyChartTable } from '@/components/MonthlyChartTable';
import { ChartSelectorFooter } from '@/components/ChartSelectorFooter';
import { FloatingControls } from '@/components/FloatingControls';
import { AdSlot } from '@/components/AdSlot';
import { SiteFooter } from '@/components/SiteFooter';
import { getCachedDatabase, getDatabase } from '@/lib/store';
import {
  buildMonthlyChart,
  buildYearlyGameMatrix,
  getCanonicalBase,
} from '@/lib/board';
import {
  formatIsoToIstDisplay,
  getIstNow,
  getMonthName,
  getShortMonthName,
} from '@/lib/date';

export const dynamic = 'force-dynamic';

interface GameChartPageProps {
  params: Promise<{ slug: string; code: string }>;
  searchParams: Promise<{ month?: string; year?: string }>;
}

function findGame(games: Awaited<ReturnType<typeof getDatabase>>['games'], code: string, slug: string) {
  const upperCode = code.toUpperCase();
  return (
    games.find((g) => g.code.toUpperCase() === upperCode) ||
    games.find((g) => g.slug.toLowerCase() === slug.toLowerCase())
  );
}

export async function generateMetadata({
  params,
  searchParams,
}: GameChartPageProps): Promise<Metadata> {
  const { slug, code } = await params;
  const sp = await searchParams;
  const db = await getCachedDatabase();
  const game = findGame(db.games, code, slug);
  if (!game) {
    return { title: 'Game Record Chart Not Found' };
  }

  const ist = getIstNow();
  const month = parseInt(sp.month || '', 10) || ist.month;
  const year = parseInt(sp.year || '', 10) || ist.year;
  const monthName = getMonthName(month);
  const base = getCanonicalBase(db.settings.siteUrl);
  const canonical = `${base}/${game.slug}/satta-result-chart/${game.code.toLowerCase()}`;

  return {
    title: `${game.name} Satta Result Record Chart of ${monthName} ${year}`,
    description: `${game.name} Satta Result Today (${game.resultTime}) and Monthly/Yearly Record Chart of ${monthName} ${year} on ${db.settings.siteName} with Delhi Bajar, Gali, Desawar, Ghaziabad and Faridabad.`,
    alternates: { canonical },
    openGraph: {
      title: `${game.name} Satta King Result Chart ${monthName} ${year} | ${db.settings.siteName}`,
      description: `Check today ${game.name} result and full ${year} record chart.`,
      url: canonical,
    },
  };
}

export default async function GameRecordChartPage({
  params,
  searchParams,
}: GameChartPageProps) {
  const { slug, code } = await params;
  const sp = await searchParams;
  const db = await getCachedDatabase();
  const game = findGame(db.games, code, slug);
  if (!game) {
    notFound();
  }

  const ist = getIstNow();
  const parsedMonth = parseInt(sp.month || '', 10);
  const parsedYear = parseInt(sp.year || '', 10);
  const month =
    !Number.isNaN(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12
      ? parsedMonth
      : ist.month;
  const year =
    !Number.isNaN(parsedYear) && parsedYear >= 2015 && parsedYear <= 2030
      ? parsedYear
      : ist.year;

  const monthName = getMonthName(month);
  const siteName = db.settings.siteName;
  const basePath = `/${game.slug}/satta-result-chart/${game.code.toLowerCase()}`;

  const todayVal = db.results[ist.dateStr]?.[game.code] || 'XX';
  const yestVal = db.results[ist.yesterdayStr]?.[game.code] || '--';
  const monthlyChart = buildMonthlyChart(db, year, month, game);
  const yearlyMatrix = buildYearlyGameMatrix(db, year, game);

  const baseUrl = getCanonicalBase(db.settings.siteUrl);
  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: siteName, item: `${baseUrl}/` },
      { '@type': 'ListItem', position: 2, name: `${game.name} Record Chart`, item: `${baseUrl}${basePath}` },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <SiteHeader
        siteName={siteName}
        activeNav={game.code === 'DB' ? 'delhi-bazar' : 'chart'}
      />
      <div id="section">
        <div id="container">
          <DisclaimerBanner
            seoHeadline={`${game.name} Satta Result And Monthly Chart of ${monthName} ${year} on ${siteName} with Delhi Bajar, Gali, Desawar, Ghaziabad and Faridabad`}
            disclaimerText={db.settings.disclaimerText}
            updatedDisplay={formatIsoToIstDisplay(db.settings.updatedAt)}
            updatedIso={db.settings.updatedAt}
          />

          <AdSlot enabled={db.settings.adsEnabled} code={db.settings.adTopCode} />

          <div className="main-content">
            <table className="quick-result-board">
              <thead>
                <tr className="board-title">
                  <th colSpan={3}>
                    <h2>
                      {game.name} Satta Result of {ist.todayFullDate} &amp; {ist.yesterdayFullDate}
                    </h2>
                  </th>
                </tr>
                <tr className="board-head">
                  <th className="games-name">Market</th>
                  <th className="yesterday-date">{ist.yesterdayHeading}</th>
                  <th className="today-date">{ist.todayHeading}</th>
                </tr>
              </thead>
              <tbody>
                <tr className="game-result highlight">
                  <td className="game-details">
                    <div className="game-name">{game.name}</div>
                    <div className="game-meta">
                      <span className="game-time">at {game.resultTime}</span>
                      <span className="game-link">
                        <Link href="/">All Markets Board</Link>
                      </span>
                    </div>
                  </td>
                  <td className="yesterday-number">
                    <span>{yestVal}</span>
                  </td>
                  <td className="today-number">
                    <span className={todayVal === 'XX' ? 'waiting-xx' : ''}>{todayVal}</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <AdSlot enabled={db.settings.adsEnabled} code={db.settings.adMiddleCode} />

          <MonthlyChartTable chart={monthlyChart} siteName={siteName} basePath={basePath} />

          <AdSlot enabled={db.settings.adsEnabled} code={db.settings.adBottomCode} />

          <div className="chart" style={{ marginTop: '20px' }}>
            <table className="chart-table">
              <thead>
                <tr className="chart-head">
                  <td colSpan={13} className="month">
                    <h2>
                      {game.name} Full Year {year} Record Chart (January to December {year})
                    </h2>
                  </td>
                </tr>
                <tr className="date-name">
                  <td className="date">DATE</td>
                  {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                    <th key={m} className="name">
                      {getShortMonthName(m).toUpperCase()}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {yearlyMatrix.rows.map((r) => (
                  <tr key={r.day} className="day-number">
                    <td className="day">{r.dayLabel}</td>
                    {r.months.map((val, idx) => (
                      <td key={`${r.day}-${idx}`} className="number">
                        {val || '-'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="nav-link">
            <Link href="/">Back to {siteName} Live Result Board</Link>
          </div>

          <ChartSelectorFooter
            actionPath={basePath}
            selectedMonth={month}
            selectedYear={year}
            siteName={siteName}
          />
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
