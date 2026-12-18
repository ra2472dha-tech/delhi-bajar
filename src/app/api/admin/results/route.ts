import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { updateMonthResultsBulk, updateResultsForDate } from '@/lib/store';
import { LiveStatus } from '@/lib/types';

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as
      | {
          mode: 'daily';
          date: string;
          entries: Array<{
            code: string;
            value: string;
            liveStatus?: LiveStatus;
            highlight?: boolean;
          }>;
        }
      | {
          mode: 'month-bulk';
          updates: Array<{ date: string; code: string; value: string }>;
        };

    if (body.mode === 'daily') {
      if (!body.date || !Array.isArray(body.entries)) {
        return NextResponse.json({ error: 'Invalid daily payload' }, { status: 400 });
      }
      await updateResultsForDate(body.date, body.entries);
      return NextResponse.json({ ok: true });
    }

    if (body.mode === 'month-bulk') {
      if (!Array.isArray(body.updates)) {
        return NextResponse.json({ error: 'Invalid bulk payload' }, { status: 400 });
      }
      await updateMonthResultsBulk(body.updates);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Unknown update mode' }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save results' },
      { status: 500 }
    );
  }
}
