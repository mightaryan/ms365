import {
  Activity,
  ArrowRight,
  BookOpen,
  Bot,
  Box,
  Briefcase,
  Cpu,
  ExternalLink,
  GraduationCap,
  MapPin,
  Newspaper,
  Server,
  ShieldAlert,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { ACADEMY_3D_LESSONS } from '../data/academy3d';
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
  onOpenChat: () => void;
}

export function OverviewDashboard({
  snapshot,
  theme,
  strings,
  onNavigate,
  onOpenChat,
}: OverviewDashboardProps) {
  const activeIncidents = snapshot.health.filter((h) => h.kind !== 'healthy');
  const freshJobs = snapshot.jobs.items.filter((j) => j.within24h).slice(0, 5);
  const topNews = snapshot.news.slice(0, 8);
  const linkedinNews = snapshot.news
    .filter((n) => /linkedin/i.test(`${n.source} ${n.category} ${n.title}`))
    .slice(0, 4);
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
      title: 'Surface Copilot+ PC & M365 Store',
      desc: 'Compare Surface hardware, calculate Microsoft 365 E3/E5/Copilot seats & build an IT procurement quote.',
      img: '/images/surface-laptop.jpg',
      cta: 'Visit Store Hub',
      section: 'store' as SectionId,
      logo: 'surface' as const,
      badge: 'Hardware + SKUs',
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
    <div className="space-y-6 animate-panel-reveal">
      {/* 3D Minty Clay + Multi-Hue Hero */}
      <section className="glass-card rounded-[2rem] p-5 sm:p-7 lg:p-8 relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/12 px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-emerald-700 dark:text-emerald-300">
                <Cpu className="h-3.5 w-3.5 text-emerald-500" />
                <span>{strings.heroBadge}</span>
              </div>
              <span className="gold-accent-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold">
                <Sparkles className="h-3 w-3" /> {totalIndexedItems.toLocaleString()}+ Live Resources &amp; Tools
              </span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-extrabold leading-[1.12] text-[var(--text-primary)]">
              {strings.heroTitle}
            </h1>

            <p className="text-sm sm:text-base leading-relaxed text-[var(--text-secondary)]">
              {strings.heroSubtitle}
            </p>

            {/* 24-Logo Microsoft Ecosystem App Launcher */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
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
                  ['surface', 'Surface', 'store'],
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

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('tenant')}
                className="mint-pill-btn flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-bold cursor-pointer"
              >
                <Server className="h-4 w-4" />
                <span>{strings.heroCtaTenant}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('academy')}
                className="sky-pill-btn flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold cursor-pointer"
              >
                <Box className="h-4 w-4" />
                <span>{strings.heroCtaAcademy}</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('tools')}
                className="gold-pill-btn flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold cursor-pointer"
              >
                <Wrench className="h-4 w-4" />
                <span>{strings.navTools}</span>
              </button>

              <button
                type="button"
                onClick={onOpenChat}
                className="violet-pill-btn flex items-center gap-2 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold cursor-pointer"
              >
                <Bot className="h-4 w-4" />
                <span>Ask ms365 AI Advisor</span>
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

      {/* KPI 3D Glass Row (6 Pillars) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <button
              key={k.label}
              type="button"
              onClick={() => onNavigate(k.section)}
              className="glass-card glass-3d-hover rounded-3xl p-5 text-left cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${k.tone} text-white shadow-lg shadow-emerald-500/20`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <ArrowRight className="h-4 w-4 text-[var(--text-muted)] transition-transform group-hover:translate-x-1 group-hover:text-emerald-500" />
              </div>
              <div className="mt-4 font-display text-3xl font-extrabold text-[var(--text-primary)]">
                {k.value}
              </div>
              <div className="mt-1 text-sm font-bold text-[var(--text-primary)]">{k.label}</div>
              <div className="mt-0.5 text-xs text-[var(--text-muted)]">{k.hint}</div>
            </button>
          );
        })}
      </section>

      {/* Live Multi-Pillar Digest Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Active Service Health Digest */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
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

          <div className="space-y-3">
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
                  className="rounded-2xl border border-emerald-500/15 bg-white/60 dark:bg-emerald-950/35 p-4 hover:border-emerald-500/40 transition cursor-pointer"
                >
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
                  <p className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    {item.title}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {item.simpleExplanation}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                    <span>ETA: {item.etaNextUpdate}</span>
                    <span className="text-[var(--text-muted)]">{item.source}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 24h Microsoft Jobs */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                Microsoft Careers (Last 24h)
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                Fresh openings crawled directly from Microsoft
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('jobs')}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
            >
              All {snapshot.jobs.last24hCount} Jobs →
            </button>
          </div>

          <div className="space-y-2.5">
            {freshJobs.map((job) => (
              <a
                key={job.id}
                href={job.url}
                target="_blank"
                rel="noreferrer"
                className="block rounded-2xl border border-emerald-500/15 bg-white/60 dark:bg-emerald-950/35 p-3.5 hover:border-emerald-500/45 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-xs font-bold text-[var(--text-primary)] line-clamp-1">
                    {job.title}
                  </h3>
                  <span className="shrink-0 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    {job.hoursAgo < 1 ? `${job.minutesAgo}m ago` : `${job.hoursAgo}h ago`}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                  <span className="flex items-center gap-1 truncate">
                    <MapPin className="h-3 w-3 text-emerald-500 shrink-0" />
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
                    Apply <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Instant Error Codes + LinkedIn Microsoft Pulse + 3D Cert Fast-Track */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Top Error Codes Quick Decoder */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MsProductLogo product="defender" size={20} />
              <h2 className="font-display text-base font-extrabold text-[var(--text-primary)]">
                Top Microsoft Error Codes &amp; Fixes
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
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

        {/* LinkedIn & Microsoft Ecosystem Pulse */}
        <div className="lg:col-span-4 glass-card rounded-3xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MsProductLogo product="linkedin" size={20} />
              <h2 className="font-display text-base font-extrabold text-[var(--text-primary)]">
                LinkedIn • Microsoft AI Pulse
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('news')}
              className="text-xs font-bold text-sky-600 dark:text-sky-400 hover:underline cursor-pointer"
            >
              View Feed →
            </button>
          </div>

          <div className="space-y-2.5">
            {(linkedinNews.length > 0 ? linkedinNews : topNews.slice(0, 4)).map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="skeuo-well rounded-2xl p-3 flex items-start gap-2.5 hover:border-sky-500/45 transition"
              >
                <MsProductLogo product={item.productKey || inferProductLogo(item.title)} size={18} className="shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-[var(--text-primary)] line-clamp-1">{item.title}</div>
                  <div className="text-[10px] text-[var(--text-muted)] line-clamp-1 mt-0.5">{item.source}</div>
                </div>
                <ExternalLink className="h-3 w-3 text-sky-500 shrink-0 mt-1" />
              </a>
            ))}
          </div>
        </div>

        {/* 1-Stop 3D Certification Fast-Track */}
        <div className="lg:col-span-3 glass-card rounded-3xl p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <MsProductLogo product="azure" size={20} />
              <h2 className="font-display text-base font-extrabold text-[var(--text-primary)]">
                3D Cert Paths
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('academy')}
              className="text-xs font-bold text-violet-600 dark:text-violet-300 hover:underline cursor-pointer"
            >
              Planner →
            </button>
          </div>

          <div className="space-y-2">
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
                className="skeuo-well w-full rounded-2xl p-2.5 text-left flex items-center gap-2.5 hover:border-violet-500/45 transition cursor-pointer"
              >
                <MsProductLogo product={logo as 'azure'} size={18} />
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-[var(--text-primary)] truncate">{title}</div>
                  <div className="font-mono text-[10px] text-emerald-600 dark:text-emerald-300 truncate">{path}</div>
                </div>
              </button>
            ))}
          </div>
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
