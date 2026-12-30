import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Copy,
  ExternalLink,
  FileText,
  Layers,
  Search,
  ShieldCheck,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { ADMIN_CENTER_GUIDES, type AdminCenterGuide } from '../data/adminCentersData';
import { MsProductLogo } from './MicrosoftLogos';

interface AdminCentersGuideProps {
  initialCenterId?: string | null;
  copiedTextNotice?: string;
}

export function AdminCentersGuide({ initialCenterId }: AdminCentersGuideProps) {
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialCenterId && ADMIN_CENTER_GUIDES.some((g) => g.id === initialCenterId)) {
      return initialCenterId;
    }
    return ADMIN_CENTER_GUIDES[0].id;
  });
  const [query, setQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<string>('All');
  const [subView, setSubView] = useState<'steps' | 'articles'>('steps');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeBladeIdx, setActiveBladeIdx] = useState<number>(0);
  const [completedSteps, setCompletedSteps] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ms365_admin_center_steps');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (initialCenterId && ADMIN_CENTER_GUIDES.some((g) => g.id === initialCenterId)) {
      setSelectedId(initialCenterId);
      setActiveBladeIdx(0);
    }
  }, [initialCenterId]);

  useEffect(() => {
    try {
      localStorage.setItem('ms365_admin_center_steps', JSON.stringify(completedSteps));
    } catch {
      // ignore storage quota errors
    }
  }, [completedSteps]);

  const ql = query.trim().toLowerCase();
  const filteredCenters = ADMIN_CENTER_GUIDES.filter((c) => {
    if (difficultyFilter !== 'All' && c.difficulty !== difficultyFilter) return false;
    if (!ql) return true;
    const haystack = [
      c.name,
      c.shortName,
      c.summary,
      c.leastPrivilegeRole,
      ...c.steps.map((s) => `${s.title} ${s.objective} ${s.portalPath}`),
      ...c.deepArticles.map((a) => `${a.title} ${a.takeAwayBanner}`),
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(ql);
  });

  const activeCenter: AdminCenterGuide =
    ADMIN_CENTER_GUIDES.find((c) => c.id === selectedId) || ADMIN_CENTER_GUIDES[0];

  const activeIdx = ADMIN_CENTER_GUIDES.findIndex((c) => c.id === activeCenter.id);
  const prevCenter = ADMIN_CENTER_GUIDES[(activeIdx - 1 + ADMIN_CENTER_GUIDES.length) % ADMIN_CENTER_GUIDES.length];
  const nextCenter = ADMIN_CENTER_GUIDES[(activeIdx + 1) % ADMIN_CENTER_GUIDES.length];

  const totalAllSteps = ADMIN_CENTER_GUIDES.reduce((acc, g) => acc + g.steps.length, 0);
  const totalAllArticles = ADMIN_CENTER_GUIDES.reduce((acc, g) => acc + g.deepArticles.length, 0);
  const totalDoneSteps = completedSteps.length;
  const masteryPct = Math.round((totalDoneSteps / Math.max(1, totalAllSteps)) * 100);

  const centerDoneCount = activeCenter.steps.filter((s) => completedSteps.includes(s.id)).length;
  const centerPct = Math.round((centerDoneCount / Math.max(1, activeCenter.steps.length)) * 100);

  function toggleStep(id: string) {
    setCompletedSteps((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function selectCenter(id: string) {
    setSelectedId(id);
    setActiveBladeIdx(0);
    setSubView('steps');
  }

  async function copyCommand(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // ignore clipboard restrictions
    }
  }

  const activeBlade = activeCenter.portalBlades[activeBladeIdx] || activeCenter.portalBlades[0];

  return (
    <div className="space-y-6 animate-panel-reveal">
      {/* Admin Mastery Strip + Search & Filter */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="mint-accent-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold">
                <Layers className="h-3.5 w-3.5" /> 12 Official Microsoft Admin Portals Covered
              </span>
              <span className="gold-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold">
                {totalAllSteps} Verified Steps &amp; {totalAllArticles} Deep Engineering Articles
              </span>
            </div>
            <h2 className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
              All Microsoft Admin Centers — Illustrated Guides, Click Paths &amp; Articles
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
              Step-by-step production hardening guides across every Microsoft portal so admins can learn, verify commands, and check off tasks in one place.
            </p>
          </div>

          <div className="skeuo-well rounded-2xl px-4 py-3 min-w-[240px] space-y-1.5">
            <div className="flex items-center justify-between text-xs font-extrabold text-[var(--text-primary)]">
              <span>Estate Mastery</span>
              <span className="font-mono text-emerald-600 dark:text-emerald-300">
                {totalDoneSteps}/{totalAllSteps} ({masteryPct}%)
              </span>
            </div>
            <div className="h-2.5 w-full rounded-full bg-emerald-500/15 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 transition-all duration-300"
                style={{ width: `${masteryPct}%` }}
              />
            </div>
            <div className="text-[10px] text-[var(--text-muted)]">
              Saved locally across all 12 Microsoft portals
            </div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {(['All', 'Core Essentials', 'Zero Trust Deep Dive', 'Enterprise Scale'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => setDifficultyFilter(tier)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition ${
                  difficultyFilter === tier
                    ? 'mint-pill-btn'
                    : 'skeuo-well text-[var(--text-secondary)] hover:border-emerald-500/40'
                }`}
              >
                {tier}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Entra, DKIM, Autopilot, DLP, Copilot..."
              className="w-full rounded-2xl border border-emerald-500/20 bg-white/75 dark:bg-emerald-950/45 pl-10 pr-4 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        {/* 12 Admin Centers Visual Card Grid Selector */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-2.5 pt-1">
          {filteredCenters.map((center) => {
            const doneCount = center.steps.filter((s) => completedSteps.includes(s.id)).length;
            const active = center.id === activeCenter.id;
            return (
              <button
                key={center.id}
                type="button"
                onClick={() => selectCenter(center.id)}
                className={`text-left rounded-2xl p-2.5 transition cursor-pointer flex flex-col justify-between gap-2 border ${
                  active
                    ? 'border-emerald-500 bg-emerald-500/14 shadow-md ring-2 ring-emerald-500/30'
                    : 'skeuo-well border-emerald-500/15 hover:border-emerald-500/45'
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <MsProductLogo product={center.productKey} size={22} />
                  <span className="font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    {doneCount}/{center.steps.length}
                  </span>
                </div>
                <div>
                  <div className="text-xs font-extrabold text-[var(--text-primary)] line-clamp-1">
                    {center.shortName}
                  </div>
                  <div className="text-[10px] text-[var(--text-muted)] line-clamp-1">
                    {center.steps.length} Steps • {center.deepArticles.length} Art.
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Admin Center Hero Guidebook + Portal Blade Navigator */}
      <article className="glass-card rounded-3xl p-5 sm:p-7 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: 3D Illustration + Role & Launch Header */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="relative rounded-3xl overflow-hidden border border-emerald-500/20 bg-white/70 dark:bg-emerald-950/40 shadow-md">
              <img
                src={activeCenter.image}
                alt={`${activeCenter.name} 3D visual guide`}
                className="w-full h-56 sm:h-64 object-cover"
              />
              <div className="px-4 py-2.5 bg-white/90 dark:bg-emerald-950/85 border-t border-emerald-500/15 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <MsProductLogo product={activeCenter.productKey} size={20} />
                  <span className="text-xs font-extrabold text-[var(--text-primary)] truncate">
                    {activeCenter.name}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {centerPct}% Done
                </span>
              </div>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              {activeCenter.imageCaption}
            </p>

            <div className="rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3 flex items-start gap-2.5">
              <ShieldCheck className="h-4 w-4 text-amber-600 dark:text-amber-300 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                <span className="font-extrabold text-[var(--text-primary)]">Least-Privilege RBAC Role: </span>
                <span className="font-semibold text-amber-800 dark:text-amber-200">{activeCenter.leastPrivilegeRole}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={activeCenter.portalUrl.startsWith('http') ? activeCenter.portalUrl : 'https://admin.microsoft.com'}
                target="_blank"
                rel="noreferrer"
                className="mint-pill-btn inline-flex items-center gap-1.5 rounded-2xl px-4 py-2.5 text-xs font-extrabold"
              >
                <span>Open {activeCenter.shortName} Portal</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>

              <span className="inline-flex items-center gap-1 rounded-xl skeuo-well px-3 py-2 text-[11px] font-bold text-[var(--text-secondary)]">
                <Clock className="h-3.5 w-3.5 text-emerald-500" /> ~{activeCenter.estimatedMinutes} min walkthrough
              </span>
            </div>
          </div>

          {/* Right: Summary + Interactive Portal Blade Visual Map */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="sky-accent-badge rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
                  {activeCenter.difficulty}
                </span>
                <span className="font-mono text-[11px] text-[var(--text-muted)] truncate">
                  {activeCenter.portalUrl}
                </span>
              </div>
              <h3 className="mt-1.5 font-display text-2xl font-extrabold text-[var(--text-primary)]">
                {activeCenter.name} Guide &amp; Runbooks
              </h3>
              <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                {activeCenter.summary}
              </p>
            </div>

            {/* Interactive Portal Blade Diagram */}
            <div className="skeuo-well rounded-3xl p-4 space-y-3 border border-emerald-500/20">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-extrabold text-[var(--text-primary)]">
                  <Compass className="h-4 w-4 text-emerald-500" />
                  <span>Interactive Portal Left-Menu Map (Click a Blade)</span>
                </div>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  UI Click Paths
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeCenter.portalBlades.map((blade, idx) => (
                  <button
                    key={blade.bladeName}
                    type="button"
                    onClick={() => setActiveBladeIdx(idx)}
                    className={`rounded-2xl p-3 text-left transition cursor-pointer border ${
                      idx === activeBladeIdx
                        ? 'border-emerald-500 bg-white dark:bg-[#111b2e] shadow-sm'
                        : 'border-emerald-500/15 bg-white/55 dark:bg-emerald-950/30 hover:border-emerald-500/40'
                    }`}
                  >
                    <div className="text-xs font-extrabold text-[var(--text-primary)] flex items-center justify-between">
                      <span>{blade.bladeName}</span>
                      <ChevronRight className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-sky-700 dark:text-sky-300 truncate">
                      {blade.path}
                    </div>
                  </button>
                ))}
              </div>

              {activeBlade && (
                <div className="rounded-2xl border border-emerald-500/25 bg-white/90 dark:bg-[#0b1220] p-3.5 space-y-1.5">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                    Inside "{activeBlade.bladeName}" ({activeBlade.path})
                  </div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    <span className="font-extrabold">What to Check: </span>
                    {activeBlade.whatToCheck}
                  </p>
                  <p className="text-[11px] text-amber-700 dark:text-amber-300 flex items-start gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                    <span>Pro Tip: {activeBlade.hotkeyTip}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Sub-tab Switch: Step-by-Step Guide vs Deep Articles */}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => setSubView('steps')}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold cursor-pointer ${
                  subView === 'steps' ? 'mint-pill-btn' : 'skeuo-well text-[var(--text-secondary)]'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Step-by-Step Checklist ({centerDoneCount}/{activeCenter.steps.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setSubView('articles')}
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold cursor-pointer ${
                  subView === 'articles' ? 'sky-pill-btn' : 'skeuo-well text-[var(--text-secondary)]'
                }`}
              >
                <FileText className="h-4 w-4" />
                <span>In-Depth Admin Articles ({activeCenter.deepArticles.length})</span>
              </button>
            </div>
          </div>
        </div>

        {/* SUB-VIEW A: NUMBERED STEP-BY-STEP PRODUCTION GUIDE */}
        {subView === 'steps' && (
          <div className="space-y-4 pt-2 border-t border-emerald-500/15">
            {activeCenter.steps.map((step) => {
              const done = completedSteps.includes(step.id);
              return (
                <div
                  key={step.id}
                  className={`rounded-3xl border p-4 sm:p-5 transition space-y-3 ${
                    done
                      ? 'border-emerald-500/50 bg-emerald-500/10'
                      : 'border-emerald-500/18 bg-white/75 dark:bg-emerald-950/35'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleStep(step.id)}
                        aria-label={`Mark step ${step.stepNumber} complete`}
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition cursor-pointer ${
                          done
                            ? 'bg-emerald-500 border-emerald-500 text-white'
                            : 'border-emerald-500/45 bg-white dark:bg-emerald-950/60 hover:border-emerald-500'
                        }`}
                      >
                        {done && <Check className="h-4 w-4" />}
                      </button>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                            STEP {step.stepNumber} • ~{step.durationMin} MIN
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                            {step.portalPath}
                          </span>
                        </div>
                        <h4 className="mt-1 font-display text-base sm:text-lg font-extrabold text-[var(--text-primary)]">
                          {step.title}
                        </h4>
                        <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)]">
                          {step.objective}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Recommended Config Values */}
                  <div className="sm:pl-9 grid grid-cols-1 lg:grid-cols-12 gap-3">
                    <div className="lg:col-span-7 rounded-2xl border border-emerald-500/15 bg-white/80 dark:bg-[#0b1220] p-3.5 space-y-1.5">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                        Recommended Production Configuration
                      </div>
                      <ul className="space-y-1 text-xs text-[var(--text-primary)]">
                        {step.configValues.map((val, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{val}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="lg:col-span-5 rounded-2xl border border-amber-500/25 bg-amber-500/10 p-3.5 space-y-1">
                      <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" /> Admin Watch-Out
                      </div>
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                        {step.pitfallWarning}
                      </p>
                    </div>
                  </div>

                  {/* Copyable CLI Verification Command */}
                  <div className="sm:pl-9">
                    <div className="code-glass rounded-2xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-start gap-2 min-w-0">
                        <Terminal className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                        <code className="font-mono text-[11px] text-[var(--text-primary)] break-all">
                          {step.cliCommand}
                        </code>
                      </div>
                      <button
                        type="button"
                        onClick={() => copyCommand(step.id, step.cliCommand)}
                        className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/15 px-3 py-1.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 cursor-pointer"
                      >
                        {copiedId === step.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedId === step.id ? 'Copied' : 'Copy Command'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SUB-VIEW B: FULL INLINE ENGINEERING ARTICLES */}
        {subView === 'articles' && (
          <div className="space-y-5 pt-2 border-t border-emerald-500/15">
            {activeCenter.deepArticles.map((art) => (
              <div
                key={art.id}
                className="rounded-3xl border border-emerald-500/20 bg-white/80 dark:bg-emerald-950/35 p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="sky-accent-badge rounded-full px-3 py-0.5 text-[10px] font-extrabold">
                      <BookOpen className="inline h-3 w-3 mr-1" /> Deep Engineering Guide
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {art.readTimeMin} min read • {art.audience}
                    </span>
                  </div>
                </div>

                <h4 className="font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
                  {art.title}
                </h4>

                <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs sm:text-sm font-semibold text-emerald-900 dark:text-emerald-200">
                  Key Takeaway: {art.takeAwayBanner}
                </div>

                <div className="space-y-4">
                  {art.sections.map((sec, sIdx) => (
                    <div key={sIdx} className="space-y-2">
                      <h5 className="font-display text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
                        {sec.heading}
                      </h5>
                      <p className="text-xs sm:text-sm leading-relaxed text-[var(--text-secondary)]">
                        {sec.body}
                      </p>
                      {sec.bulletPoints && (
                        <ul className="space-y-1.5 pl-1">
                          {sec.bulletPoints.map((pt, pIdx) => (
                            <li key={pIdx} className="flex items-start gap-2 text-xs text-[var(--text-primary)]">
                              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {sec.code && (
                        <div className="code-glass rounded-2xl p-3.5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[10px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                              PowerShell / KQL / CLI Runbook
                            </span>
                            <button
                              type="button"
                              onClick={() => copyCommand(`${art.id}-${sIdx}`, sec.code!)}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 cursor-pointer"
                            >
                              {copiedId === `${art.id}-${sIdx}` ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                              <span>{copiedId === `${art.id}-${sIdx}` ? 'Copied' : 'Copy'}</span>
                            </button>
                          </div>
                          <pre className="font-mono text-[11px] text-[var(--text-primary)] whitespace-pre-wrap break-words">
                            {sec.code}
                          </pre>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Prev / Next Portal Walk-Through Pagination */}
        <div className="pt-4 border-t border-emerald-500/15 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => selectCenter(prevCenter.id)}
            className="skeuo-well inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-emerald-500/45 cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4 text-emerald-500" />
            <MsProductLogo product={prevCenter.productKey} size={18} />
            <span>Previous: {prevCenter.shortName}</span>
          </button>

          <button
            type="button"
            onClick={() => selectCenter(nextCenter.id)}
            className="mint-pill-btn inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-extrabold cursor-pointer"
          >
            <span>Next Portal: {nextCenter.shortName}</span>
            <MsProductLogo product={nextCenter.productKey} size={18} />
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </article>
    </div>
  );
}
