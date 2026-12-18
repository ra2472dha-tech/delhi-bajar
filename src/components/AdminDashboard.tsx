'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Game, Inquiry, LiveStatus, ResultMap, SiteSettings } from '@/lib/types';
import { getDaysInMonth, getIstNow, getMonthName } from '@/lib/date';

type AdminTab = 'daily' | 'monthly' | 'games' | 'seo' | 'ads' | 'inquiries';

interface AdminPayload {
  storageMode: 'local' | 'supabase';
  games: Game[];
  results: ResultMap;
  settings: Omit<SiteSettings, 'adminPasswordHash'>;
  inquiries: Inquiry[];
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function AdminDashboard() {
  const ist = useMemo(() => getIstNow(), []);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [storageMode, setStorageMode] = useState<'local' | 'supabase'>('local');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('daily');
  const [data, setData] = useState<AdminPayload | null>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Tab 1: Daily editor state
  const [selectedDate, setSelectedDate] = useState(ist.dateStr);
  const [dailyValues, setDailyValues] = useState<Record<string, string>>({});
  const [dailyStatuses, setDailyStatuses] = useState<Record<string, LiveStatus>>({});
  const [dailyHighlights, setDailyHighlights] = useState<Record<string, boolean>>({});

  // Tab 2: Monthly chart editor state
  const [chartMonth, setChartMonth] = useState(ist.month);
  const [chartYear, setChartYear] = useState(ist.year);
  const [chartGameFilter, setChartGameFilter] = useState<'MIX' | string>('MIX');
  const [monthEdits, setMonthEdits] = useState<Record<string, Record<string, string>>>({});

  // Tab 3: Game form state
  const [editingGameId, setEditingGameId] = useState('');
  const [gameCode, setGameCode] = useState('');
  const [gameName, setGameName] = useState('');
  const [gameSlug, setGameSlug] = useState('');
  const [gameTime, setGameTime] = useState('03:00 PM');
  const [gameSort, setGameSort] = useState(10);
  const [gameHighlight, setGameHighlight] = useState(false);
  const [gameInMix, setGameInMix] = useState(false);
  const [gameMixLabel, setGameMixLabel] = useState('');
  const [gameStatus, setGameStatus] = useState<LiveStatus>('AUTO');

  // Tab 4: SEO & Settings state
  const [settingsForm, setSettingsForm] = useState<Omit<SiteSettings, 'adminPasswordHash'> | null>(
    null
  );
  const [newAdminPassword, setNewAdminPassword] = useState('');

  const hydrateDailyState = useCallback((payload: AdminPayload, dateStr: string) => {
    const dayMap = payload.results[dateStr] || {};
    const vals: Record<string, string> = {};
    const stats: Record<string, LiveStatus> = {};
    const highs: Record<string, boolean> = {};
    for (const g of payload.games) {
      vals[g.code] = dayMap[g.code] ?? 'XX';
      stats[g.code] = g.liveStatus;
      highs[g.code] = g.highlight;
    }
    setDailyValues(vals);
    setDailyStatuses(stats);
    setDailyHighlights(highs);
  }, []);

  const loadAdminData = useCallback(async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/admin/settings', { cache: 'no-store' });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      if (!res.ok) throw new Error('Failed to load admin data');
      const payload = (await res.json()) as AdminPayload;
      setData(payload);
      setStorageMode(payload.storageMode);
      setSettingsForm(payload.settings);
      hydrateDailyState(payload, selectedDate);
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not load dashboard data',
      });
    } finally {
      setBusy(false);
    }
  }, [hydrateDailyState, selectedDate]);

  useEffect(() => {
    fetch('/api/admin/login', { cache: 'no-store' })
      .then((r) => r.json())
      .then((res: { authenticated?: boolean; storageMode?: 'local' | 'supabase' }) => {
        setAuthenticated(Boolean(res.authenticated));
        if (res.storageMode) setStorageMode(res.storageMode);
        if (res.authenticated) {
          return loadAdminData();
        }
      })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, [loadAdminData]);

  useEffect(() => {
    if (data) {
      hydrateDailyState(data, selectedDate);
    }
  }, [data, selectedDate, hydrateDailyState]);

  useEffect(() => {
    if (!data) return;
    const days = getDaysInMonth(chartYear, chartMonth);
    const nextEdits: Record<string, Record<string, string>> = {};
    for (let d = 1; d <= days; d++) {
      const dateKey = `${chartYear}-${pad2(chartMonth)}-${pad2(d)}`;
      nextEdits[dateKey] = { ...(data.results[dateKey] || {}) };
    }
    setMonthEdits(nextEdits);
  }, [data, chartYear, chartMonth]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(json.error || 'Login failed');
      } else {
        setAuthenticated(true);
        setPassword('');
        await loadAdminData();
      }
    } catch {
      setAuthError('Network error during login.');
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/login', { method: 'DELETE' });
    setAuthenticated(false);
    setData(null);
  };

  const saveDailyResults = async () => {
    if (!data) return;
    setBusy(true);
    setBanner(null);
    try {
      const entries = data.games.map((g) => ({
        code: g.code,
        value: (dailyValues[g.code] || 'XX').toUpperCase(),
        liveStatus: dailyStatuses[g.code] || g.liveStatus,
        highlight: Boolean(dailyHighlights[g.code]),
      }));
      const res = await fetch('/api/admin/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'daily', date: selectedDate, entries }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Save failed');
      setBanner({ type: 'success', text: `Saved daily results for ${selectedDate}.` });
      await loadAdminData();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save daily results',
      });
    } finally {
      setBusy(false);
    }
  };

  const chartColumns = useMemo(() => {
    if (!data) return [];
    if (chartGameFilter === 'MIX') {
      const mix = data.games.filter((g) => g.inMixChart);
      return mix.length > 0 ? mix : data.games.slice(0, 5);
    }
    const found = data.games.find((g) => g.code === chartGameFilter);
    return found ? [found] : data.games.slice(0, 5);
  }, [data, chartGameFilter]);

  const saveMonthlyChart = async () => {
    setBusy(true);
    setBanner(null);
    try {
      const updates: Array<{ date: string; code: string; value: string }> = [];
      for (const [dateKey, rowMap] of Object.entries(monthEdits)) {
        for (const col of chartColumns) {
          updates.push({
            date: dateKey,
            code: col.code,
            value: (rowMap[col.code] || 'XX').toUpperCase(),
          });
        }
      }
      const res = await fetch('/api/admin/results', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'month-bulk', updates }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to save monthly chart');
      setBanner({
        type: 'success',
        text: `Saved ${getMonthName(chartMonth)} ${chartYear} chart updates.`,
      });
      await loadAdminData();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save monthly chart',
      });
    } finally {
      setBusy(false);
    }
  };

  const resetGameForm = () => {
    setEditingGameId('');
    setGameCode('');
    setGameName('');
    setGameSlug('');
    setGameTime('03:00 PM');
    setGameSort((data?.games.length || 0) + 1);
    setGameHighlight(false);
    setGameInMix(false);
    setGameMixLabel('');
    setGameStatus('AUTO');
  };

  const editGame = (g: Game) => {
    setEditingGameId(g.id);
    setGameCode(g.code);
    setGameName(g.name);
    setGameSlug(g.slug);
    setGameTime(g.resultTime);
    setGameSort(g.sortOrder);
    setGameHighlight(g.highlight);
    setGameInMix(g.inMixChart);
    setGameMixLabel(g.mixShortLabel);
    setGameStatus(g.liveStatus);
  };

  const saveGame = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/games', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingGameId || gameCode.trim().toLowerCase(),
          code: gameCode,
          name: gameName,
          slug: gameSlug,
          resultTime: gameTime,
          sortOrder: gameSort,
          highlight: gameHighlight,
          inMixChart: gameInMix,
          mixShortLabel: gameMixLabel || gameCode,
          liveStatus: gameStatus,
          active: true,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to save game');
      setBanner({ type: 'success', text: `Saved game ${gameName.toUpperCase()}.` });
      resetGameForm();
      await loadAdminData();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save game',
      });
    } finally {
      setBusy(false);
    }
  };

  const deleteGame = async (id: string, name: string) => {
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch(`/api/admin/games?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Delete failed');
      setBanner({ type: 'success', text: `Removed ${name}.` });
      await loadAdminData();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to delete game',
      });
    } finally {
      setBusy(false);
    }
  };

  const saveSeoSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm) return;
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...settingsForm,
          newAdminPassword: newAdminPassword.trim() || undefined,
        }),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to update settings');
      setNewAdminPassword('');
      setBanner({ type: 'success', text: 'Updated SEO & Site Settings successfully.' });
      await loadAdminData();
    } catch (err) {
      setBanner({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to save settings',
      });
    } finally {
      setBusy(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="admin-shell">
        <div className="admin-card">Checking admin session...</div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="admin-shell" style={{ maxWidth: '440px', marginTop: '24px' }}>
        <div className="admin-card">
          <h2 style={{ marginTop: 0, color: '#003399' }}>Delhi Bajar Admin Login</h2>
          <p style={{ fontSize: '0.9em', color: '#444444' }}>
            Sign in to update daily Satta King results, manage games, edit monthly charts,
            and configure Google SEO settings.
          </p>
          {authError && <div className="status-msg error">{authError}</div>}
          <form onSubmit={handleLogin}>
            <div className="form-field">
              <label htmlFor="admin-password">Admin Password</label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
              />
            </div>
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? 'Signing in...' : 'Login to Admin Panel'}
            </button>
          </form>
          <p style={{ fontSize: '0.82em', color: '#666666', marginTop: '12px' }}>
            Default initial password: <code>admin123</code> (please change it in SEO &amp;
            Settings after signing in).
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-shell">
      <div className="admin-topbar">
        <div>
          <strong style={{ color: '#fbc503', fontSize: '1.15em' }}>
            DELHI BAJAR ADMIN PANEL
          </strong>
          <div style={{ fontSize: '0.82em', color: '#dddddd' }}>
            Storage: {storageMode === 'supabase' ? 'Supabase Cloud DB' : 'Local JSON (data/db.json)'}
          </div>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <Link href="/" className="btn-secondary" style={{ textDecoration: 'none' }}>
            View Live Site
          </Link>
          <button type="button" className="btn-danger" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {banner && <div className={`status-msg ${banner.type}`}>{banner.text}</div>}

      <div className="admin-tabs">
        <button
          type="button"
          className={`admin-tab ${activeTab === 'daily' ? 'active' : ''}`}
          onClick={() => setActiveTab('daily')}
        >
          Daily Result Update
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'monthly' ? 'active' : ''}`}
          onClick={() => setActiveTab('monthly')}
        >
          Monthly Chart Editor
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'games' ? 'active' : ''}`}
          onClick={() => setActiveTab('games')}
        >
          Games Manager
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'seo' ? 'active' : ''}`}
          onClick={() => setActiveTab('seo')}
        >
          Google SEO &amp; Settings
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'ads' ? 'active' : ''}`}
          onClick={() => setActiveTab('ads')}
        >
          Ads Manager
        </button>
        <button
          type="button"
          className={`admin-tab ${activeTab === 'inquiries' ? 'active' : ''}`}
          onClick={() => setActiveTab('inquiries')}
        >
          Inquiries ({data?.inquiries.length || 0})
        </button>
      </div>

      {activeTab === 'daily' && data && (
        <div className="admin-card">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              marginBottom: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <label htmlFor="daily-date" style={{ margin: 0, width: 'auto' }}>
                Result Date (IST):
              </label>
              <input
                id="daily-date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                style={{ padding: '6px 10px', fontWeight: 700 }}
              />
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSelectedDate(ist.dateStr)}
              >
                Today ({ist.dateStr})
              </button>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setSelectedDate(ist.yesterdayStr)}
              >
                Yesterday
              </button>
            </div>
            <button
              type="button"
              className="btn-primary"
              disabled={busy}
              onClick={saveDailyResults}
            >
              {busy ? 'Saving...' : 'Save All Daily Results'}
            </button>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Game</th>
                  <th>Time</th>
                  <th>Result (00-99 / XX)</th>
                  <th>Section Status</th>
                  <th>Highlight</th>
                </tr>
              </thead>
              <tbody>
                {data.games.map((g) => (
                  <tr
                    key={g.id}
                    style={{
                      backgroundColor: dailyHighlights[g.code] ? '#fff8d6' : '#ffffff',
                    }}
                  >
                    <td>
                      <strong>{g.name}</strong>{' '}
                      <span style={{ color: '#666666', fontSize: '0.85em' }}>({g.code})</span>
                    </td>
                    <td>{g.resultTime}</td>
                    <td>
                      <input
                        className="num-input"
                        maxLength={3}
                        value={dailyValues[g.code] ?? 'XX'}
                        onChange={(e) =>
                          setDailyValues((prev) => ({
                            ...prev,
                            [g.code]: e.target.value.toUpperCase(),
                          }))
                        }
                      />
                    </td>
                    <td>
                      <select
                        value={dailyStatuses[g.code] || g.liveStatus}
                        onChange={(e) =>
                          setDailyStatuses((prev) => ({
                            ...prev,
                            [g.code]: e.target.value as LiveStatus,
                          }))
                        }
                        style={{ padding: '6px' }}
                      >
                        <option value="LIVE">LIVE</option>
                        <option value="NEXT">NEXT</option>
                        <option value="DONE">ALL / DONE</option>
                        <option value="AUTO">AUTO (By Time)</option>
                      </select>
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        checked={Boolean(dailyHighlights[g.code])}
                        onChange={(e) =>
                          setDailyHighlights((prev) => ({
                            ...prev,
                            [g.code]: e.target.checked,
                          }))
                        }
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'monthly' && data && (
        <div className="admin-card">
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '8px',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '12px',
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
              <select
                value={chartMonth}
                onChange={(e) => setChartMonth(Number(e.target.value))}
                style={{ padding: '7px' }}
              >
                {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                  <option key={m} value={m}>
                    {getMonthName(m)}
                  </option>
                ))}
              </select>
              <select
                value={chartYear}
                onChange={(e) => setChartYear(Number(e.target.value))}
                style={{ padding: '7px' }}
              >
                {Array.from({ length: 13 }, (_, idx) => 2027 - idx).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <select
                value={chartGameFilter}
                onChange={(e) => setChartGameFilter(e.target.value)}
                style={{ padding: '7px' }}
              >
                <option value="MIX">Combined Main Chart Games</option>
                {data.games.map((g) => (
                  <option key={g.code} value={g.code}>
                    Only {g.name} ({g.code})
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="btn-primary"
              disabled={busy}
              onClick={saveMonthlyChart}
            >
              {busy ? 'Saving...' : 'Save Month Chart'}
            </button>
          </div>

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Date</th>
                  {chartColumns.map((c) => (
                    <th key={c.code}>{c.mixShortLabel || c.code}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.keys(monthEdits)
                  .sort()
                  .map((dateKey) => (
                    <tr key={dateKey}>
                      <td>
                        <strong>{dateKey}</strong>
                      </td>
                      {chartColumns.map((col) => (
                        <td key={`${dateKey}-${col.code}`}>
                          <input
                            className="num-input"
                            maxLength={3}
                            value={monthEdits[dateKey]?.[col.code] ?? 'XX'}
                            onChange={(e) => {
                              const val = e.target.value.toUpperCase();
                              setMonthEdits((prev) => ({
                                ...prev,
                                [dateKey]: {
                                  ...(prev[dateKey] || {}),
                                  [col.code]: val,
                                },
                              }));
                            }}
                          />
                        </td>
                      ))}
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'games' && data && (
        <div className="admin-card">
          <h3 style={{ marginTop: 0 }}>
            {editingGameId ? `Edit Game (${gameName})` : 'Add New Game / Market'}
          </h3>
          <form onSubmit={saveGame}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
                gap: '10px',
              }}
            >
              <div className="form-field">
                <label>Code (2-4 chars)</label>
                <input
                  required
                  value={gameCode}
                  onChange={(e) => setGameCode(e.target.value.toUpperCase())}
                  placeholder="e.g. DB"
                />
              </div>
              <div className="form-field">
                <label>Game Name</label>
                <input
                  required
                  value={gameName}
                  onChange={(e) => setGameName(e.target.value)}
                  placeholder="e.g. DELHI BAZAR"
                />
              </div>
              <div className="form-field">
                <label>URL Slug</label>
                <input
                  value={gameSlug}
                  onChange={(e) => setGameSlug(e.target.value)}
                  placeholder="auto from name (delhi-bazar)"
                />
              </div>
              <div className="form-field">
                <label>Result Time</label>
                <input
                  required
                  value={gameTime}
                  onChange={(e) => setGameTime(e.target.value)}
                  placeholder="03:00 PM"
                />
              </div>
              <div className="form-field">
                <label>Sort Order</label>
                <input
                  type="number"
                  value={gameSort}
                  onChange={(e) => setGameSort(Number(e.target.value))}
                />
              </div>
              <div className="form-field">
                <label>Mix Chart Short Label</label>
                <input
                  value={gameMixLabel}
                  onChange={(e) => setGameMixLabel(e.target.value.toUpperCase())}
                  placeholder="DLBZ"
                />
              </div>
              <div className="form-field">
                <label>Section Status</label>
                <select
                  value={gameStatus}
                  onChange={(e) => setGameStatus(e.target.value as LiveStatus)}
                >
                  <option value="AUTO">AUTO</option>
                  <option value="LIVE">LIVE</option>
                  <option value="NEXT">NEXT</option>
                  <option value="DONE">DONE</option>
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '18px', margin: '8px 0 14px 0', flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', width: 'auto' }}>
                <input
                  type="checkbox"
                  checked={gameHighlight}
                  onChange={(e) => setGameHighlight(e.target.checked)}
                />
                Highlight Yellow Row
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', width: 'auto' }}>
                <input
                  type="checkbox"
                  checked={gameInMix}
                  onChange={(e) => setGameInMix(e.target.checked)}
                />
                Include in Combined Monthly Chart
              </label>
            </div>

            <div style={{ display: 'flex', gap: '8px' }}>
              <button type="submit" className="btn-primary" disabled={busy}>
                {editingGameId ? 'Update Game' : 'Add Game'}
              </button>
              {editingGameId && (
                <button type="button" className="btn-secondary" onClick={resetGameForm}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>

          <hr style={{ margin: '18px 0' }} />

          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Time</th>
                  <th>Mix Chart</th>
                  <th>Highlight</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {data.games.map((g) => (
                  <tr key={g.id}>
                    <td>{g.sortOrder}</td>
                    <td>
                      <strong>{g.code}</strong>
                    </td>
                    <td>{g.name}</td>
                    <td>{g.resultTime}</td>
                    <td>{g.inMixChart ? `Yes (${g.mixShortLabel})` : 'No'}</td>
                    <td>{g.highlight ? 'Yellow' : 'Normal'}</td>
                    <td style={{ display: 'flex', gap: '6px' }}>
                      <button type="button" className="btn-secondary" onClick={() => editGame(g)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => deleteGame(g.id, g.name)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'seo' && settingsForm && (
        <div className="admin-card">
          <h3 style={{ marginTop: 0, color: '#003399' }}>
            Google Search SEO &amp; Website Settings
          </h3>
          <div
            style={{
              background: '#fff8e1',
              border: '1px solid #fbc503',
              padding: '10px 12px',
              marginBottom: '14px',
              fontSize: '0.88em',
            }}
          >
            <strong>Google Ranking Checklist:</strong>
            <ol style={{ margin: '6px 0 0 18px', padding: 0 }}>
              <li>Deploy this site to a live public domain (e.g. Vercel + custom domain).</li>
              <li>Set your exact domain below in <strong>Site Domain / Canonical URL</strong>.</li>
              <li>
                Add your domain in Google Search Console, paste the verification code below, and
                submit <code>/sitemap.xml</code>.
              </li>
            </ol>
          </div>

          <form onSubmit={saveSeoSettings}>
            <div className="form-field">
              <label>Website Name</label>
              <input
                value={settingsForm.siteName}
                onChange={(e) => setSettingsForm({ ...settingsForm, siteName: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Site Domain / Canonical URL (for Sitemap &amp; Google SEO)</label>
              <input
                value={settingsForm.siteUrl}
                onChange={(e) => setSettingsForm({ ...settingsForm, siteUrl: e.target.value })}
                placeholder="https://delhibajar.com"
              />
            </div>
            <div className="form-field">
              <label>Google SEO Meta Title</label>
              <input
                value={settingsForm.metaTitle}
                onChange={(e) => setSettingsForm({ ...settingsForm, metaTitle: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label>Google SEO Meta Description</label>
              <textarea
                rows={3}
                value={settingsForm.metaDescription}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, metaDescription: e.target.value })
                }
              />
            </div>
            <div className="form-field">
              <label>Target Keywords (comma separated)</label>
              <input
                value={settingsForm.metaKeywords}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, metaKeywords: e.target.value })
                }
              />
            </div>
            <div className="form-field">
              <label>Google Search Console Verification Code (optional)</label>
              <input
                value={settingsForm.googleVerification}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, googleVerification: e.target.value })
                }
                placeholder="Paste content token from Google Search Console meta tag"
              />
            </div>
            <div className="form-field">
              <label>Top Announcement Bar</label>
              <input
                value={settingsForm.announcementText}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, announcementText: e.target.value })
                }
              />
            </div>
            <div className="form-field">
              <label>Disclaimer Banner Text</label>
              <textarea
                rows={3}
                value={settingsForm.disclaimerText}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, disclaimerText: e.target.value })
                }
              />
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '10px',
              }}
            >
              <div className="form-field">
                <label>Contact Email</label>
                <input
                  value={settingsForm.contactEmail}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactEmail: e.target.value })
                  }
                />
              </div>
              <div className="form-field">
                <label>WhatsApp Number / Link</label>
                <input
                  value={settingsForm.contactWhatsapp}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactWhatsapp: e.target.value })
                  }
                />
              </div>
              <div className="form-field">
                <label>Telegram Handle / Link</label>
                <input
                  value={settingsForm.contactTelegram}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, contactTelegram: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="form-field">
              <label>New Admin Password (leave blank to keep current password)</label>
              <input
                type="password"
                value={newAdminPassword}
                onChange={(e) => setNewAdminPassword(e.target.value)}
                placeholder="Enter new strong password"
              />
            </div>
            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? 'Saving...' : 'Save SEO & Settings'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'ads' && settingsForm && (
        <div className="admin-card">
          <h3 style={{ marginTop: 0, color: '#003399' }}>
            Ads Manager (Google AdSense, Adsterra, Monetag &amp; Banner Sponsors)
          </h3>
          <div
            style={{
              background: '#fff8e1',
              border: '1px solid #fbc503',
              padding: '10px 12px',
              marginBottom: '14px',
              fontSize: '0.88em',
            }}
          >
            <strong>Tips for Best Earnings &amp; SEO Safety:</strong>
            <ul style={{ margin: '6px 0 0 18px', padding: 0 }}>
              <li>
                <strong>Google AdSense:</strong> Custom domain (`.com` / `.in`) lagane ke baad apna
                Publisher ID (<code>ca-pub-...</code>) neeche dalein — site verification meta tag
                automatically add ho jayega.
              </li>
              <li>
                <strong>Banner Codes (Adsterra / Monetag / Direct Sponsors):</strong> Sirf clean{' '}
                <strong>Banner / Display</strong> HTML ya <code>&lt;script&gt;</code> codes paste
                karein. Pop-under ya redirect ads lagane se Google ranking aur users kharab hote
                hain.
              </li>
            </ul>
          </div>

          <form onSubmit={saveSeoSettings}>
            <div style={{ marginBottom: '14px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', width: 'auto' }}>
                <input
                  type="checkbox"
                  checked={Boolean(settingsForm.adsEnabled)}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, adsEnabled: e.target.checked })
                  }
                />
                <strong>Enable Ads on Public Website</strong>
              </label>
            </div>

            <div className="form-field">
              <label>Google AdSense Publisher ID (Optional, e.g. ca-pub-1234567890123456)</label>
              <input
                value={settingsForm.adsenseClientId || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, adsenseClientId: e.target.value })
                }
                placeholder="ca-pub-xxxxxxxxxxxxxxxx"
              />
            </div>

            <div className="form-field">
              <label>Top Ad Banner Code (Below Disclaimer / Above Result Board)</label>
              <textarea
                rows={4}
                value={settingsForm.adTopCode || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, adTopCode: e.target.value })
                }
                placeholder="Paste HTML / <script> / <ins class='adsbygoogle'> ad snippet here..."
                style={{ fontFamily: 'monospace', fontSize: '0.85em' }}
              />
            </div>

            <div className="form-field">
              <label>Middle Ad Banner Code (Between Result Board &amp; Monthly Chart)</label>
              <textarea
                rows={4}
                value={settingsForm.adMiddleCode || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, adMiddleCode: e.target.value })
                }
                placeholder="Paste HTML / <script> ad snippet here..."
                style={{ fontFamily: 'monospace', fontSize: '0.85em' }}
              />
            </div>

            <div className="form-field">
              <label>Bottom Ad Banner Code (Below Monthly Chart / Above Footer)</label>
              <textarea
                rows={4}
                value={settingsForm.adBottomCode || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, adBottomCode: e.target.value })
                }
                placeholder="Paste HTML / <script> ad snippet here..."
                style={{ fontFamily: 'monospace', fontSize: '0.85em' }}
              />
            </div>

            <div className="form-field">
              <label>Head Script / Extra Ad Network Verification Tag (Optional)</label>
              <textarea
                rows={3}
                value={settingsForm.adHeadCode || ''}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, adHeadCode: e.target.value })
                }
                placeholder="Paste <meta> or <script> snippet required in <head>..."
                style={{ fontFamily: 'monospace', fontSize: '0.85em' }}
              />
            </div>

            <button type="submit" className="btn-primary" disabled={busy}>
              {busy ? 'Saving...' : 'Save Ad Settings'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'inquiries' && data && (
        <div className="admin-card">
          <h3 style={{ marginTop: 0 }}>Contact &amp; Game Listing Inquiries</h3>
          {data.inquiries.length === 0 ? (
            <p>No inquiries yet.</p>
          ) : (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Game</th>
                    <th>Message</th>
                  </tr>
                </thead>
                <tbody>
                  {data.inquiries.map((inq) => (
                    <tr key={inq.id}>
                      <td>{inq.createdAt}</td>
                      <td>{inq.name}</td>
                      <td>{inq.contact}</td>
                      <td>{inq.gameName}</td>
                      <td>{inq.message}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
