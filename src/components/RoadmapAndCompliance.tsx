import { useState } from 'react';
import {
  AlertOctagon,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FileCheck2,
  Filter,
  GitBranch,
  Search,
  Sparkles,
  Terminal,
} from 'lucide-react';
import type { UIStrings } from '../i18n/translations';
import type { DeprecationItem, GuidelineItem, RoadmapItem } from '../types';
import { MsProductLogo, inferProductLogo } from './MicrosoftLogos';

interface RoadmapAndComplianceProps {
  roadmaps: RoadmapItem[];
  deprecations: DeprecationItem[];
  guidelines: GuidelineItem[];
  strings: UIStrings;
}

export function RoadmapAndCompliance({
  roadmaps,
  deprecations,
  guidelines,
  strings,
}: RoadmapAndComplianceProps) {
  const [activeTab, setActiveTab] = useState<'roadmaps' | 'deprecations' | 'guidelines'>('deprecations');
  const [suiteFilter, setSuiteFilter] = useState<'All' | 'Microsoft 365' | 'Azure'>('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [query, setQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const q = query.trim().toLowerCase();

  const filteredRoadmaps = roadmaps.filter((r) => {
    if (suiteFilter !== 'All' && r.suite !== suiteFilter) return false;
    if (statusFilter !== 'All' && !r.status.toLowerCase().includes(statusFilter.toLowerCase())) return false;
    if (q && !`${r.title} ${r.product} ${r.summary} ${r.tags.join(' ')}`.toLowerCase().includes(q)) return false;
    return true;
  });

  const filteredDeprecations = deprecations.filter((d) => {
    if (!q) return true;
    return `${d.title} ${d.category} ${d.deprecatedCommand} ${d.replacementCommand} ${d.simpleExplanation}`
      .toLowerCase()
      .includes(q);
  });

  const filteredGuidelines = guidelines.filter((g) => {
    if (!q) return true;
    return `${g.title} ${g.category} ${g.audience} ${g.summary}`.toLowerCase().includes(q);
  });

  function copyCmd(id: string, cmd: string) {
    navigator.clipboard.writeText(cmd);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="space-y-5 animate-panel-reveal">
      {/* Header & Tabs */}
      <div className="glass-card rounded-3xl p-5 sm:p-7 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              {strings.roadmapTitle}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] max-w-3xl">
              {strings.roadmapSubtitle}
            </p>
          </div>

          <div className="skeuo-well clay-rail rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('deprecations')}
              className={`shrink-0 whitespace-nowrap flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === 'deprecations'
                  ? 'gold-pill-btn'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/60 dark:hover:bg-emerald-950/50'
              }`}
            >
              <Terminal className="h-3.5 w-3.5" />
              {strings.tabDeprecations} ({deprecations.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('roadmaps')}
              className={`shrink-0 whitespace-nowrap flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === 'roadmaps'
                  ? 'sky-pill-btn'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/60 dark:hover:bg-emerald-950/50'
              }`}
            >
              <GitBranch className="h-3.5 w-3.5" />
              {strings.tabRoadmaps} ({roadmaps.length})
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('guidelines')}
              className={`shrink-0 whitespace-nowrap flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === 'guidelines'
                  ? 'mint-pill-btn'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/60 dark:hover:bg-emerald-950/50'
              }`}
            >
              <FileCheck2 className="h-3.5 w-3.5" />
              {strings.tabGuidelines} ({guidelines.length})
            </button>
          </div>
        </div>

        {/* Search + Roadmap Suite Filters */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by product, command (e.g. Get-MsolUser), Teams, Entra, AKS..."
              className="w-full rounded-2xl border border-emerald-500/20 bg-white/65 dark:bg-emerald-950/40 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-emerald-500"
            />
          </div>

          {activeTab === 'roadmaps' && (
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="h-4 w-4 text-emerald-500 hidden sm:inline" />
              {(['All', 'Microsoft 365', 'Azure'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSuiteFilter(s)}
                  className={`rounded-xl px-3 py-2 text-xs font-bold cursor-pointer ${
                    suiteFilter === s
                      ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                      : 'border border-emerald-500/15 text-[var(--text-secondary)]'
                  }`}
                >
                  {s}
                </button>
              ))}
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-emerald-500/20 bg-white/70 dark:bg-emerald-950/50 px-3 py-2 text-xs font-semibold text-[var(--text-primary)]"
              >
                <option value="All">All Statuses</option>
                <option value="development">In Development</option>
                <option value="rolling">Rolling Out</option>
                <option value="launched">Launched / GA</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: DEPRECATED COMMANDS REGISTRY */}
      {activeTab === 'deprecations' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-5">
          {filteredDeprecations.map((dep) => (
            <article key={dep.id} className="glass-card glass-3d-hover rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/80 dark:bg-emerald-950/60 border border-emerald-500/20 mt-0.5">
                    <MsProductLogo product={inferProductLogo(`${dep.category} ${dep.title}`)} size={20} />
                  </div>
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                      {dep.category}
                    </span>
                    <h2 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
                      {dep.title}
                    </h2>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-300">
                    <AlertOctagon className="h-3 w-3 shrink-0" /> {dep.status}
                  </span>
                  <span className="font-mono text-[10px] text-[var(--text-muted)] text-right">
                    {dep.deadline}
                  </span>
                </div>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                {dep.simpleExplanation}
              </p>

              {/* Deprecated vs Replacement Command */}
              <div className="space-y-2.5">
                <div className="rounded-2xl border border-rose-500/25 bg-rose-500/8 p-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-300">
                    Retired / Deprecated Command
                  </div>
                  <pre className="mt-1 font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-words line-through opacity-80">
                    {dep.deprecatedCommand}
                  </pre>
                </div>

                <div className="code-glass rounded-2xl p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      Modern Replacement Command
                    </span>
                    <button
                      type="button"
                      onClick={() => copyCmd(dep.id, dep.replacementCommand)}
                      className="flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                    >
                      {copiedId === dep.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                      <span>{copiedId === dep.id ? strings.copied : strings.copyCommand}</span>
                    </button>
                  </div>
                  <pre className="mt-1.5 font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-words">
                    {dep.replacementCommand}
                  </pre>
                </div>
              </div>

              <ul className="space-y-1.5 pt-1">
                {dep.migrationSteps.map((step) => (
                  <li key={step} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-1 flex justify-end">
                <a
                  href={dep.learnUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Official Migration Docs <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB 2: LIVE M365 & AZURE ROADMAPS */}
      {activeTab === 'roadmaps' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {filteredRoadmaps.slice(0, 48).map((rm) => {
            const isLaunched = /launch|ga/i.test(rm.status);
            const isRolling = /roll/i.test(rm.status);
            const statusClass = isLaunched
              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
              : isRolling
              ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/30'
              : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30';

            return (
              <a
                key={rm.id}
                href={rm.url}
                target="_blank"
                rel="noreferrer"
                className="glass-card glass-3d-hover rounded-3xl p-5 flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      {rm.suite} • {rm.product}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${statusClass}`}>
                      {rm.status}
                    </span>
                  </div>

                  <h3 className="font-display text-sm font-bold text-[var(--text-primary)] line-clamp-2">
                    {rm.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] line-clamp-3">
                    {rm.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-emerald-500/12 flex items-center justify-between text-[11px]">
                  <span className="font-mono text-[var(--text-muted)]">
                    ETA: {rm.rolloutDate}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                    Details <ExternalLink className="h-3 w-3" />
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      )}

      {/* TAB 3: IT ADMIN GUIDELINES */}
      {activeTab === 'guidelines' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-5">
          {filteredGuidelines.map((g) => (
            <article key={g.id} className="glass-card glass-3d-hover rounded-3xl p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    {g.category} • {g.audience}
                  </span>
                  <h2 className="mt-0.5 font-display text-lg font-bold text-[var(--text-primary)]">
                    {g.title}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Sparkles className="h-3 w-3" /> {g.priority}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                {g.summary}
              </p>

              <ul className="space-y-2 rounded-2xl bg-emerald-500/8 border border-emerald-500/18 p-4">
                {g.checklist.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-xs text-[var(--text-primary)]">
                    <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-end">
                <a
                  href={g.docUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Read Official Baseline <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
