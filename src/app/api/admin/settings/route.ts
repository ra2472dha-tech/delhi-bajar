import { NextResponse } from 'next/server';
import { hashPassword, isAdminAuthenticated } from '@/lib/auth';
import { getDatabase, getStorageMode, saveSiteSettings } from '@/lib/store';
import { SiteSettings } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const db = await getDatabase();
  const storageMode = await getStorageMode();
  const { adminPasswordHash: _ignored, ...safeSettings } = db.settings;

  return NextResponse.json({
    storageMode,
    games: db.games,
    results: db.results,
    settings: safeSettings,
    inquiries: db.inquiries,
  });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Partial<SiteSettings> & {
      newAdminPassword?: string;
    };
    const db = await getDatabase();

    const nextSettings: SiteSettings = {
      ...db.settings,
      siteName: body.siteName ?? db.settings.siteName,
      siteTagline: body.siteTagline ?? db.settings.siteTagline,
      siteUrl: body.siteUrl ?? db.settings.siteUrl,
      metaTitle: body.metaTitle ?? db.settings.metaTitle,
      metaDescription: body.metaDescription ?? db.settings.metaDescription,
      metaKeywords: body.metaKeywords ?? db.settings.metaKeywords,
      googleVerification: body.googleVerification ?? db.settings.googleVerification,
      disclaimerText: body.disclaimerText ?? db.settings.disclaimerText,
      announcementText: body.announcementText ?? db.settings.announcementText,
      contactEmail: body.contactEmail ?? db.settings.contactEmail,
      contactWhatsapp: body.contactWhatsapp ?? db.settings.contactWhatsapp,
      contactTelegram: body.contactTelegram ?? db.settings.contactTelegram,
      adsEnabled: body.adsEnabled ?? db.settings.adsEnabled,
      adsenseClientId: body.adsenseClientId ?? db.settings.adsenseClientId,
      adHeadCode: body.adHeadCode ?? db.settings.adHeadCode,
      adTopCode: body.adTopCode ?? db.settings.adTopCode,
      adMiddleCode: body.adMiddleCode ?? db.settings.adMiddleCode,
      adBottomCode: body.adBottomCode ?? db.settings.adBottomCode,
      adminPasswordHash: body.newAdminPassword?.trim()
        ? hashPassword(body.newAdminPassword.trim())
        : db.settings.adminPasswordHash,
    };

    const saved = await saveSiteSettings(nextSettings);
    const { adminPasswordHash: _ignored, ...safeSaved } = saved;
    return NextResponse.json({ ok: true, settings: safeSaved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to update settings' },
      { status: 500 }
    );
  }
}
