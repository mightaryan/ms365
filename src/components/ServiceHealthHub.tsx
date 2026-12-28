import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Info,
  Search,
  ShieldAlert,
  Terminal,
  Wrench,
} from 'lucide-react';
import { MS_ERROR_CODES } from '../data/tenantSetupData';
import { TRIAGE_FLOWS } from '../data/msArsenal';
import type { UIStrings } from '../i18n/translations';
import type { HealthItem } from '../types';
import { MsProductLogo } from './MicrosoftLogos';

interface ServiceHealthHubProps {
  items: HealthItem[];
  strings: UIStrings;
}

// Rich crisp visual architectural illustration per Microsoft workload
function WorkloadVisualCard({ item }: { item: HealthItem }) {
  const isIncident = item.kind === 'incident';
  const isDegraded = item.kind === 'degradation';
  const isHealthy = item.kind === 'healthy';

  const statusColor = isIncident
    ? '#f43f5e'
    : isDegraded
    ? '#f59e0b'
    : isHealthy
    ? '#10b981'
    : '#0ea5e9';

  const labelsByWorkload: Record<HealthItem['workloadKey'], [string, string, string]> = {
    exchange: ['MX Edge Gateway', 'Transport Queue', 'User Mailbox'],
    teams: ['Teams Client v2', 'Loop / Channel Cache', 'Live Meeting Plane'],
    entra: ['User Sign-In', 'Conditional Access', 'Sign-In Telemetry'],
    intune: ['Surface OOBE', 'Autopilot ESP Sync', 'Intune Policy'],
    sharepoint: ['SharePoint Library', 'Semantic Indexer', 'M365 Copilot'],
    copilot: ['Prompt Grounding', 'LLM Orchestrator', 'Purview Guard'],
    azure: ['Anycast Edge', 'Regional Compute', 'Storage & AKS'],
  };

  const [n1, n2, n3] = labelsByWorkload[item.workloadKey] || labelsByWorkload.azure;

  return (
    <div className="skeuo-well relative h-36 w-full rounded-2xl overflow-hidden p-3">
      <svg viewBox="0 0 430 116" className="h-full w-full text-[var(--text-primary)]" role="img" aria-label={`${item.service} diagram`}>
        <defs>
          <linearGradient id={`line-${item.id}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor={statusColor} />
            <stop offset="100%" stopColor="#0ea5e9" />
          </linearGradient>
        </defs>

        {/* Background Grid Circles */}
        <circle cx="215" cy="58" r="50" fill="none" stroke={statusColor} strokeOpacity="0.16" strokeDasharray="4 4" />
        <line x1="70" y1="58" x2="360" y2="58" stroke={`url(#line-${item.id})`} strokeWidth="3" strokeLinecap="round" />

        {/* Node 1 */}
        <rect x="8" y="34" width="110" height="48" rx="12" className="fill-emerald-500/15 dark:fill-emerald-500/20" stroke="#10b981" strokeWidth="1.5" />
        <circle cx="22" cy="48" r="4" fill="#10b981" />
        <text x="63" y="63" textAnchor="middle" fill="currentColor" fontSize="9.5" fontWeight="700">
          {n1}
        </text>

        {/* Center Node (affected / monitored plane) */}
        <rect x="136" y="25" width="158" height="66" rx="14" className="fill-white dark:fill-[#0f2922]" stroke={statusColor} strokeWidth="2.2" />
        <circle cx="215" cy="39" r="4.5" fill={statusColor} />
        <text x="215" y="57" textAnchor="middle" fill="currentColor" fontSize="10" fontWeight="800">
          {n2}
        </text>
        <text x="215" y="75" textAnchor="middle" fill={statusColor} fontSize="7.6" fontWeight="800">
          {item.status.toUpperCase()}
        </text>

        {/* Node 3 */}
        <rect x="312" y="34" width="110" height="48" rx="12" className="fill-sky-500/15 dark:fill-sky-500/20" stroke="#0ea5e9" strokeWidth="1.5" />
        <circle cx="326" cy="48" r="4" fill="#0ea5e9" />
        <text x="367" y="63" textAnchor="middle" fill="currentColor" fontSize="9.5" fontWeight="700">
          {n3}
        </text>
      </svg>

      <span className="absolute top-2 right-2 rounded-full bg-white/95 dark:bg-emerald-950/95 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[var(--text-primary)] border border-emerald-500/25 shadow-sm">
        {item.id}
      </span>
    </div>
  );
}

export function ServiceHealthHub({ items, strings }: ServiceHealthHubProps) {
  const [filter, setFilter] = useState<'all' | 'incident' | 'advisory' | 'degradation'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [errQuery, setErrQuery] = useState<string>('');
  const [errProductFilter, setErrProductFilter] = useState<string>('All');
  const [selectedTriageId, setSelectedTriageId] = useState<string>(TRIAGE_FLOWS[0].id);

  const filtered = items.filter((item) => (filter === 'all' ? true : item.kind === filter));
  const activeTriage = TRIAGE_FLOWS.find((t) => t.id === selectedTriageId) || TRIAGE_FLOWS[0];
  const errGroups = ['All', 'Entra ID', 'Intune', 'Exchange', 'Teams', 'Windows', 'Azure'];
  const filteredErrors = MS_ERROR_CODES.filter((e) => {
    if (errProductFilter !== 'All' && !`${e.product} ${e.title}`.toLowerCase().includes(errProductFilter.toLowerCase())) {
      return false;
    }
    return !errQuery.trim()
      ? true
      : `${e.code} ${e.product} ${e.title} ${e.plainMeaning}`.toLowerCase().includes(errQuery.trim().toLowerCase());
  });

  const counts = {
    all: items.length,
    incident: items.filter((i) => i.kind === 'incident').length,
    advisory: items.filter((i) => i.kind === 'advisory').length,
    degradation: items.filter((i) => i.kind === 'degradation').length,
  };

  function copyCmd(id: string, cmd: string) {
    navigator.clipboard.writeText(cmd);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-5 animate-panel-reveal">
      <div className="glass-card rounded-3xl p-5 sm:p-7 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {strings.healthTitle}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] max-w-3xl">
            {strings.healthSubtitle}
          </p>
        </div>

        {/* Filter Pills inside Recessed Clay Segmented Control */}
        <div className="skeuo-well clay-rail rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {(
            [
              { id: 'all', label: `${strings.filterAll} (${counts.all})`, activeClass: 'mint-pill-btn' },
              { id: 'incident', label: `${strings.filterIncidents} (${counts.incident})`, activeClass: 'gold-pill-btn' },
              { id: 'advisory', label: `${strings.filterAdvisories} (${counts.advisory})`, activeClass: 'sky-pill-btn' },
              { id: 'degradation', label: `${strings.filterDegradations} (${counts.degradation})`, activeClass: 'violet-pill-btn' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                filter === f.id
                  ? f.activeClass
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/60 dark:hover:bg-emerald-950/50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Workload Health Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-5">
        {filtered.map((item) => {
          const badgeIcon =
            item.kind === 'incident' ? (
              <ShieldAlert className="h-3.5 w-3.5" />
            ) : item.kind === 'degradation' ? (
              <AlertTriangle className="h-3.5 w-3.5" />
            ) : item.kind === 'healthy' ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <Info className="h-3.5 w-3.5" />
            );

          const badgeTone =
            item.kind === 'incident'
              ? 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-500/30'
              : item.kind === 'degradation'
              ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
              : item.kind === 'healthy'
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
              : 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30';

          return (
            <article key={item.id} className="glass-card glass-3d-hover rounded-3xl p-5 sm:p-6 space-y-4">
              {/* Visual Architecture Graphic */}
              <WorkloadVisualCard item={item} />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-emerald-500/20 mt-0.5">
                    <MsProductLogo product={item.workloadKey} size={22} />
                  </div>
                  <div>
                    <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {item.service}
                    </span>
                    <h2 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
                      {item.title}
                    </h2>
                  </div>
                </div>
                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badgeTone}`}>
                  {badgeIcon}
                  {item.status}
                </span>
              </div>

              {/* Simple Explanation */}
              <div className="rounded-2xl bg-emerald-500/8 border border-emerald-500/18 p-4">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                  {strings.simpleExplanationLabel}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text-primary)]">
                  {item.simpleExplanation}
                </p>
              </div>

              {/* Admin Action + ETA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="skeuo-well rounded-2xl p-3.5">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {strings.adminActionLabel}
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{item.adminAction}</p>
                </div>

                <div className="skeuo-well rounded-2xl p-3.5">
                  <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                    <Clock className="h-3 w-3" />
                    <span>{strings.etaLabel}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[var(--text-primary)]">
                    {item.etaNextUpdate}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--text-muted)]">
                    Regions: {item.affectedRegions.join(', ')}
                  </p>
                </div>
              </div>

              {/* Diagnostic PowerShell / CLI */}
              <div className="code-glass rounded-2xl p-3">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                    <Terminal className="h-3 w-3" /> Diagnostic Command
                  </span>
                  <button
                    type="button"
                    onClick={() => copyCmd(item.id, item.diagnosticCmd)}
                    className="flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                  >
                    {copiedId === item.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedId === item.id ? strings.copied : strings.copyCommand}</span>
                  </button>
                </div>
                <pre className="overflow-x-auto font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-words">
                  {item.diagnosticCmd}
                </pre>
              </div>

              <div className="flex items-center justify-between pt-1 text-xs text-[var(--text-muted)]">
                <span>Source: {item.source}</span>
                <a
                  href={item.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Official Portal <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Interactive Helpdesk Symptom Triage Wizard */}
      <section className="glass-card rounded-[2rem] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="gold-accent-badge inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
              Guided IT Helpdesk Triage
            </span>
            <h2 className="mt-1.5 font-display text-xl font-extrabold text-[var(--text-primary)]">
              Interactive Incident &amp; Ticket Triage Playbooks
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Select a live user or tenant symptom to walk through verified step-by-step Microsoft remediation checks.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {TRIAGE_FLOWS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSelectedTriageId(t.id)}
              className={`rounded-2xl px-4 py-2 text-xs font-bold cursor-pointer transition ${
                t.id === activeTriage.id
                  ? 'gold-pill-btn'
                  : 'glass-card text-[var(--text-secondary)] hover:border-amber-500/45'
              }`}
            >
              {t.symptom}
            </button>
          ))}
        </div>

        <div className="rounded-3xl border border-amber-500/25 bg-white/75 dark:bg-emerald-950/40 p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
              {activeTriage.symptom}
            </h3>
            <span className="gold-accent-badge rounded-full px-3 py-0.5 text-[11px] font-bold">
              {activeTriage.product} • {activeTriage.severity} Priority
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {activeTriage.steps.map((st) => (
              <div key={st.check} className="skeuo-well rounded-2xl p-4 space-y-2">
                <div className="text-xs font-bold text-[var(--text-primary)]">{st.check}</div>
                <p className="text-[11px] text-[var(--text-secondary)]">
                  <strong className="text-emerald-700 dark:text-emerald-300">Expected:</strong> {st.expected}
                </p>
                {st.command && (
                  <pre className="code-glass rounded-xl p-2 font-mono text-[10px] text-[var(--text-primary)] whitespace-pre-wrap break-words">
                    {st.command}
                  </pre>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Microsoft Error Code Decoder */}
      <section className="glass-card rounded-[2rem] p-6 sm:p-8 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
              <Wrench className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                Microsoft Error Code &amp; Sign-In Troubleshooting Decoder ({MS_ERROR_CODES.length}+ Codes)
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                Paste an Entra ID (<code className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">AADSTS</code>), Intune (<code className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">0x8018*</code> / <code className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">0x87D1*</code>), Teams/OneDrive (<code className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">CAA2000B</code>), or Exchange (<code className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">550 5.7.*</code>) code.
              </p>
            </div>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
            <input
              type="text"
              value={errQuery}
              onChange={(e) => setErrQuery(e.target.value)}
              placeholder="Lookup e.g. AADSTS50076, 0x80180014..."
              className="w-full rounded-2xl border border-emerald-500/25 bg-white/75 dark:bg-emerald-950/50 pl-10 pr-4 py-2 text-xs font-mono text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="skeuo-well clay-rail rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto">
          {errGroups.map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => setErrProductFilter(grp)}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition ${
                errProductFilter === grp ? 'sky-pill-btn' : 'text-[var(--text-secondary)]'
              }`}
            >
              {grp}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {filteredErrors.map((err) => (
            <div
              key={err.code}
              className="skeuo-well rounded-2xl p-4 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-rose-500/12 border border-rose-500/25 px-2.5 py-0.5 font-mono text-xs font-extrabold text-rose-600 dark:text-rose-300">
                  {err.code}
                </span>
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  {err.product}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[var(--text-primary)]">{err.title}</h3>
              <p className="text-xs text-[var(--text-secondary)]">{err.plainMeaning}</p>
              <ul className="space-y-1 pt-1 border-t border-emerald-500/12">
                {err.fixSteps.map((st) => (
                  <li key={st} className="flex items-start gap-1.5 text-[11px] text-[var(--text-primary)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{st}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
