import { useState } from 'react';
import {
  Award,
  Briefcase,
  Building2,
  Clock,
  ExternalLink,
  MapPin,
  Search,
  Sparkles,
} from 'lucide-react';
import type { UIStrings } from '../i18n/translations';
import type { JobItem } from '../types';

interface JobsPortal24hProps {
  jobs: JobItem[];
  last24hCount: number;
  totalOpenings: number;
  strings: UIStrings;
}

export function JobsPortal24h({
  jobs,
  last24hCount,
  totalOpenings,
  strings,
}: JobsPortal24hProps) {
  const [only24h, setOnly24h] = useState<boolean>(true);
  const [workMode, setWorkMode] = useState<'All' | 'Remote' | 'Hybrid' | 'Onsite'>('All');
  const [query, setQuery] = useState<string>('');

  const q = query.trim().toLowerCase();
  const filtered = jobs.filter((job) => {
    if (only24h && !job.within24h) return false;
    if (workMode !== 'All' && !job.workMode.toLowerCase().includes(workMode.toLowerCase())) return false;
    if (
      q &&
      !`${job.title} ${job.department} ${job.location} ${job.certMatch.join(' ')}`
        .toLowerCase()
        .includes(q)
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/12 border border-emerald-500/25 px-3 py-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" /> {last24hCount} Roles Opened in Last 24h •{' '}
              {totalOpenings.toLocaleString()} Active Global Openings
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              {strings.jobsTitle}
            </h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)] max-w-3xl">
              {strings.jobsSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setOnly24h(true)}
              className={`rounded-2xl px-4 py-2 text-xs font-bold cursor-pointer ${
                only24h ? 'mint-pill-btn' : 'glass-card text-[var(--text-secondary)]'
              }`}
            >
              {strings.last24Hours} ({last24hCount})
            </button>
            <button
              type="button"
              onClick={() => setOnly24h(false)}
              className={`rounded-2xl px-4 py-2 text-xs font-bold cursor-pointer ${
                !only24h ? 'mint-pill-btn' : 'glass-card text-[var(--text-secondary)]'
              }`}
            >
              {strings.allRecent} ({jobs.length})
            </button>
          </div>
        </div>

        {/* Search & Work Mode Filter */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search role, city, country, AZ-305, SRE, Security, Data Center..."
              className="w-full rounded-2xl border border-emerald-500/20 bg-white/65 dark:bg-emerald-950/40 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(['All', 'Remote', 'Hybrid', 'Onsite'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setWorkMode(mode)}
                className={`rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  workMode === mode
                    ? 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/40'
                    : 'border border-emerald-500/15 text-[var(--text-secondary)]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Job Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((job) => (
          <article key={job.id} className="glass-card glass-3d-hover rounded-3xl p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                    <Briefcase className="h-5 w-5" />
                  </div>
                  <div>
                    <span className="font-mono text-[10px] font-bold text-[var(--text-muted)]">
                      Job ID #{job.id} • {job.source}
                    </span>
                    <h2 className="font-display text-base sm:text-lg font-bold text-[var(--text-primary)]">
                      {job.title}
                    </h2>
                  </div>
                </div>

                <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  <Clock className="h-3 w-3" />
                  {job.hoursAgo < 1 ? `${job.minutesAgo}m ago` : `${job.hoursAgo}h ago`}
                </span>
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{job.summary}</p>

              <div className="flex flex-wrap gap-2 text-[11px]">
                <span className="inline-flex items-center gap-1 rounded-xl bg-white/60 dark:bg-emerald-950/40 border border-emerald-500/15 px-2.5 py-1 text-[var(--text-primary)]">
                  <Building2 className="h-3 w-3 text-emerald-500" />
                  {job.department}
                </span>
                <span className="inline-flex items-center gap-1 rounded-xl bg-white/60 dark:bg-emerald-950/40 border border-emerald-500/15 px-2.5 py-1 text-[var(--text-primary)]">
                  <MapPin className="h-3 w-3 text-sky-500" />
                  {job.location}
                </span>
                <span className="rounded-xl bg-sky-500/12 border border-sky-500/20 px-2.5 py-1 font-semibold text-sky-700 dark:text-sky-300">
                  {job.workMode}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-emerald-500/15">
              <div className="flex items-center gap-1.5">
                <Award className="h-3.5 w-3.5 text-emerald-500" />
                <span className="text-[11px] font-semibold text-[var(--text-muted)]">Cert Match:</span>
                {job.certMatch.map((c) => (
                  <span
                    key={c}
                    className="rounded-lg bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                  >
                    {c}
                  </span>
                ))}
              </div>

              <a
                href={job.url}
                target="_blank"
                rel="noreferrer"
                className="mint-pill-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold"
              >
                {strings.applyMicrosoft} <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>
        ))}

        {filtered.length === 0 && (
          <div className="md:col-span-2 glass-card rounded-3xl p-10 text-center text-sm text-[var(--text-secondary)]">
            No matching Microsoft roles for this filter. Try switching to All Crawled Openings or clearing the search query.
          </div>
        )}
      </div>
    </div>
  );
}
