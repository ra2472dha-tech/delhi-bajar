import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { AdminDashboard } from '@/components/AdminDashboard';
import { getDatabase } from '@/lib/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Panel',
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const db = await getDatabase();

  return (
    <>
      <SiteHeader siteName={db.settings.siteName} activeNav="admin" />
      <AdminDashboard />
    </>
  );
}
