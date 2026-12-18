import fs from 'node:fs/promises';
import path from 'node:path';
import { cache } from 'react';
import { DatabaseSchema, Game, Inquiry, LiveStatus, SiteSettings } from './types';
import { createSeedDatabase } from './seed';
import { getIstNow } from './date';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

function isSupabaseEnabled(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function supabaseHeaders() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || '';
  return {
    apikey: key,
    Authorization: `Bearer ${key}`,
    'Content-Type': 'application/json',
    Prefer: 'resolution=merge-duplicates,return=representation',
  };
}

function supabaseBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SUPABASE_URL || '').replace(/\/+$/, '');
}

async function readLocalDb(): Promise<DatabaseSchema> {
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as DatabaseSchema;
    if (Array.isArray(parsed.games) && parsed.results && parsed.settings) {
      return {
        games: parsed.games,
        results: parsed.results,
        settings: parsed.settings,
        inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : [],
      };
    }
  } catch {
    // Fall through to seed creation
  }

  const seeded = createSeedDatabase();
  try {
    await writeLocalDb(seeded);
  } catch {
    // Read-only fallback is safe for read requests
  }
  return seeded;
}

async function writeLocalDb(db: DatabaseSchema): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmpFile = `${DB_FILE}.${Date.now()}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), 'utf8');
    await fs.rename(tmpFile, DB_FILE);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'EROFS' || code === 'EACCES') {
      throw new Error(
        'Filesystem is read-only. Configure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY for cloud persistence.'
      );
    }
    throw err;
  }
}

async function fetchAllSupabaseResults(base: string, headers: Record<string, string>) {
  const allRows: Array<{ date: string; game_code: string; value: string }> = [];
  const pageSize = 1000;
  for (let offset = 0; ; offset += pageSize) {
    const res = await fetch(
      `${base}/rest/v1/results?select=date,game_code,value&order=date.desc&limit=${pageSize}&offset=${offset}`,
      { headers, cache: 'no-store' }
    );
    if (!res.ok) {
      throw new Error(`Failed to fetch results from Supabase (${res.status})`);
    }
    const batch = (await res.json()) as Array<{ date: string; game_code: string; value: string }>;
    allRows.push(...batch);
    if (batch.length < pageSize) break;
  }
  return allRows;
}

async function upsertSupabaseResultsChunked(
  base: string,
  headers: Record<string, string>,
  rows: Array<{ date: string; game_code: string; value: string; updated_at?: string }>
) {
  const chunkSize = 500;
  for (let i = 0; i < rows.length; i += chunkSize) {
    const chunk = rows.slice(i, i + chunkSize);
    const res = await fetch(`${base}/rest/v1/results?on_conflict=date,game_code`, {
      method: 'POST',
      headers,
      body: JSON.stringify(chunk),
    });
    if (!res.ok) {
      const txt = await res.text();
      throw new Error(`Failed to save results to Supabase: ${txt}`);
    }
  }
}

async function readSupabaseDb(): Promise<DatabaseSchema> {
  const base = supabaseBaseUrl();
  const headers = supabaseHeaders();
  const [gamesRes, resultsRows, settingsRes, inquiriesRes] = await Promise.all([
    fetch(`${base}/rest/v1/games?select=*&order=sort_order.asc`, { headers, cache: 'no-store' }),
    fetchAllSupabaseResults(base, headers),
    fetch(`${base}/rest/v1/settings?select=*`, { headers, cache: 'no-store' }),
    fetch(`${base}/rest/v1/inquiries?select=*&order=created_at.desc`, { headers, cache: 'no-store' }),
  ]);

  if (!gamesRes.ok || !settingsRes.ok) {
    throw new Error('Failed to fetch data from Supabase');
  }

  const gamesRows = (await gamesRes.json()) as Array<{
    id: string;
    code: string;
    name: string;
    slug: string;
    result_time: string;
    sort_order: number;
    highlight: boolean;
    in_mix_chart: boolean;
    mix_short_label: string | null;
    live_status: LiveStatus;
    active: boolean;
  }>;

  if (gamesRows.length === 0) {
    const seeded = createSeedDatabase();
    await seedSupabase(seeded);
    return seeded;
  }

  const games: Game[] = gamesRows.map((g) => ({
    id: g.id,
    code: g.code,
    name: g.name,
    slug: g.slug,
    resultTime: g.result_time,
    sortOrder: g.sort_order,
    highlight: g.highlight,
    inMixChart: g.in_mix_chart,
    mixShortLabel: g.mix_short_label || g.code,
    liveStatus: g.live_status || 'AUTO',
    active: g.active,
  }));

  const results: DatabaseSchema['results'] = {};
  for (const r of resultsRows) {
    if (!results[r.date]) results[r.date] = {};
    results[r.date][r.game_code] = r.value;
  }

  const settingsRows = (await settingsRes.json()) as Array<{
    key: string;
    value: SiteSettings;
  }>;
  const seededSettings = createSeedDatabase().settings;
  const siteSettingsRow = settingsRows.find((s) => s.key === 'site_settings');
  const settings: SiteSettings = siteSettingsRow
    ? { ...seededSettings, ...siteSettingsRow.value }
    : seededSettings;

  const inquiriesRows = inquiriesRes.ok
    ? ((await inquiriesRes.json()) as Array<{
        id: string;
        name: string;
        contact: string;
        game_name: string;
        message: string;
        created_at: string;
      }>)
    : [];

  const inquiries: Inquiry[] = inquiriesRows.map((item) => ({
    id: item.id,
    name: item.name,
    contact: item.contact,
    gameName: item.game_name,
    message: item.message,
    createdAt: item.created_at,
  }));

  return { games, results, settings, inquiries };
}

async function seedSupabase(db: DatabaseSchema): Promise<void> {
  const base = supabaseBaseUrl();
  const headers = supabaseHeaders();

  const gamesRes = await fetch(`${base}/rest/v1/games`, {
    method: 'POST',
    headers,
    body: JSON.stringify(
      db.games.map((g) => ({
        id: g.id,
        code: g.code,
        name: g.name,
        slug: g.slug,
        result_time: g.resultTime,
        sort_order: g.sortOrder,
        highlight: g.highlight,
        in_mix_chart: g.inMixChart,
        mix_short_label: g.mixShortLabel,
        live_status: g.liveStatus,
        active: g.active,
      }))
    ),
  });
  if (!gamesRes.ok) {
    throw new Error(`Failed to seed games in Supabase: ${await gamesRes.text()}`);
  }

  const flatResults: Array<{ date: string; game_code: string; value: string }> = [];
  for (const [date, map] of Object.entries(db.results)) {
    for (const [code, value] of Object.entries(map)) {
      flatResults.push({ date, game_code: code, value });
    }
  }
  if (flatResults.length > 0) {
    await upsertSupabaseResultsChunked(base, headers, flatResults);
  }

  const settingsRes = await fetch(`${base}/rest/v1/settings`, {
    method: 'POST',
    headers,
    body: JSON.stringify([{ key: 'site_settings', value: db.settings }]),
  });
  if (!settingsRes.ok) {
    throw new Error(`Failed to seed settings in Supabase: ${await settingsRes.text()}`);
  }
}

export async function getDatabase(): Promise<DatabaseSchema> {
  if (isSupabaseEnabled()) {
    return readSupabaseDb();
  }
  return readLocalDb();
}

export const getCachedDatabase = cache(getDatabase);

export async function getStorageMode(): Promise<'supabase' | 'local'> {
  return isSupabaseEnabled() ? 'supabase' : 'local';
}

export async function updateResultsForDate(
  date: string,
  entries: Array<{ code: string; value: string; liveStatus?: LiveStatus; highlight?: boolean }>
): Promise<void> {
  const ist = getIstNow();
  if (isSupabaseEnabled()) {
    const base = supabaseBaseUrl();
    const headers = supabaseHeaders();
    const upserts = entries.map((e) => ({
      date,
      game_code: e.code.toUpperCase(),
      value: e.value.trim() || 'XX',
      updated_at: ist.isoIst,
    }));
    await upsertSupabaseResultsChunked(base, headers, upserts);
    for (const e of entries) {
      if (e.liveStatus !== undefined || e.highlight !== undefined) {
        const patch: Record<string, unknown> = {};
        if (e.liveStatus !== undefined) patch.live_status = e.liveStatus;
        if (e.highlight !== undefined) patch.highlight = e.highlight;
        await fetch(`${base}/rest/v1/games?code=eq.${encodeURIComponent(e.code)}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify(patch),
        });
      }
    }
    const db = await readSupabaseDb();
    await saveSiteSettings({ ...db.settings, updatedAt: ist.isoIst });
    return;
  }

  const db = await readLocalDb();
  if (!db.results[date]) db.results[date] = {};

  for (const e of entries) {
    const cleanCode = e.code.trim().toUpperCase();
    db.results[date][cleanCode] = e.value.trim() || 'XX';
    const game = db.games.find((g) => g.code === cleanCode);
    if (game) {
      if (e.liveStatus !== undefined) game.liveStatus = e.liveStatus;
      if (e.highlight !== undefined) game.highlight = e.highlight;
    }
  }
  db.settings.updatedAt = ist.isoIst;
  await writeLocalDb(db);
}

export async function updateMonthResultsBulk(
  updates: Array<{ date: string; code: string; value: string }>
): Promise<void> {
  const ist = getIstNow();
  if (isSupabaseEnabled()) {
    const base = supabaseBaseUrl();
    const headers = supabaseHeaders();
    await upsertSupabaseResultsChunked(
      base,
      headers,
      updates.map((u) => ({
        date: u.date,
        game_code: u.code.toUpperCase(),
        value: u.value.trim() || 'XX',
        updated_at: ist.isoIst,
      }))
    );
    const db = await readSupabaseDb();
    await saveSiteSettings({ ...db.settings, updatedAt: ist.isoIst });
    return;
  }

  const db = await readLocalDb();
  for (const u of updates) {
    if (!db.results[u.date]) db.results[u.date] = {};
    db.results[u.date][u.code.toUpperCase()] = u.value.trim() || 'XX';
  }
  db.settings.updatedAt = ist.isoIst;
  await writeLocalDb(db);
}

export async function upsertGame(gameInput: Game): Promise<Game> {
  const normalized: Game = {
    ...gameInput,
    id: gameInput.id || gameInput.code.toLowerCase(),
    code: gameInput.code.trim().toUpperCase(),
    name: gameInput.name.trim().toUpperCase(),
    slug: gameInput.slug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, ''),
    mixShortLabel: (gameInput.mixShortLabel || gameInput.code).trim().toUpperCase(),
  };

  if (isSupabaseEnabled()) {
    const base = supabaseBaseUrl();
    const headers = supabaseHeaders();
    await fetch(`${base}/rest/v1/games`, {
      method: 'POST',
      headers,
      body: JSON.stringify([
        {
          id: normalized.id,
          code: normalized.code,
          name: normalized.name,
          slug: normalized.slug,
          result_time: normalized.resultTime,
          sort_order: normalized.sortOrder,
          highlight: normalized.highlight,
          in_mix_chart: normalized.inMixChart,
          mix_short_label: normalized.mixShortLabel,
          live_status: normalized.liveStatus,
          active: normalized.active,
        },
      ]),
    });
    return normalized;
  }

  const db = await readLocalDb();
  const idx = db.games.findIndex((g) => g.id === normalized.id || g.code === normalized.code);
  if (idx >= 0) {
    db.games[idx] = normalized;
  } else {
    db.games.push(normalized);
  }
  db.games.sort((a, b) => a.sortOrder - b.sortOrder);
  db.settings.updatedAt = getIstNow().isoIst;
  await writeLocalDb(db);
  return normalized;
}

export async function deleteGameById(id: string): Promise<void> {
  if (isSupabaseEnabled()) {
    const base = supabaseBaseUrl();
    const headers = supabaseHeaders();
    await fetch(`${base}/rest/v1/games?id=eq.${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers,
    });
    return;
  }

  const db = await readLocalDb();
  db.games = db.games.filter((g) => g.id !== id);
  db.settings.updatedAt = getIstNow().isoIst;
  await writeLocalDb(db);
}

export async function saveSiteSettings(nextSettings: SiteSettings): Promise<SiteSettings> {
  const updated: SiteSettings = {
    ...nextSettings,
    updatedAt: getIstNow().isoIst,
  };

  if (isSupabaseEnabled()) {
    const base = supabaseBaseUrl();
    const headers = supabaseHeaders();
    await fetch(`${base}/rest/v1/settings`, {
      method: 'POST',
      headers,
      body: JSON.stringify([{ key: 'site_settings', value: updated }]),
    });
    return updated;
  }

  const db = await readLocalDb();
  db.settings = updated;
  await writeLocalDb(db);
  return updated;
}

export async function addInquiry(input: Omit<Inquiry, 'id' | 'createdAt'>): Promise<Inquiry> {
  const item: Inquiry = {
    id: `inq_${Date.now()}`,
    name: input.name.trim(),
    contact: input.contact.trim(),
    gameName: input.gameName.trim(),
    message: input.message.trim(),
    createdAt: getIstNow().isoIst,
  };

  if (isSupabaseEnabled()) {
    const base = supabaseBaseUrl();
    const headers = supabaseHeaders();
    await fetch(`${base}/rest/v1/inquiries`, {
      method: 'POST',
      headers,
      body: JSON.stringify([
        {
          name: item.name,
          contact: item.contact,
          game_name: item.gameName,
          message: item.message,
          created_at: item.createdAt,
        },
      ]),
    });
    return item;
  }

  const db = await readLocalDb();
  db.inquiries.unshift(item);
  if (db.inquiries.length > 100) db.inquiries = db.inquiries.slice(0, 100);
  await writeLocalDb(db);
  return item;
}
