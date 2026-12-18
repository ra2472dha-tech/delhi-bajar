export type LiveStatus = 'AUTO' | 'LIVE' | 'NEXT' | 'DONE';

export interface Game {
  id: string;
  code: string;
  name: string;
  slug: string;
  resultTime: string;
  sortOrder: number;
  highlight: boolean;
  inMixChart: boolean;
  mixShortLabel: string;
  liveStatus: LiveStatus;
  active: boolean;
}

export type ResultMap = Record<string, Record<string, string>>;

export interface SiteSettings {
  siteName: string;
  siteTagline: string;
  siteUrl: string;
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  googleVerification: string;
  disclaimerText: string;
  announcementText: string;
  contactEmail: string;
  contactWhatsapp: string;
  contactTelegram: string;
  adsEnabled: boolean;
  adsenseClientId: string;
  adHeadCode: string;
  adTopCode: string;
  adMiddleCode: string;
  adBottomCode: string;
  adminPasswordHash: string;
  updatedAt: string;
}

export interface Inquiry {
  id: string;
  name: string;
  contact: string;
  gameName: string;
  message: string;
  createdAt: string;
}

export interface DatabaseSchema {
  games: Game[];
  results: ResultMap;
  settings: SiteSettings;
  inquiries: Inquiry[];
}

export interface BoardRow {
  game: Game;
  yesterdayValue: string;
  todayValue: string;
  section: 'LIVE' | 'NEXT' | 'OTHER';
}
