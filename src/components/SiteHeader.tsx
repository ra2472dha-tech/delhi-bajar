import Link from 'next/link';

interface SiteHeaderProps {
  siteName: string;
  activeNav?: 'home' | 'chart' | 'delhi-bazar' | 'admin' | 'terms';
}

export function SiteHeader({ siteName, activeNav = 'home' }: SiteHeaderProps) {
  return (
    <div id="header">
      <div id="logo">
        <Link href="/" title={`${siteName} Daily Superfast Results & Record Charts`}>
          <img
            src="/logo.svg"
            id="logo-img"
            alt={`${siteName} | Superfast Satta King Results and Monthly Chart for Delhi Bajar, Gali, Desawar, Ghaziabad and Faridabad`}
          />
        </Link>
      </div>
      <nav className="top-nav" aria-label="Primary Navigation">
        <Link href="/" className={activeNav === 'home' ? 'active' : ''}>
          Live Results
        </Link>
        <Link href="/chart" className={activeNav === 'chart' ? 'active' : ''}>
          Monthly Chart
        </Link>
        <Link
          href="/delhi-bazar/satta-result-chart/db"
          className={activeNav === 'delhi-bazar' ? 'active' : ''}
        >
          Delhi Bajar Chart
        </Link>
        <Link href="/faridabad/satta-result-chart/fb">Faridabad</Link>
        <Link href="/ghaziabad/satta-result-chart/gb">Ghaziabad</Link>
        <Link href="/gali/satta-result-chart/gl">Gali</Link>
        <Link href="/desawar/satta-result-chart/ds">Desawar</Link>
      </nav>
    </div>
  );
}
