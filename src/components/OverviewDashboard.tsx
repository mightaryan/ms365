import { useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Box,
  Briefcase,
  Cpu,
  ExternalLink,
  GraduationCap,
  Newspaper,
  Server,
  ShieldAlert,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ACADEMY_3D_LESSONS } from '../data/academy3d';
import { ADMIN_CENTER_GUIDES } from '../data/adminCentersData';
import { MS_ERROR_CODES } from '../data/tenantSetupData';
import type { UIStrings } from '../i18n/translations';
import type { DashboardSnapshot, SectionId } from '../types';
import { Hero3DConstellation } from './Hero3DConstellation';
import { MsProductLogo, inferProductLogo } from './MicrosoftLogos';

interface OverviewDashboardProps {
  snapshot: DashboardSnapshot;
  theme: 'light' | 'dark';
  strings: UIStrings;
  onNavigate: (section: SectionId) => void;
  onOpenAdminCenter?: (centerId?: string) => void;
}

export function OverviewDashboard({
  snapshot,
  theme,
  strings,
  onNavigate,
  onOpenAdminCenter,
}: OverviewDashboardProps) {
  const [showAllAppsMobile, setShowAllAppsMobile] = useState(false);
  const activeIncidents = snapshot.health.filter((h) => h.kind !== 'healthy');
  const seenNewsKeys = new Set<string>();
  const topNews = snapshot.news
    .filter((n) => {
      const slug = n.title
        .replace(/\s*[-–|]\s*(LinkedIn|Microsoft.*)$/i, '')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .slice(0, 52);
      const urlKey = n.url.split('?')[0].replace(/\/+$/, '').toLowerCase();
      if (!slug || seenNewsKeys.has(slug) || seenNewsKeys.has(urlKey)) return false;
      seenNewsKeys.add(slug);
      seenNewsKeys.add(urlKey);
      return true;
    })
    .slice(0, 8);
  const tenantCount = snapshot.tenantArticles?.length || 0;
  const totalIndexedItems =
    tenantCount +
    snapshot.roadmaps.length +
    snapshot.news.length +
    snapshot.jobs.items.length +
    snapshot.deprecations.length +
    snapshot.health.length +
    ACADEMY_3D_LESSONS.length +
    MS_ERROR_CODES.length +
    150;

  const kpis: {
    label: string;
    value: string | number;
    hint: string;
    section: SectionId;
    icon: typeof Activity;
    tone: string;
  }[] = [
    {
      label: 'Tenant & Admin Guides',
      value: `${tenantCount}+`,
      hint: 'DNS, PowerShell & M365 Setup',
      section: 'tenant',
      icon: BookOpen,
      tone: 'from-emerald-400 to-teal-500',
    },
    {
      label: '3D Academy Labs',
      value: ACADEMY_3D_LESSONS.length,
      hint: '24 Certs + Tech Practice + Planner',
      section: 'academy',
      icon: GraduationCap,
      tone: 'from-sky-400 to-indigo-500',
    },
    {
      label: 'Microsoft Error Codes',
      value: `${MS_ERROR_CODES.length}+`,
      hint: 'AADSTS, Intune & Exchange fixes',
      section: 'health',
      icon: ShieldAlert,
      tone: 'from-amber-400 to-orange-500',
    },
    {
      label: 'Live IT & Network Tools',
      value: '12',
      hint: 'Bandwidth, Allowed Domains & SafeLinks',
      section: 'tools',
      icon: Wrench,
      tone: 'from-teal-400 to-sky-500',
    },
    {
      label: 'Microsoft & LinkedIn News',
      value: snapshot.news.length,
      hint: `${activeIncidents.length} health advisories • ${snapshot.roadmaps.length} roadmaps`,
      section: 'news',
      icon: Newspaper,
      tone: 'from-violet-500 to-sky-500',
    },
    {
      label: strings.kpiJobs24h,
      value: snapshot.jobs.last24hCount,
      hint: `${snapshot.jobs.totalMicrosoftOpenings.toLocaleString()} global roles`,
      section: 'jobs',
      icon: Briefcase,
      tone: 'from-sky-400 to-emerald-500',
    },
  ];

  const productShowcases = [
    {
      title: 'IT Admin Tenant Setup Studio',
      desc: 'Step-by-step M365 checklist, SPF/DKIM/DMARC DNS generator, PowerShell builder & 500+ crawled guides.',
      img: '/images/tenant-shield.jpg',
      cta: 'Open Tenant Studio',
      section: 'tenant' as SectionId,
      logo: 'entra' as const,
      badge: 'Onboarding',
      badgeClass: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25',
      ctaClass: 'text-emerald-600 dark:text-emerald-400',
    },
    {
      title: 'Copilot AI & Microsoft Newsroom',
      desc: 'Hourly dispatches across Microsoft Official Blog, Windows, Security, M365 Dev & Copilot extensions.',
      img: '/images/copilot-ai.jpg',
      cta: 'Explore AI & News',
      section: 'news' as SectionId,
      logo: 'copilot' as const,
      badge: 'Copilot + AI',
      badgeClass: 'violet-accent-badge',
      ctaClass: 'text-violet-600 dark:text-violet-300',
    },
    {
      title: 'Microsoft 365 & Copilot License Store',
      desc: 'Compare Microsoft 365 Business Premium, E3/E5, Copilot, Intune & Azure CSP seat pricing & build a quote.',
      img: '/images/ms-universe-3d.jpg',
      cta: 'Visit License Store',
      section: 'store' as SectionId,
      logo: 'm365' as const,
      badge: 'Licenses & SKUs',
      badgeClass: 'gold-accent-badge',
      ctaClass: 'text-amber-600 dark:text-amber-300',
    },
    {
      title: '3D Solutions Architect Academy',
      desc: 'Interactive WebGL 3D AZ-305 & MS-102 mini-lessons, Azure SLA calculator & live Microsoft Learn modules.',
      img: '/images/m365-suite.jpg',
      cta: 'Launch 3D Academy',
      section: 'academy' as SectionId,
      logo: 'azure' as const,
      badge: '18 3D Labs',
      badgeClass: 'sky-accent-badge',
      ctaClass: 'text-sky-600 dark:text-sky-300',
    },
  ];

  return (
    <div className="space-y-4 sm:space-y-6 animate-panel-reveal">
      {/* Executive Ink Navy • Pearl White • Electric Coal Hero */}
      <section className="glass-card rounded-2xl sm:rounded-[2rem] p-4 sm:p-7 lg:p-8 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-center">
          <div className="lg:col-span-6 space-y-3 sm:space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="mint-accent-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] sm:text-[11px] font-bold tracking-wider">
                <Cpu className="h-3.5 w-3.5 opacity-80" />
                <span>{strings.heroBadge}</span>
              </div>
              <span className="gold-accent-badge hidden sm:inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-extrabold">
                <Sparkles className="h-3 w-3" /> {totalIndexedItems.toLocaleString()}+ Live Resources &amp; Tools
              </span>
            </div>

            <h1 className="font-display text-[1.65rem] sm:text-4xl lg:text-[2.65rem] font-extrabold leading-[1.12] text-[var(--text-primary)]">
              {strings.heroTitle}
            </h1>

            <p className="text-[13px] sm:text-base leading-relaxed text-[var(--text-secondary)] line-clamp-3 sm:line-clamp-none">
              {strings.heroSubtitle}
            </p>

            {/* Mobile Minimal Toggle for the 24-Logo App Launcher */}
            <div className="sm:hidden">
              <button
                type="button"
                onClick={() => setShowAllAppsMobile((v) => !v)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--clay-border)] bg-white/75 dark:bg-[#121a28]/75 px-3 py-1 text-[11px] font-bold text-[var(--text-secondary)] cursor-pointer"
              >
                <Sparkles className="h-3 w-3 text-[#2f64c8] dark:text-[#89b4fa]" />
                <span>{showAllAppsMobile ? 'Hide quick apps' : 'Browse 24 Microsoft apps'}</span>
              </button>
            </div>

            {/* 24-Logo Microsoft Ecosystem App Launcher (Hidden on mobile by default for minimalism) */}
            <div className={`${showAllAppsMobile ? 'flex' : 'hidden sm:flex'} flex-wrap items-center gap-1.5 pt-0.5`}>
              {(
                [
                  ['m365', 'M365', 'tenant'],
                  ['copilot', 'Copilot AI', 'news'],
                  ['azure', 'Azure', 'academy'],
                  ['entra', 'Entra ID', 'tools'],
                  ['intune', 'Intune', 'tenant'],
                  ['teams', 'Teams', 'health'],
                  ['exchange', 'Exchange', 'tools'],
                  ['outlook', 'Outlook', 'store'],
                  ['sharepoint', 'SharePoint', 'tenant'],
                  ['onedrive', 'OneDrive', 'store'],
                  ['defender', 'Defender', 'health'],
                  ['sentinel', 'Sentinel', 'academy'],
                  ['purview', 'Purview', 'roadmap'],
                  ['fabric', 'Fabric', 'academy'],
                  ['openai', 'OpenAI AI', 'academy'],
                  ['aks', 'AKS K8s', 'academy'],
                  ['powerbi', 'Power BI', 'store'],
                  ['powerplatform', 'Power Apps', 'academy'],
                  ['powershell', 'PowerShell', 'tools'],
                  ['graph', 'Graph API', 'tools'],
                  ['visualstudio', 'VS Code', 'academy'],
                  ['github', 'GitHub OIDC', 'roadmap'],
                  ['m365', 'M365 SKUs', 'store'],
                  ['linkedin', 'LinkedIn', 'news'],
                ] as const
              ).map(([key, label, target]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => onNavigate(target)}
                  className="skeuo-well inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1 text-[11px] font-bold text-[var(--text-primary)] hover:border-amber-500/50 transition cursor-pointer"
                >
                  <MsProductLogo product={key} size={15} />
                  {label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:flex sm:flex-nowrap items-center gap-2 sm:gap-2.5 pt-1 sm:pt-2">
              <button
                type="button"
                onClick={() => onNavigate('tenant')}
                className="mint-pill-btn col-span-2 inline-flex items-center justify-center gap-2 rounded-xl sm:rounded-2xl px-4 py-2.5 text-xs sm:text-[13px] font-bold whitespace-nowrap cursor-pointer"
              >
                <Server className="h-4 w-4 shrink-0" />
                <span>{strings.heroCtaTenant}</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('academy')}
                className="sky-pill-btn inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl px-3 sm:px-3.5 py-2.5 text-xs sm:text-[13px] font-bold whitespace-nowrap cursor-pointer"
              >
                <Box className="h-4 w-4 shrink-0" />
                <span className="truncate">{strings.heroCtaAcademy}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('tools')}
                className="gold-pill-btn inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-xl sm:rounded-2xl px-3 sm:px-3.5 py-2.5 text-xs sm:text-[13px] font-bold whitespace-nowrap cursor-pointer"
              >
                <Wrench className="h-4 w-4 shrink-0" />
                <span>{strings.navTools}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <Hero3DConstellation theme={theme} onNavigate={onNavigate} />
          </div>
        </div>
      </section>

      {/* Cute 3D Isometric Microsoft Product Suite Showcase */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {productShowcases.map((card) => (
          <button
            key={card.title}
            type="button"
            onClick={() => onNavigate(card.section)}
            className="glass-card glass-3d-hover rounded-3xl overflow-hidden text-left cursor-pointer flex flex-col justify-between group"
          >
            <div>
              <div className="relative h-36 sm:h-40 w-full overflow-hidden bg-emerald-50 dark:bg-emerald-950/60">
                <img
                  src={card.img}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute top-3 left-3 flex h-8 w-8 items-center justify-center rounded-xl bg-white/95 dark:bg-emerald-950/90 border border-emerald-500/25 shadow-sm">
                  <MsProductLogo product={card.logo} size={20} />
                </span>
                <span className={`absolute top-3 right-3 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${card.badgeClass}`}>
                  {card.badge}
                </span>
              </div>
              <div className="p-4 space-y-1.5">
                <h2 className="font-display text-sm font-extrabold text-[var(--text-primary)]">
                  {card.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{card.desc}</p>
              </div>
            </div>
            <div className={`px-4 pb-4 flex items-center justify-between text-xs font-bold ${card.ctaClass}`}>
              <span>{card.cta}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        ))}
      </section>

      {/* KPI Satin Row (Minimal 2-col on Mobile, 6 Pillars on Desktop) */}
      <section className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-2.5 sm:gap-3.5">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              type="button"
              onClick={() => onNavigate(k.section)}
              className="glass-card glass-3d-hover rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 text-left cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-9 w-9 sm:h-11 sm:w-11 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br ${k.tone} text-white shadow-md`}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-1 group-hover:text-emerald-500" />
              </div>
              <div className="mt-3 sm:mt-4 font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
                {k.value}
              </div>
              <div className="mt-0.5 sm:mt-1 text-xs sm:text-sm font-bold text-[var(--text-primary)] truncate">{k.label}</div>
              <div className="mt-0.5 hidden sm:block text-xs text-[var(--text-muted)]">{k.hint}</div>
            </button>
          );
        })}
      </section>

      {/* Live Multi-Pillar Digest Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Service Health Digest */}
        <div className="lg:col-span-12 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                Active Service Advisories &amp; Degradations
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Plain-English summaries with live update ETAs for IT tenants
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('health')}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              Open Health Center →
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {snapshot.health.slice(0, 3).map((item) => {
              const badgeClass =
                item.kind === 'incident'
                  ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30'
                  : item.kind === 'degradation'
                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                  : item.kind === 'healthy'
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                  : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30';

              return (
                <div
                  key={item.id}
                  onClick={() => onNavigate('health')}
                  className="rounded-2xl border border-emerald-500/15 bg-white/60 dark:bg-emerald-950/35 p-4 hover:border-emerald-500/40 transition cursor-pointer flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <MsProductLogo product={item.workloadKey} size={20} />
                        <span className="font-mono text-[11px] font-bold text-[var(--text-muted)]">
                          {item.id}
                        </span>
                        <span className="text-xs font-bold text-[var(--text-primary)]">
                          {item.service}
                        </span>
                      </div>
                      <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badgeClass}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[var(--text-primary)] line-clamp-2">
                      {item.title}
                    </p>
                    <p className="mt-1.5 text-xs text-[var(--text-secondary)] line-clamp-3">
                      {item.simpleExplanation}
                    </p>
                  </div>
                  <div className="mt-3 pt-2 border-t border-emerald-500/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    <span>ETA: {item.etaNextUpdate}</span>
                    <span className="text-[var(--text-muted)]">{item.source}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top Error Codes Quick Decoder & 3D Cert Fast-Track (No duplicated news/LinkedIn box) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 glass-card rounded-3xl p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MsProductLogo product="defender" size={20} />
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                Top Microsoft Error Codes &amp; Quick Fixes
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('health')}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              All {MS_ERROR_CODES.length}+ Codes →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-2.5">
            {MS_ERROR_CODES.slice(0, 6).map((err) => (
              <button
                key={err.code}
                type="button"
                onClick={() => onNavigate('health')}
                className="skeuo-well rounded-2xl p-3 text-left hover:border-amber-500/45 transition cursor-pointer space-y-1"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-[11px] font-extrabold text-rose-600 dark:text-rose-300 truncate">
                    {err.code}
                  </span>
                  <span className="text-[9px] font-bold text-[var(--text-muted)] truncate">{err.product}</span>
                </div>
                <div className="text-[11px] font-bold text-[var(--text-primary)] line-clamp-1">{err.title}</div>
                <p className="text-[10px] text-[var(--text-secondary)] line-clamp-2">{err.plainMeaning}</p>
              </button>
            ))}
          </div>
        </div>

        {/* 1-Stop 3D Certification Fast-Track */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MsProductLogo product="azure" size={20} />
              <h2 className="font-display text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                1-Stop 3D Certification Tracks
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('academy')}
              className="text-xs font-bold text-violet-600 dark:text-violet-300 hover:underline cursor-pointer"
            >
              Open 3D Planner →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              ['AZ-900 → AZ-104 → AZ-305', 'Azure Cloud Architect', 'azure'],
              ['MS-900 → MD-102 → MS-102', 'M365 & Copilot Admin', 'm365'],
              ['SC-900 → SC-300 → SC-100', 'Zero Trust Security', 'defender'],
              ['AI-900 → DP-600 → AI-102', 'AI Foundry & Fabric', 'copilot'],
            ].map(([path, title, logo]) => (
              <button
                key={path}
                type="button"
                onClick={() => onNavigate('academy')}
                className="skeuo-well w-full rounded-2xl p-3 text-left flex items-center gap-2.5 hover:border-violet-500/45 transition cursor-pointer"
              >
                <MsProductLogo product={logo as 'azure'} size={20} />
                <div className="min-w-0">
                  <div className="text-xs font-extrabold text-[var(--text-primary)] truncate">{title}</div>
                  <div className="font-mono text-[10px] text-emerald-600 dark:text-emerald-300 truncate">{path}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* All 12 Microsoft Admin Center Guides & Step-by-Step Visual Articles */}
      <section className="glass-card rounded-3xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
              <Server className="h-5 w-5 text-emerald-500" />
              Microsoft Admin Centers — Visual Guides, Steps &amp; Articles ({ADMIN_CENTER_GUIDES.length} Portals)
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Illustrated portal walkthroughs, click paths, PowerShell commands, and architecture guides for every Microsoft admin portal
            </p>
          </div>
          <button
            type="button"
            onClick={() => (onOpenAdminCenter ? onOpenAdminCenter('m365-admin') : onNavigate('tenant'))}
            className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            Open Full Guidebook →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {ADMIN_CENTER_GUIDES.map((ac) => (
            <button
              key={ac.id}
              type="button"
              onClick={() => (onOpenAdminCenter ? onOpenAdminCenter(ac.id) : onNavigate('tenant'))}
              className="skeuo-well glass-3d-hover rounded-2xl overflow-hidden text-left flex flex-col justify-between cursor-pointer group border border-emerald-500/15"
            >
              <div className="relative h-28 w-full overflow-hidden bg-white/60 dark:bg-emerald-950/40">
                <img
                  src={ac.image}
                  alt={ac.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute top-2 right-2 rounded-full bg-slate-950/80 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                  {ac.steps.length} Steps
                </span>
              </div>
              <div className="p-3.5 space-y-1.5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <MsProductLogo product={ac.productKey} size={18} />
                    <h3 className="text-xs font-extrabold text-[var(--text-primary)] line-clamp-1">
                      {ac.name}
                    </h3>
                  </div>
                  <p className="mt-1 text-[11px] text-[var(--text-secondary)] line-clamp-2">
                    {ac.summary}
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between text-[10px] font-bold">
                  <span className="text-[var(--text-muted)]">~{ac.estimatedMinutes} min • {ac.deepArticles.length} Articles</span>
                  <span className="text-emerald-600 dark:text-emerald-400">Open Guide →</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Latest Microsoft AI & Product Newsroom Preview */}
      {topNews.length > 0 && (
        <section className="glass-card rounded-3xl p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)] flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-emerald-500" />
                Latest Microsoft AI, Product &amp; Security Newsroom
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Crawled hourly from Microsoft Official Blog, Windows Blog, Security Blog, M365 Blog &amp; Graph Changelog
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('news')}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              All {snapshot.news.length} News Stories →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {topNews.map((n, idx) => {
              const badgeStyle =
                idx % 4 === 1
                  ? 'violet-accent-badge'
                  : idx % 4 === 2
                  ? 'sky-accent-badge'
                  : idx % 4 === 3
                  ? 'gold-accent-badge'
                  : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20';
              return (
                <a
                  key={n.id}
                  href={n.url}
                  target="_blank"
                  rel="noreferrer"
                  className="skeuo-well rounded-2xl p-4 hover:border-amber-500/45 transition flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <MsProductLogo product={n.productKey || inferProductLogo(`${n.title} ${n.category}`)} size={20} />
                      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold truncate ${badgeStyle}`}>
                        {n.category}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-xs font-bold text-[var(--text-primary)] line-clamp-2">
                      {n.title}
                    </h3>
                    <p className="mt-1.5 text-[11px] text-[var(--text-secondary)] line-clamp-3">
                      {n.summary}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                    <span>{new Date(n.publishedAt).toLocaleDateString()}</span>
                    <ExternalLink className="h-3 w-3 text-emerald-500" />
                  </div>
                </a>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
