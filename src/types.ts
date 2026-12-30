import type { MsProductKey } from './components/MicrosoftLogos';

export type SectionId =
  | 'overview'
  | 'tenant'
  | 'news'
  | 'health'
  | 'academy'
  | 'roadmap'
  | 'tools'
  | 'store'
  | 'jobs';

export type LanguageCode =
  | 'en'
  | 'es'
  | 'fr'
  | 'de'
  | 'ja'
  | 'zh'
  | 'hi'
  | 'ar'
  | 'pt'
  | 'ko';

export interface FeedTelemetry {
  id: string;
  name: string;
  url: string;
  status: 'live' | 'fallback' | 'error';
  httpStatus: number;
  count: number;
  latencyMs: number;
  fetchedAt: string;
  note: string;
}

export interface HealthItem {
  id: string;
  kind: 'incident' | 'advisory' | 'degradation' | 'healthy';
  service: string;
  workloadKey: 'exchange' | 'teams' | 'entra' | 'intune' | 'sharepoint' | 'copilot' | 'azure';
  severity: 'High' | 'Medium' | 'Low';
  status: string;
  title: string;
  simpleExplanation: string;
  adminAction: string;
  diagnosticCmd: string;
  etaNextUpdate: string;
  etaMinutes: number;
  affectedRegions: string[];
  affectedUsersEstimate: string;
  startedAt: string;
  updatedAt: string;
  source: string;
  url: string;
}

export interface RoadmapItem {
  id: string;
  suite: 'Microsoft 365' | 'Azure' | string;
  product: string;
  status: string;
  title: string;
  summary: string;
  rolloutDate: string;
  modifiedAt: string;
  tags: string[];
  url: string;
}

export interface LearnCertification {
  uid: string;
  title: string;
  subtitle: string;
  type: string;
  levels: string[];
  roles: string[];
  exams: string[];
  url: string;
  lastModified: string;
}

export interface LearnArticle {
  uid: string;
  title: string;
  summary: string;
  durationMinutes: number;
  level: string;
  roles: string[];
  products: string[];
  url: string;
  lastModified: string;
}

export interface TenantArticle extends LearnArticle {
  kind: string;
  category: string;
  productKey?: MsProductKey;
}

export interface DeprecationItem {
  id: string;
  category: string;
  severity: 'Critical' | 'High' | 'Medium';
  status: string;
  deadline: string;
  title: string;
  simpleExplanation: string;
  deprecatedCommand: string;
  replacementCommand: string;
  migrationSteps: string[];
  learnUrl: string;
}

export interface GuidelineItem {
  id: string;
  category: string;
  audience: string;
  priority: string;
  title: string;
  summary: string;
  checklist: string[];
  docUrl: string;
}

export interface NewsItem {
  id: string;
  source: string;
  category: string;
  productKey?: MsProductKey;
  title: string;
  summary: string;
  publishedAt: string;
  url: string;
}

export interface JobItem {
  id: string;
  title: string;
  department: string;
  location: string;
  allLocations?: string[];
  workMode: string;
  hoursAgo: number;
  minutesAgo: number;
  within24h: boolean;
  postedAt: string;
  certMatch: string[];
  level: string;
  summary: string;
  url: string;
  source: string;
}

export interface DashboardSnapshot {
  meta: {
    domain: string;
    reason: string;
    lastSyncedAt: string;
    startedAt?: string;
    nextScheduledAt: string;
    intervalMinutes: number;
    liveFeedsCount: number;
    totalFeedsCount: number;
  };
  telemetry: FeedTelemetry[];
  health: HealthItem[];
  roadmaps: RoadmapItem[];
  learn: {
    certifications: LearnCertification[];
    articles: LearnArticle[];
  };
  tenantArticles?: TenantArticle[];
  deprecations: DeprecationItem[];
  guidelines: GuidelineItem[];
  news: NewsItem[];
  jobs: {
    items: JobItem[];
    last24hCount: number;
    totalMicrosoftOpenings: number;
  };
}

export interface StoreItem {
  id: string;
  kind: 'laptop' | 'software';
  categoryGroup?: 'suite' | 'security' | 'addon';
  name: string;
  tagline: string;
  priceMonthly?: number;
  priceOneTime?: number;
  priceUnit: string;
  badge: string;
  seatLimit?: string;
  copilotEligible?: 'Eligible' | 'Base Required' | 'Not Eligible';
  bestFor?: string;
  billingNote?: string;
  specs: string[];
  complianceHighlights?: string[];
  itAdminNote: string;
  officialUrl: string;
  accent: string;
  productKey?: MsProductKey;
  previewImage?: string;
}
