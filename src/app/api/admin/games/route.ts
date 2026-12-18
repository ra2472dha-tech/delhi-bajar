import { NextResponse } from 'next/server';
import { isAdminAuthenticated } from '@/lib/auth';
import { deleteGameById, upsertGame } from '@/lib/store';
import { Game } from '@/lib/types';

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = (await request.json()) as Game;
    if (!body.code?.trim() || !body.name?.trim() || !body.resultTime?.trim()) {
      return NextResponse.json(
        { error: 'Game code, name, and result time are required.' },
        { status: 400 }
      );
    }

    const slug =
      body.slug?.trim() ||
      body.name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const saved = await upsertGame({
      id: body.id || body.code.trim().toLowerCase(),
      code: body.code,
      name: body.name,
      slug,
      resultTime: body.resultTime,
      sortOrder: Number(body.sortOrder) || 50,
      highlight: Boolean(body.highlight),
      inMixChart: Boolean(body.inMixChart),
      mixShortLabel: body.mixShortLabel || body.code,
      liveStatus: body.liveStatus || 'AUTO',
      active: body.active !== false,
    });

    return NextResponse.json({ ok: true, game: saved });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to save game' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Missing game id' }, { status: 400 });
    }
    await deleteGameById(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to delete game' },
      { status: 500 }
    );
  }
}
