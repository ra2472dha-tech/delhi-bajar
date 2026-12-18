import { DatabaseSchema, Game, ResultMap, SiteSettings } from './types';
import { getDaysInMonth, getIstNow } from './date';

export const SEED_GAMES: Game[] = [
  {
    id: 'db',
    code: 'DB',
    name: 'DELHI BAZAR',
    slug: 'delhi-bazar',
    resultTime: '03:00 PM',
    sortOrder: 1,
    highlight: true,
    inMixChart: true,
    mixShortLabel: 'DLBZ',
    liveStatus: 'LIVE',
    active: true,
  },
  {
    id: 'ds',
    code: 'DS',
    name: 'DESAWAR',
    slug: 'desawar',
    resultTime: '05:00 AM',
    sortOrder: 2,
    highlight: true,
    inMixChart: true,
    mixShortLabel: 'DSWR',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'fb',
    code: 'FB',
    name: 'FARIDABAD',
    slug: 'faridabad',
    resultTime: '06:00 PM',
    sortOrder: 3,
    highlight: true,
    inMixChart: true,
    mixShortLabel: 'FRBD',
    liveStatus: 'LIVE',
    active: true,
  },
  {
    id: 'gb',
    code: 'GB',
    name: 'GHAZIABAD',
    slug: 'ghaziabad',
    resultTime: '09:55 PM',
    sortOrder: 4,
    highlight: true,
    inMixChart: true,
    mixShortLabel: 'GZBD',
    liveStatus: 'NEXT',
    active: true,
  },
  {
    id: 'gl',
    code: 'GL',
    name: 'GALI',
    slug: 'gali',
    resultTime: '11:25 PM',
    sortOrder: 5,
    highlight: true,
    inMixChart: true,
    mixShortLabel: 'GALI',
    liveStatus: 'NEXT',
    active: true,
  },
  {
    id: 'sg',
    code: 'SG',
    name: 'SHRI GANESH',
    slug: 'shri-ganesh',
    resultTime: '04:30 PM',
    sortOrder: 6,
    highlight: true,
    inMixChart: false,
    mixShortLabel: 'SRGN',
    liveStatus: 'LIVE',
    active: true,
  },
  {
    id: 'cd',
    code: 'CD',
    name: 'CHANDIGARH',
    slug: 'chandigarh',
    resultTime: '07:00 PM',
    sortOrder: 7,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'CHDG',
    liveStatus: 'LIVE',
    active: true,
  },
  {
    id: 'of',
    code: 'OF',
    name: 'OLD FARIDABAD',
    slug: 'old-faridabad',
    resultTime: '06:00 PM',
    sortOrder: 8,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'OLDF',
    liveStatus: 'LIVE',
    active: true,
  },
  {
    id: 'dw',
    code: 'DW',
    name: 'DESAWAR SAAM',
    slug: 'desawar-saam',
    resultTime: '06:00 PM',
    sortOrder: 9,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'DWSM',
    liveStatus: 'LIVE',
    active: true,
  },
  {
    id: 'ra',
    code: 'RA',
    name: 'RAJDHANI',
    slug: 'rajdhani',
    resultTime: '06:00 PM',
    sortOrder: 10,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'RJDN',
    liveStatus: 'LIVE',
    active: true,
  },
  {
    id: 'pk',
    code: 'PK',
    name: 'PUNJAB KING',
    slug: 'punjab-king',
    resultTime: '07:15 PM',
    sortOrder: 11,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'PJBK',
    liveStatus: 'NEXT',
    active: true,
  },
  {
    id: 'sl',
    code: 'SL',
    name: 'SHRI LAXMI',
    slug: 'shri-laxmi',
    resultTime: '07:30 PM',
    sortOrder: 12,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'SRLX',
    liveStatus: 'NEXT',
    active: true,
  },
  {
    id: 'gu',
    code: 'GU',
    name: 'GURGAON',
    slug: 'gurgaon',
    resultTime: '07:35 PM',
    sortOrder: 13,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'GURG',
    liveStatus: 'NEXT',
    active: true,
  },
  {
    id: 'dg',
    code: 'DG',
    name: 'DELHI GOLDEN',
    slug: 'delhi-golden',
    resultTime: '07:45 PM',
    sortOrder: 14,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'DLGD',
    liveStatus: 'NEXT',
    active: true,
  },
  {
    id: 'kd',
    code: 'KD',
    name: 'DELHI KING',
    slug: 'delhi-king',
    resultTime: '08:15 PM',
    sortOrder: 15,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'DLKG',
    liveStatus: 'NEXT',
    active: true,
  },
  {
    id: 'de',
    code: 'DE',
    name: 'DELHI EVENING',
    slug: 'delhi-evening',
    resultTime: '11:10 PM',
    sortOrder: 16,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'DLEV',
    liveStatus: 'NEXT',
    active: true,
  },
  {
    id: 'dy',
    code: 'DY',
    name: 'DELHI BAZAR DAY',
    slug: 'delhi-bazar-day',
    resultTime: '03:15 PM',
    sortOrder: 17,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'DBDY',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'tj',
    code: 'TJ',
    name: 'TAJ',
    slug: 'taj',
    resultTime: '03:15 PM',
    sortOrder: 18,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'TAJ',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'st',
    code: 'ST',
    name: 'SUPER TAJ',
    slug: 'super-taj',
    resultTime: '02:40 PM',
    sortOrder: 19,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'SPTJ',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'nt',
    code: 'NT',
    name: 'NEW TAJ',
    slug: 'new-taj',
    resultTime: '03:00 PM',
    sortOrder: 20,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'NWTJ',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'sb',
    code: 'SB',
    name: 'SADAR BAZAR',
    slug: 'sadar-bazar',
    resultTime: '01:30 PM',
    sortOrder: 21,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'SDBZ',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'gw',
    code: 'GW',
    name: 'GWALIOR',
    slug: 'gwalior',
    resultTime: '02:15 PM',
    sortOrder: 22,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'GWLR',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'sp',
    code: 'SP',
    name: 'SUPER DELHI',
    slug: 'super-delhi',
    resultTime: '02:30 PM',
    sortOrder: 23,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'SPDL',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'dc',
    code: 'DC',
    name: 'DELHI CITY',
    slug: 'delhi-city',
    resultTime: '02:30 PM',
    sortOrder: 24,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'DLCT',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'gd',
    code: 'GD',
    name: 'GHAZIABAD DIN',
    slug: 'ghaziabad-din',
    resultTime: '04:35 PM',
    sortOrder: 25,
    highlight: true,
    inMixChart: false,
    mixShortLabel: 'GZDN',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'kp',
    code: 'KP',
    name: 'KASHIPUR',
    slug: 'kashipur',
    resultTime: '04:45 PM',
    sortOrder: 26,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'KSPR',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'cm',
    code: 'CM',
    name: 'CHARMINAR',
    slug: 'charminar',
    resultTime: '04:00 AM',
    sortOrder: 27,
    highlight: false,
    inMixChart: false,
    mixShortLabel: 'CHRM',
    liveStatus: 'DONE',
    active: true,
  },
  {
    id: 'ui',
    code: 'UI',
    name: 'U.P KING',
    slug: 'up-king',
    resultTime: '02:00 PM',
    sortOrder: 28,
    highlight: true,
    inMixChart: false,
    mixShortLabel: 'UPKG',
    liveStatus: 'DONE',
    active: true,
  },
];

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function deterministicNumber(seedStr: string): string {
  let hash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 31 + seedStr.charCodeAt(i)) % 100003;
  }
  return pad2(hash % 100);
}

export function createSeedSettings(nowIso: string): SiteSettings {
  return {
    siteName: 'Delhi Bajar',
    siteTagline: 'Delhi Bajar Satta King Superfast Result & Record Chart',
    siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    metaTitle:
      'Delhi Bajar Satta King Result Today | Delhi Bajar Chart, Gali, Desawar, Faridabad, Ghaziabad',
    metaDescription:
      'Delhi Bajar Superfast Satta King Live Result Today, Delhi Bajar Monthly Record Chart 2026, Gali, Desawar, Faridabad, Ghaziabad, Shri Ganesh Satta Result Chart.',
    metaKeywords:
      'delhi bajar, delhi bajar satta king, satta king delhi bajar, delhi bajar result, delhi bajar chart, satta king, gali desawar, faridabad satta result, ghaziabad satta king',
    googleVerification: '',
    disclaimerText:
      'This website (Delhi Bajar) is an independent media portal for informational and journalistic purposes only. As a non-transactional service, we are not affiliated with any entity mentioned. Users are solely responsible for complying with all applicable laws in their jurisdiction.',
    announcementText:
      'Welcome to Delhi Bajar Official Portal — Superfast Live Satta King Results & Monthly Charts for Delhi Bajar, Desawar, Faridabad, Ghaziabad & Gali.',
    contactEmail: 'contact@delhibajar.example.com',
    contactWhatsapp: '',
    contactTelegram: '',
    adsEnabled: false,
    adsenseClientId: '',
    adHeadCode: '',
    adTopCode: '',
    adMiddleCode: '',
    adBottomCode: '',
    adminPasswordHash: '',
    updatedAt: nowIso,
  };
}

export function createSeedDatabase(): DatabaseSchema {
  const ist = getIstNow();
  const results: ResultMap = {};

  // Known December 2026 sample chart values for core markets
  const decChartSample: Array<[string, string, string, string, string]> = [
    ['83', 'XX', '18', '66', '06'], // 01
    ['45', '72', '59', '79', '98'], // 02
    ['19', '33', '12', '16', '49'], // 03
    ['64', '23', '46', '16', '93'], // 04
    ['27', '52', '77', '26', '57'], // 05
    ['91', '24', '93', '22', '68'], // 06
    ['08', '20', '98', '98', '20'], // 07
    ['74', '64', '66', '44', '19'], // 08
    ['35', '64', '48', '23', '98'], // 09
    ['56', '32', '26', '18', '19'], // 10
    ['11', '59', '15', '84', '32'], // 11
    ['68', '83', '18', '81', '84'], // 12
    ['42', '90', '16', '56', '29'], // 13
    ['05', '18', '76', '50', '36'], // 14
    ['89', '76', '89', '74', '21'], // 15
    ['46', '99', '39', '31', '35'], // 16
    ['83', '52', '92', 'XX', 'XX'], // 17
  ];

  const todayOverride: Record<string, { yesterday: string; today: string }> = {
    DB: { yesterday: '46', today: '83' },
    DS: { yesterday: '99', today: '52' },
    FB: { yesterday: '39', today: '92' },
    GB: { yesterday: '31', today: 'XX' },
    GL: { yesterday: '35', today: 'XX' },
    SG: { yesterday: '02', today: '19' },
    CD: { yesterday: '--', today: '67' },
    OF: { yesterday: '33', today: '02' },
    DW: { yesterday: '21', today: '52' },
    RA: { yesterday: '01', today: '56' },
    PK: { yesterday: '89', today: 'XX' },
    SL: { yesterday: '91', today: 'XX' },
    GU: { yesterday: '09', today: 'XX' },
    DG: { yesterday: '43', today: 'XX' },
    KD: { yesterday: '22', today: 'XX' },
    DE: { yesterday: '74', today: 'XX' },
    DY: { yesterday: '81', today: '82' },
    TJ: { yesterday: '50', today: '63' },
    ST: { yesterday: '83', today: '00' },
    NT: { yesterday: '04', today: '44' },
    SB: { yesterday: '41', today: '15' },
    GW: { yesterday: '29', today: '77' },
    SP: { yesterday: '39', today: '43' },
    DC: { yesterday: '43', today: '10' },
    GD: { yesterday: '17', today: '02' },
    KP: { yesterday: '54', today: '38' },
    CM: { yesterday: '61', today: '28' },
    UI: { yesterday: '11', today: '51' },
  };

  // Populate current month and previous month cleanly
  const prevMonth = ist.month === 1 ? 12 : ist.month - 1;
  const prevYear = ist.month === 1 ? ist.year - 1 : ist.year;

  const populateMonth = (year: number, month: number, maxDay: number) => {
    const days = getDaysInMonth(year, month);
    for (let d = 1; d <= Math.min(days, maxDay); d++) {
      const dateKey = `${year}-${pad2(month)}-${pad2(d)}`;
      results[dateKey] = {};
      for (const game of SEED_GAMES) {
        if (year === 2026 && month === 12 && d <= decChartSample.length) {
          const row = decChartSample[d - 1];
          if (game.code === 'DB') results[dateKey][game.code] = row[0];
          else if (game.code === 'DS') results[dateKey][game.code] = row[1];
          else if (game.code === 'FB') results[dateKey][game.code] = row[2];
          else if (game.code === 'GB') results[dateKey][game.code] = row[3];
          else if (game.code === 'GL') results[dateKey][game.code] = row[4];
          else results[dateKey][game.code] = deterministicNumber(`${dateKey}-${game.code}`);
        } else {
          results[dateKey][game.code] = deterministicNumber(`${dateKey}-${game.code}`);
        }
      }
    }
  };

  populateMonth(prevYear, prevMonth, 31);
  populateMonth(ist.year, ist.month, ist.day);

  // Ensure Today & Yesterday match the board cleanly regardless of current day
  results[ist.yesterdayStr] = results[ist.yesterdayStr] || {};
  results[ist.dateStr] = results[ist.dateStr] || {};
  for (const game of SEED_GAMES) {
    const ov = todayOverride[game.code];
    if (ov) {
      results[ist.yesterdayStr][game.code] = ov.yesterday;
      results[ist.dateStr][game.code] = ov.today;
    } else {
      results[ist.yesterdayStr][game.code] =
        results[ist.yesterdayStr][game.code] || deterministicNumber(`${ist.yesterdayStr}-${game.code}`);
      results[ist.dateStr][game.code] =
        game.liveStatus === 'NEXT' ? 'XX' : deterministicNumber(`${ist.dateStr}-${game.code}`);
    }
  }

  return {
    games: SEED_GAMES,
    results,
    settings: createSeedSettings(ist.isoIst),
    inquiries: [],
  };
}
