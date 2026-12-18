import Link from 'next/link';

interface SiteFooterProps {
  siteName: string;
}

export function SiteFooter({ siteName }: SiteFooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="site-footer-links">
        <Link href="/">Live Results</Link>
        <Link href="/chart">Monthly Chart</Link>
        <Link href="/delhi-bazar/satta-result-chart/db">Delhi Bajar Chart</Link>
        <Link href="/about">About Us</Link>
        <Link href="/privacy-policy">Privacy Policy</Link>
        <Link href="/terms-of-service">Terms of Service</Link>
        <Link href="/contact">Contact Us</Link>
      </div>
      <div className="site-footer-copy">
        &copy; {year} {siteName}. Informational &amp; Historical Record Portal Only.
      </div>
    </footer>
  );
}
