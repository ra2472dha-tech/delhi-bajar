interface ChartSelectorFooterProps {
  actionPath?: string;
  selectedMonth: number;
  selectedYear: number;
  siteName: string;
}

const MONTHS = [
  { value: '01', label: 'January' },
  { value: '02', label: 'February' },
  { value: '03', label: 'March' },
  { value: '04', label: 'April' },
  { value: '05', label: 'May' },
  { value: '06', label: 'June' },
  { value: '07', label: 'July' },
  { value: '08', label: 'August' },
  { value: '09', label: 'September' },
  { value: '10', label: 'October' },
  { value: '11', label: 'November' },
  { value: '12', label: 'December' },
];

export function ChartSelectorFooter({
  actionPath = '/chart',
  selectedMonth,
  selectedYear,
  siteName,
}: ChartSelectorFooterProps) {
  const years: number[] = [];
  for (let y = 2027; y >= 2015; y--) {
    years.push(y);
  }

  const defaultMonth = selectedMonth < 10 ? `0${selectedMonth}` : String(selectedMonth);

  return (
    <div id="footer">
      <div id="chart-form">
        <h2 id="chart-text">
          Select a month and year to view the combined {siteName} chart for Delhi Bajar,
          Desawar, Faridabad, Ghaziabad, and Gali.
        </h2>
        <form action={`${actionPath}#mix-chart`} method="get">
          <select id="month" name="month" defaultValue={defaultMonth} aria-label="Select Month">
            {MONTHS.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
          <select
            id="year"
            name="year"
            defaultValue={String(selectedYear)}
            aria-label="Select Year"
          >
            {years.map((y) => (
              <option key={y} value={String(y)}>
                {y}
              </option>
            ))}
          </select>
          <button id="direct-chart" type="submit">
            Go
          </button>
        </form>
      </div>
    </div>
  );
}
