import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/store';
import { buildMonthlyChart, buildQuickBoardSections } from '@/lib/board';
import { getIstNow } from '@/lib/date';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const db = await getDatabase();
  const ist = getIstNow();
  const url = new URL(request.url);
  const year = parseInt(url.searchParams.get('year') || String(ist.year), 10) || ist.year;
  const month = parseInt(url.searchParams.get('month') || String(ist.month), 10) || ist.month;

  const board = buildQuickBoardSections(db);
  const mixChart = buildMonthlyChart(db, year, month);

  const { adminPasswordHash: _ignored, ...safeSettings } = db.settings;

  return NextResponse.json({
    ist,
    settings: safeSettings,
    board,
    mixChart,
  });
}
