import Link from 'next/link';

interface DisclaimerBannerProps {
  seoHeadline: string;
  disclaimerText: string;
  announcementText?: string;
  updatedDisplay: string;
  updatedIso: string;
}

export function DisclaimerBanner({
  seoHeadline,
  disclaimerText,
  announcementText,
  updatedDisplay,
  updatedIso,
}: DisclaimerBannerProps) {
  return (
    <>
      <h1 className="seo-summary">{seoHeadline}</h1>
      <div className="disclaimer-banner">
        <p style={{ margin: 0 }}>
          <strong>DISCLAIMER: </strong>
          {disclaimerText}
          <Link href="/terms-of-service">Read More...</Link>
        </p>
      </div>
      {announcementText ? (
        <div className="announcement-bar">{announcementText}</div>
      ) : null}
      <div className="updated-time">
        Updated: <time dateTime={updatedIso}>{updatedDisplay}</time>.
      </div>
    </>
  );
}
