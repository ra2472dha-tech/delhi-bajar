import Link from 'next/link';
import { MonthlyChartData } from '@/lib/board';
import { getMonthName, getShortMonthName } from '@/lib/date';

interface MonthlyChartTableProps {
  chart: MonthlyChartData;
  siteName: string;
  basePath?: string;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function MonthlyChartTable({
  chart,
  siteName,
  basePath = '/chart',
}: MonthlyChartTableProps) {
  const monthName = getMonthName(chart.month);
  const prevMonth = chart.month === 1 ? 12 : chart.month - 1;
  const prevYear = chart.month === 1 ? chart.year - 1 : chart.year;
  const nextMonth = chart.month === 12 ? 1 : chart.month + 1;
  const nextYear = chart.month === 12 ? chart.year + 1 : chart.year;

  const totalCols = chart.columns.length + 1;
  const leftSpan = Math.floor(totalCols / 2);
  const rightSpan = totalCols - leftSpan - 1;

  return (
    <div id="mix-chart" className="chart">
      <table className="chart-table">
        <thead>
          <tr className="chart-head">
            <td colSpan={totalCols} className="month">
              <h2>
                Monthly {siteName} Satta King Result Chart of {monthName} {chart.year} for{' '}
                {chart.columns.map((c) => c.name).join(', ')}
              </h2>
            </td>
          </tr>
          <tr className="date-name">
            <td className="date" title={`Days in ${monthName} ${chart.year}`}>
              DATE
            </td>
            {chart.columns.map((col) => (
              <th key={col.code} className="name" title={col.name}>
                <Link
                  href={`/${col.slug}/satta-result-chart/${col.code.toLowerCase()}`}
                  style={{ color: '#1c1b17' }}
                >
                  {col.mixShortLabel || col.code}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {chart.days.map((d) => (
            <tr key={d.dateKey} className="day-number">
              <td className="day" title={`${monthName} ${d.dayLabel}, ${chart.year}`}>
                {d.dayLabel}
              </td>
              {chart.columns.map((col) => (
                <td key={`${d.dateKey}-${col.code}`} className="number">
                  {d.values[col.code] || 'XX'}
                </td>
              ))}
            </tr>
          ))}
          <tr className="space">
            <td colSpan={totalCols} />
          </tr>
          <tr className="option">
            <td
              className="e-link"
              colSpan={leftSpan}
              title={`${getMonthName(prevMonth)}-${prevYear} Satta Result Chart`}
            >
              <Link href={`${basePath}?month=${pad2(prevMonth)}&year=${prevYear}#mix-chart`}>
                &laquo; {getShortMonthName(prevMonth)} {prevYear}
              </Link>
            </td>
            <td className="s-link" colSpan={1}>
              -
            </td>
            <td
              className="e-link"
              colSpan={rightSpan}
              title={`${getMonthName(nextMonth)}-${nextYear} Satta Result Chart`}
            >
              <Link href={`${basePath}?month=${pad2(nextMonth)}&year=${nextYear}#mix-chart`}>
                {getShortMonthName(nextMonth)} {nextYear} &raquo;
              </Link>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
