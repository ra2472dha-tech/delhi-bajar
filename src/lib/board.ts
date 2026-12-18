import { BoardRow, DatabaseSchema, Game } from './types';
import { getDaysInMonth, getIstCurrentMinutes, getIstNow, parseTimeToMinutes } from './date';

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function buildQuickBoardSections(db: DatabaseSchema): {
  liveRows: BoardRow[];
  nextRows: BoardRow[];
  allRows: BoardRow[];
} {
  const ist = getIstNow();
  const todayMap = db.results[ist.dateStr] || {};
  const yesterdayMap = db.results[ist.yesterdayStr] || {};
  const nowMinutes = getIstCurrentMinutes();

  const activeGames = [...db.games]
    .filter((g) => g.active)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const liveRows: BoardRow[] = [];
  const nextRows: BoardRow[] = [];
  const allRows: BoardRow[] = [];

  for (const game of activeGames) {
    const todayVal = todayMap[game.code] || 'XX';
    const yestVal = yesterdayMap[game.code] || '--';

    let section: 'LIVE' | 'NEXT' | 'OTHER' = 'OTHER';
    if (game.liveStatus === 'LIVE') {
      section = 'LIVE';
    } else if (game.liveStatus === 'NEXT') {
      section = 'NEXT';
    } else if (game.liveStatus === 'AUTO') {
      const gameMin = parseTimeToMinutes(game.resultTime);
      if (todayVal === 'XX' && gameMin >= nowMinutes) {
        section = 'NEXT';
      } else if (todayVal !== 'XX' && Math.abs(nowMinutes - gameMin) <= 180) {
        section = 'LIVE';
      }
    }

    const row: BoardRow = {
      game,
      yesterdayValue: yestVal,
      todayValue: todayVal,
      section,
    };

    if (section === 'LIVE') liveRows.push(row);
    else if (section === 'NEXT') nextRows.push(row);
    allRows.push(row);
  }

  return { liveRows, nextRows, allRows };
}

export interface MonthlyChartData {
  year: number;
  month: number;
  columns: Game[];
  days: Array<{
    day: number;
    dayLabel: string;
    dateKey: string;
    values: Record<string, string>;
  }>;
}

export function buildMonthlyChart(
  db: DatabaseSchema,
  year: number,
  month: number,
  focusGame?: Game
): MonthlyChartData {
  const mixGames = [...db.games]
    .filter((g) => g.active && g.inMixChart)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  let columns = mixGames.length > 0 ? mixGames : db.games.slice(0, 5);
  if (focusGame && !columns.some((c) => c.code === focusGame.code)) {
    columns = [focusGame, ...columns];
  }

  const daysCount = getDaysInMonth(year, month);
  const days: MonthlyChartData['days'] = [];

  for (let d = 1; d <= daysCount; d++) {
    const dateKey = `${year}-${pad2(month)}-${pad2(d)}`;
    const dayResults = db.results[dateKey] || {};
    const values: Record<string, string> = {};
    for (const col of columns) {
      values[col.code] = dayResults[col.code] || 'XX';
    }
    days.push({
      day: d,
      dayLabel: pad2(d),
      dateKey,
      values,
    });
  }

  return { year, month, columns, days };
}

export interface YearlyGameMatrix {
  year: number;
  game: Game;
  rows: Array<{
    day: number;
    dayLabel: string;
    months: string[]; // 12 entries (Jan..Dec)
  }>;
}

export function buildYearlyGameMatrix(
  db: DatabaseSchema,
  year: number,
  game: Game
): YearlyGameMatrix {
  const rows: YearlyGameMatrix['rows'] = [];
  for (let d = 1; d <= 31; d++) {
    const months: string[] = [];
    for (let m = 1; m <= 12; m++) {
      const maxDays = getDaysInMonth(year, m);
      if (d > maxDays) {
        months.push('');
      } else {
        const key = `${year}-${pad2(m)}-${pad2(d)}`;
        months.push(db.results[key]?.[game.code] || 'XX');
      }
    }
    rows.push({
      day: d,
      dayLabel: pad2(d),
      months,
    });
  }
  return { year, game, rows };
}

export function getCanonicalBase(siteUrl: string): string {
  const clean = (siteUrl || 'http://localhost:3000').trim().replace(/\/+$/, '');
  if (clean.startsWith('http://') || clean.startsWith('https://')) return clean;
  return `https://${clean}`;
}
