import { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Layers,
  Search,
  Server,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { ADMIN_CENTER_GUIDES } from '../data/adminCentersData';
import { TENANT_SETUP_PHASES } from '../data/tenantSetupData';
import type { UIStrings } from '../i18n/translations';
import type { TenantArticle } from '../types';
import { AdminCentersGuide } from './AdminCentersGuide';
import { MsProductLogo, inferProductLogo } from './MicrosoftLogos';

interface TenantSetupStudioProps {
  articles: TenantArticle[];
  strings: UIStrings;
  initialAdminCenter?: string | null;
}

export function TenantSetupStudio({ articles, strings, initialAdminCenter }: TenantSetupStudioProps) {
  const [tab, setTab] = useState<'admin-centers' | 'wizard' | 'dns' | 'articles'>('admin-centers');
  const [completedTasks, setCompletedTasks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ms365_tenant_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [domainInput, setDomainInput] = useState<string>('contoso-tenant.com');
  const [scriptOptions, setScriptOptions] = useState({
    auditLog: true,
    blockAutoForward: true,
    disableSmtpAuth: true,
    restrictSharePoint: true,
    disableConsumerTeams: true,
    enableDkim: true,
  });

  const [articleCategory, setArticleCategory] = useState<string>('All');
  const [articleQuery, setArticleQuery] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(30);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('ms365_tenant_tasks', JSON.stringify(completedTasks));
  }, [completedTasks]);

  useEffect(() => {
    if (initialAdminCenter) {
      setTab('admin-centers');
    }
  }, [initialAdminCenter]);

  const totalWizardTasks = TENANT_SETUP_PHASES.reduce((acc, p) => acc + p.tasks.length, 0);
  const progressPct = Math.round((completedTasks.length / totalWizardTasks) * 100);

  function toggleTask(id: string) {
    setCompletedTasks((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id]
    );
  }

  function copyText(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1700);
  }

  const cleanDomain = (domainInput.trim() || 'contoso.com').toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
  const mxHost = cleanDomain.replace(/\./g, '-') + '.mail.protection.outlook.com';
  const tenantPrefix = cleanDomain.split('.')[0] || 'contoso';

  const dnsRecords = [
    {
      type: 'TXT',
      host: '@',
      value: `v=spf1 include:spf.protection.outlook.com -all`,
      purpose: 'SPF Anti-Spoofing (Authorizes Microsoft 365 to send mail for your domain)',
    },
    {
      type: 'MX',
      host: '@ (Priority 0)',
      value: mxHost,
      purpose: 'Routes inbound corporate email directly to Exchange Online Protection',
    },
    {
      type: 'CNAME',
      host: 'selector1._domainkey',
      value: `selector1-${cleanDomain.replace(/\./g, '-')}._domainkey.${tenantPrefix}.onmicrosoft.com`,
      purpose: '2048-bit DKIM Cryptographic Signing Key #1',
    },
    {
      type: 'CNAME',
      host: 'selector2._domainkey',
      value: `selector2-${cleanDomain.replace(/\./g, '-')}._domainkey.${tenantPrefix}.onmicrosoft.com`,
      purpose: '2048-bit DKIM Cryptographic Signing Key #2 (Automatic Rotation)',
    },
    {
      type: 'TXT',
      host: '_dmarc',
      value: `v=DMARC1; p=quarantine; pct=100; rua=mailto:dmarc@${cleanDomain}; sp=quarantine`,
      purpose: 'DMARC Policy enforcing alignment & daily forensic reporting',
    },
    {
      type: 'CNAME',
      host: 'autodiscover',
      value: 'autodiscover.outlook.com',
      purpose: 'Outlook Desktop & Mobile zero-config mailbox discovery',
    },
    {
      type: 'CNAME',
      host: 'enterpriseenrollment',
      value: 'enterpriseenrollment.manage.microsoft.com',
      purpose: 'Windows Autopilot & Microsoft Intune MDM automatic enrollment',
    },
  ];

  // Dynamic PowerShell script assembly
  const generatedScript = [
    '# ms365.help Production Tenant Hardening Script',
    `# Target Domain: ${cleanDomain}`,
    '# Modules Required: ExchangeOnlineManagement, Microsoft.Graph, MicrosoftTeams, Microsoft.Online.SharePoint.PowerShell',
    '',
    'Connect-ExchangeOnline -ShowBanner:$false',
    scriptOptions.auditLog ? 'Set-AdminAuditLogConfig -UnifiedAuditLogIngestionEnabled $true' : '# (Skipped) Unified Audit Log',
    scriptOptions.blockAutoForward ? 'Set-RemoteDomain Default -AutoForwardEnabled $false' : '# (Skipped) Block Auto-Forwarding',
    scriptOptions.disableSmtpAuth ? 'Set-TransportConfig -SmtpClientAuthenticationDisabled $true -AllowPlusAddressInRecipients $true' : '# (Skipped) SMTP AUTH Disablement',
    scriptOptions.enableDkim ? `New-DkimSigningConfig -DomainName "${cleanDomain}" -Enabled $true` : '# (Skipped) DKIM Enablement',
    '',
    scriptOptions.restrictSharePoint
      ? `Connect-SPOService -Url "https://${tenantPrefix}-admin.sharepoint.com"\nSet-SPOTenant -SharingCapability ExistingExternalUserSharingOnly -DefaultSharingLinkType Direct`
      : '# (Skipped) SharePoint External Sharing Hardening',
    '',
    scriptOptions.disableConsumerTeams
      ? 'Connect-MicrosoftTeams\nSet-CsTenantFederationConfiguration -AllowTeamsConsumer $false'
      : '# (Skipped) Teams Consumer Chat Restriction',
  ].join('\n');

  function downloadScript() {
    const blob = new Blob([generatedScript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ms365-setup-${cleanDomain}.ps1`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const categories = ['All', ...Array.from(new Set(articles.map((a) => a.category)))];
  const aq = articleQuery.trim().toLowerCase();
  const filteredArticles = articles.filter((a) => {
    if (articleCategory !== 'All' && a.category !== articleCategory) return false;
    if (aq && !`${a.title} ${a.summary} ${a.category} ${a.products.join(' ')}`.toLowerCase().includes(aq)) return false;
    return true;
  });

  return (
    <div className="space-y-4 sm:space-y-6 animate-panel-reveal">
      {/* Compact Balanced Studio Banner — Minimal on Mobile */}
      <section className="glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="sky-accent-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold">
              <Server className="h-3.5 w-3.5" /> ms365.help Onboarding Suite
            </span>
            <span className="gold-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold">
              {articles.length} Live Articles Indexed
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {strings.tenantTitle}
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {strings.tenantSubtitle}
          </p>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => setTab('admin-centers')}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold cursor-pointer ${
                tab === 'admin-centers' ? 'mint-pill-btn' : 'skeuo-well text-[var(--text-secondary)]'
              }`}
            >
              <Layers className="h-4 w-4" />
              All Admin Centers ({ADMIN_CENTER_GUIDES.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('wizard')}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold cursor-pointer ${
                tab === 'wizard' ? 'sky-pill-btn' : 'skeuo-well text-[var(--text-secondary)]'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Tenant Wizard &amp; PS1 ({completedTasks.length}/{totalWizardTasks})
            </button>
            <button
              type="button"
              onClick={() => setTab('dns')}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold cursor-pointer ${
                tab === 'dns' ? 'sky-pill-btn' : 'skeuo-well text-[var(--text-secondary)]'
              }`}
            >
              <Globe className="h-4 w-4" />
              DNS &amp; Mail Security
            </button>
            <button
              type="button"
              onClick={() => setTab('articles')}
              className={`flex items-center gap-2 rounded-2xl px-4 py-2 text-xs font-bold cursor-pointer ${
                tab === 'articles' ? 'gold-pill-btn' : 'skeuo-well text-[var(--text-secondary)]'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              All Tenant Guides ({articles.length})
            </button>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-5 skeuo-well rounded-3xl p-4 flex-col sm:flex-row items-center gap-4">
          <img
            src="/images/tenant-shield.jpg"
            alt="3D Microsoft 365 Tenant Setup Shield & Cloud Infrastructure"
            className="w-full sm:w-44 h-40 rounded-2xl object-cover shrink-0 shadow-md"
          />
          <div className="flex-1 w-full space-y-2.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-[var(--text-primary)]">
              <span>Tenant Readiness</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-300">{progressPct}%</span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-emerald-500/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="space-y-1 text-[11px] text-[var(--text-secondary)]">
              {TENANT_SETUP_PHASES.slice(0, 4).map((p) => {
                const phaseDone = p.tasks.filter((t) => completedTasks.includes(t.id)).length;
                return (
                  <div key={p.id} className="flex items-center justify-between gap-2">
                    <span className="truncate">P{p.phaseNumber}: {p.title.split(',')[0]}</span>
                    <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300 shrink-0">
                      {phaseDone}/{p.tasks.length}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* TAB 0: ALL 12 MICROSOFT ADMIN CENTERS ILLUSTRATED GUIDES & ARTICLES */}
      {tab === 'admin-centers' && (
        <AdminCentersGuide initialCenterId={initialAdminCenter} />
      )}

      {/* TAB 1: INTERACTIVE TENANT SETUP WIZARD + SCRIPT BUILDER */}
      {tab === 'wizard' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Phase Checklists */}
          <div className="xl:col-span-7 space-y-4">
            <div className="glass-card rounded-3xl p-5 flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  Tenant Deployment Readiness
                </div>
                <div className="mt-1 text-sm font-bold text-[var(--text-primary)]">
                  {completedTasks.length} of {totalWizardTasks} Critical Setup Controls Verified ({progressPct}%)
                </div>
              </div>
              <div className="w-36 h-3 rounded-full bg-emerald-500/15 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-sky-500 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            {TENANT_SETUP_PHASES.map((phase) => (
              <div key={phase.id} className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/80 dark:bg-emerald-950/60 border border-emerald-500/20">
                      <MsProductLogo product={phase.product} size={28} />
                    </div>
                    <div>
                      <span className="font-mono text-[10px] font-bold uppercase text-emerald-600 dark:text-emerald-300">
                        Phase {phase.phaseNumber} • ~{phase.estimatedMinutes} min
                      </span>
                      <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                        {phase.title}
                      </h2>
                    </div>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-[var(--text-secondary)]">{phase.summary}</p>

                <div className="space-y-3">
                  {phase.tasks.map((task) => {
                    const done = completedTasks.includes(task.id);
                    return (
                      <div
                        key={task.id}
                        className={`rounded-2xl border p-4 transition ${
                          done
                            ? 'border-emerald-500/45 bg-emerald-500/12'
                            : 'border-emerald-500/18 bg-white/60 dark:bg-emerald-950/35'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <button
                            type="button"
                            onClick={() => toggleTask(task.id)}
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition cursor-pointer ${
                              done
                                ? 'bg-emerald-500 border-emerald-500 text-white'
                                : 'border-emerald-500/40 bg-white/80 dark:bg-emerald-950/60'
                            }`}
                          >
                            {done && <Check className="h-3.5 w-3.5" />}
                          </button>
                          <div className="flex-1 min-w-0 space-y-2">
                            <div className="text-xs sm:text-sm font-bold text-[var(--text-primary)]">
                              {task.title}
                            </div>
                            <p className="text-xs text-[var(--text-secondary)]">{task.whyItMatters}</p>
                            <div className="code-glass rounded-xl p-2.5 flex items-center justify-between gap-2">
                              <code className="font-mono text-[11px] text-[var(--text-primary)] break-words">
                                {task.psCommand}
                              </code>
                              <button
                                type="button"
                                onClick={() => copyText(task.id, task.psCommand)}
                                className="shrink-0 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                              >
                                {copiedKey === task.id ? strings.copied : strings.copyCommand}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Dynamic Tenant Provisioning PowerShell Script Builder */}
          <div className="xl:col-span-5 glass-card rounded-3xl p-6 space-y-4 sticky top-24">
            <div className="flex items-center gap-2.5">
              <MsProductLogo product="powershell" size={30} />
              <div>
                <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  One-Click Tenant Hardening Script (.ps1)
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Customize your Microsoft 365 provisioning script
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--text-primary)] mb-1">
                Target Primary Domain
              </label>
              <input
                type="text"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="contoso.com"
                className="w-full rounded-xl border border-emerald-500/25 bg-white/75 dark:bg-emerald-950/50 px-3.5 py-2 text-xs font-mono text-[var(--text-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {(
                [
                  { k: 'auditLog', label: 'Enable Unified Audit Log' },
                  { k: 'blockAutoForward', label: 'Block Auto Email Forward' },
                  { k: 'disableSmtpAuth', label: 'Disable Legacy SMTP AUTH' },
                  { k: 'enableDkim', label: 'Enable 2048-bit DKIM' },
                  { k: 'restrictSharePoint', label: 'Harden SharePoint Links' },
                  { k: 'disableConsumerTeams', label: 'Block Consumer Teams' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.k}
                  type="button"
                  onClick={() => setScriptOptions((p) => ({ ...p, [opt.k]: !p[opt.k] }))}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left font-semibold cursor-pointer ${
                    scriptOptions[opt.k]
                      ? 'border-emerald-500 bg-emerald-500/15 text-[var(--text-primary)]'
                      : 'border-emerald-500/15 text-[var(--text-muted)]'
                  }`}
                >
                  <CheckCircle2
                    className={`h-3.5 w-3.5 shrink-0 ${
                      scriptOptions[opt.k] ? 'text-emerald-500' : 'opacity-30'
                    }`}
                  />
                  <span>{opt.label}</span>
                </button>
              ))}
            </div>

            <div className="code-glass rounded-2xl p-3.5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                  <Terminal className="h-3.5 w-3.5" /> ms365-setup-{cleanDomain}.ps1
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyText('ps1-full', generatedScript)}
                    className="flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                  >
                    {copiedKey === 'ps1-full' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedKey === 'ps1-full' ? strings.copied : strings.copyCommand}</span>
                  </button>
                  <button
                    type="button"
                    onClick={downloadScript}
                    className="mint-pill-btn flex items-center gap-1 rounded-lg px-2.5 py-1 text-[10px] font-bold cursor-pointer"
                  >
                    <Download className="h-3 w-3" /> .ps1
                  </button>
                </div>
              </div>
              <pre className="max-h-72 overflow-y-auto font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-words">
                {generatedScript}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE DNS & MAIL AUTHENTICATION RECORD GENERATOR */}
      {tab === 'dns' && (
        <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                Microsoft 365 DNS Record Generator (MX, SPF, DKIM, DMARC &amp; Intune)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Type your domain below to generate copy-ready Cloudflare / GoDaddy / Azure DNS records.
              </p>
            </div>
            <input
              type="text"
              value={domainInput}
              onChange={(e) => setDomainInput(e.target.value)}
              placeholder="Enter domain (e.g. acme-corp.com)"
              className="w-full md:w-72 rounded-2xl border border-emerald-500/25 bg-white/75 dark:bg-emerald-950/50 px-4 py-2.5 text-sm font-mono text-[var(--text-primary)]"
            />
          </div>

          <div className="space-y-3">
            {dnsRecords.map((rec, idx) => (
              <div
                key={`${rec.type}-${rec.host}`}
                className="rounded-2xl border border-emerald-500/18 bg-white/65 dark:bg-emerald-950/35 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="rounded-lg bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      {rec.type}
                    </span>
                    <span className="font-mono text-xs font-bold text-[var(--text-primary)]">
                      Host: {rec.host}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-sky-700 dark:text-sky-300 break-words">
                    {rec.value}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">{rec.purpose}</p>
                </div>

                <button
                  type="button"
                  onClick={() => copyText(`dns-${idx}`, rec.value)}
                  className="shrink-0 flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                >
                  {copiedKey === `dns-${idx}` ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedKey === `dns-${idx}` ? strings.copied : 'Copy Record'}</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: 200+ CRAWLED TENANT SETUP & ADMIN ARTICLES */}
      {tab === 'articles' && (
        <div className="space-y-5">
          <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-emerald-500" />
                <span className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  Showing {Math.min(visibleCount, filteredArticles.length)} of {filteredArticles.length} Crawled Microsoft Tenant &amp; Admin Guides
                </span>
              </div>

              <div className="relative w-full md:w-80">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
                <input
                  type="text"
                  value={articleQuery}
                  onChange={(e) => {
                    setArticleQuery(e.target.value);
                    setVisibleCount(30);
                  }}
                  placeholder="Search Entra, Intune, Exchange, Copilot..."
                  className="w-full rounded-2xl border border-emerald-500/20 bg-white/70 dark:bg-emerald-950/45 pl-10 pr-4 py-2 text-xs text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => {
                const count = cat === 'All' ? articles.length : articles.filter((a) => a.category === cat).length;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setArticleCategory(cat);
                      setVisibleCount(30);
                    }}
                    className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      articleCategory === cat
                        ? 'mint-pill-btn'
                        : 'border border-emerald-500/18 bg-white/50 dark:bg-emerald-950/35 text-[var(--text-secondary)]'
                    }`}
                  >
                    {cat} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
            {filteredArticles.slice(0, visibleCount).map((art) => (
              <a
                key={art.uid}
                href={art.url}
                target="_blank"
                rel="noreferrer"
                className="glass-card glass-3d-hover rounded-2xl p-4 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <MsProductLogo
                        product={art.productKey || inferProductLogo(`${art.title} ${art.category}`)}
                        size={22}
                      />
                      <span className="truncate rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        {art.category}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                      {art.kind}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-[var(--text-primary)] line-clamp-2">
                    {art.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-3">
                    {art.summary}
                  </p>
                </div>

                <div className="pt-2 border-t border-emerald-500/12 flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1 text-[var(--text-muted)]">
                    <Clock className="h-3 w-3" /> {art.durationMinutes} min • {art.level}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                    Read Guide <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </a>
            ))}
          </div>

          {visibleCount < filteredArticles.length && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((v) => v + 45)}
                className="mint-pill-btn rounded-2xl px-6 py-3 text-xs font-bold cursor-pointer"
              >
                Load More Articles ({filteredArticles.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
