import type { SectionId } from '../types';

interface FooterProps {
  onNavigate: (section: SectionId) => void;
  lastSyncedAt: string;
  onOpenAutopilot?: () => void;
  liveFeedsCount?: number;
  totalFeedsCount?: number;
}

export function Footer({
  onNavigate,
  lastSyncedAt,
  onOpenAutopilot,
  liveFeedsCount = 0,
  totalFeedsCount = 16,
}: FooterProps) {
  return (
    <footer className="mx-auto w-full max-w-[1680px] px-3 sm:px-5 lg:px-8 pb-8 pt-4">
      <div className="glass-card rounded-3xl px-6 py-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="font-display text-base font-extrabold text-[var(--text-primary)]">
            ms365<span className="text-emerald-500">.help</span>
          </div>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            All-in-One Microsoft 365, Azure, Copilot AI News, IT Admin Tenant Setup Studio, 3D Academy, Service Health &amp; 24h Careers Portal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-[var(--text-secondary)]">
          <button type="button" onClick={() => onNavigate('tenant')} className="hover:text-emerald-500 cursor-pointer">
            Tenant Setup
          </button>
          <button type="button" onClick={() => onNavigate('news')} className="hover:text-emerald-500 cursor-pointer">
            AI &amp; News
          </button>
          <button type="button" onClick={() => onNavigate('health')} className="hover:text-emerald-500 cursor-pointer">
            Service Health
          </button>
          <button type="button" onClick={() => onNavigate('academy')} className="hover:text-emerald-500 cursor-pointer">
            3D Academy
          </button>
          <button type="button" onClick={() => onNavigate('roadmap')} className="hover:text-emerald-500 cursor-pointer">
            Deprecated CLI
          </button>
          <button type="button" onClick={() => onNavigate('tools')} className="hover:text-emerald-500 cursor-pointer">
            IT Tools Hub
          </button>
          <button type="button" onClick={() => onNavigate('store')} className="hover:text-emerald-500 cursor-pointer">
            Surface &amp; M365 Store
          </button>
          <button type="button" onClick={() => onNavigate('jobs')} className="hover:text-emerald-500 cursor-pointer">
            24h Jobs
          </button>
          <button
            type="button"
            onClick={onOpenAutopilot}
            className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer"
          >
            Autopilot {liveFeedsCount}/{totalFeedsCount} • {new Date(lastSyncedAt).toLocaleTimeString()}
          </button>
        </div>
      </div>
    </footer>
  );
}
