const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const SHORT_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export interface IstContext {
  dateStr: string;
  yesterdayStr: string;
  year: number;
  month: number;
  day: number;
  todayHeading: string;
  yesterdayHeading: string;
  todayFullDate: string;
  yesterdayFullDate: string;
  formattedTimeIst: string;
  isoIst: string;
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

export function ordinal(day: number): string {
  if (day > 3 && day < 21) return `${day}th`;
  switch (day % 10) {
    case 1:
      return `${day}st`;
    case 2:
      return `${day}nd`;
    case 3:
      return `${day}rd`;
    default:
      return `${day}th`;
  }
}

export function getIstNow(baseDate: Date = new Date()): IstContext {
  // Shift UTC ms by +05:30 to read calendar fields in IST consistently on any server timezone
  const istMs = baseDate.getTime() + (5 * 60 + 30) * 60 * 1000;
  const ist = new Date(istMs);

  const year = ist.getUTCFullYear();
  const month = ist.getUTCMonth() + 1;
  const day = ist.getUTCDate();
  const hours = ist.getUTCHours();
  const minutes = ist.getUTCMinutes();
  const seconds = ist.getUTCSeconds();
  const weekday = SHORT_WEEKDAYS[ist.getUTCDay()];

  const yestIst = new Date(istMs - 24 * 60 * 60 * 1000);
  const yYear = yestIst.getUTCFullYear();
  const yMonth = yestIst.getUTCMonth() + 1;
  const yDay = yestIst.getUTCDate();
  const yWeekday = SHORT_WEEKDAYS[yestIst.getUTCDay()];

  const dateStr = `${year}-${pad2(month)}-${pad2(day)}`;
  const yesterdayStr = `${yYear}-${pad2(yMonth)}-${pad2(yDay)}`;

  return {
    dateStr,
    yesterdayStr,
    year,
    month,
    day,
    todayHeading: `${weekday}. ${ordinal(day)}`,
    yesterdayHeading: `${yWeekday}. ${ordinal(yDay)}`,
    todayFullDate: `${MONTH_NAMES[month - 1]} ${day}, ${year}`,
    yesterdayFullDate: `${MONTH_NAMES[yMonth - 1]} ${yDay}, ${yYear}`,
    formattedTimeIst: `${MONTH_NAMES[month - 1]} ${day}, ${year}, ${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)} IST`,
    isoIst: `${dateStr}T${pad2(hours)}:${pad2(minutes)}:${pad2(seconds)}+05:30`,
  };
}

export function getMonthName(month: number): string {
  return MONTH_NAMES[Math.max(0, Math.min(11, month - 1))] || 'January';
}

export function getShortMonthName(month: number): string {
  return SHORT_MONTHS[Math.max(0, Math.min(11, month - 1))] || 'Jan';
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function formatIsoToIstDisplay(isoString: string): string {
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return getIstNow().formattedTimeIst;
  }
  return getIstNow(parsed).formattedTimeIst;
}

export function parseTimeToMinutes(timeStr: string): number {
  const match = timeStr.trim().match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return 0;
  let hours = parseInt(match[1], 10);
  const mins = parseInt(match[2], 10);
  const period = match[3].toUpperCase();
  if (period === 'PM' && hours !== 12) hours += 12;
  if (period === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

export function getIstCurrentMinutes(baseDate: Date = new Date()): number {
  const istMs = baseDate.getTime() + (5 * 60 + 30) * 60 * 1000;
  const ist = new Date(istMs);
  return ist.getUTCHours() * 60 + ist.getUTCMinutes();
}
