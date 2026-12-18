interface SeoInfoSectionProps {
  siteName: string;
  monthLabel: string;
  year: number;
}

export function SeoInfoSection({ siteName, monthLabel, year }: SeoInfoSectionProps) {
  return (
    <section className="seo-guide" aria-label={`${siteName} Information and FAQ`}>
      <h2>
        {siteName} Satta King Superfast Result &amp; {monthLabel} {year} Record Chart
      </h2>
      <p>
        <strong>{siteName}</strong> provides superfast daily result updates and complete
        historical record charts for <strong>Delhi Bajar</strong>,{' '}
        <strong>Desawar (DSWR)</strong>, <strong>Faridabad (FRBD)</strong>,{' '}
        <strong>Ghaziabad (GZBD)</strong>, <strong>Gali (GALI)</strong>, and{' '}
        <strong>Shri Ganesh</strong>. All historical charts are archived cleanly by month and
        year so visitors can verify previous draw numbers quickly on mobile and desktop.
      </p>

      <div className="faq-item">
        <h3>What is the daily Delhi Bajar Satta King result time?</h3>
        <p>
          Delhi Bajar draw results are typically published around 03:00 PM IST daily, alongside
          Faridabad (06:00 PM), Ghaziabad (09:55 PM), Gali (11:25 PM), and Desawar (05:00 AM).
        </p>
      </div>
      <div className="faq-item">
        <h3>How can I check old monthly and yearly Delhi Bajar charts?</h3>
        <p>
          Use the yellow Month and Year selector above to view the combined monthly chart, or
          click any game&apos;s &ldquo;Record Chart&rdquo; link to open its dedicated full-year
          January-to-December record table.
        </p>
      </div>
      <div className="faq-item">
        <h3>Is {siteName} a transactional platform?</h3>
        <p>
          No. {siteName} is strictly an informational and archival result portal. We do not
          facilitate financial transactions or wagering of any kind.
        </p>
      </div>
    </section>
  );
}
