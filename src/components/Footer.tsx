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
  totalFeedsCount = 14,
}: FooterProps) {
  return (
    <footer className="mx-auto w-full max-w-[1680px] px-3 sm:px-5 lg:px-8 pb-6 sm:pb-8 pt-2">
      <div className="glass-card rounded-2xl sm:rounded-3xl px-4 py-4 sm:px-6 sm:py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-3 sm:gap-4">
        <div className="space-y-0.5">
          <div className="font-display text-sm sm:text-base font-extrabold text-[var(--text-primary)]">
            ms365<span className="text-[#2f64c8] dark:text-[#6ea2f5]">.help</span>
          </div>
          <p className="hidden sm:block text-xs text-[var(--text-muted)]">
            Microsoft 365, Azure, Admin Center Guides, 3D Academy, Service Health &amp; IT Tools.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] sm:text-xs font-semibold text-[var(--text-secondary)]">
          <button type="button" onClick={() => onNavigate('tenant')} className="hover:text-[var(--text-primary)] cursor-pointer">
            Admin Guides
          </button>
          <button type="button" onClick={() => onNavigate('news')} className="hover:text-[var(--text-primary)] cursor-pointer">
            News
          </button>
          <button type="button" onClick={() => onNavigate('health')} className="hover:text-[var(--text-primary)] cursor-pointer">
            Health
          </button>
          <button type="button" onClick={() => onNavigate('academy')} className="hover:text-[var(--text-primary)] cursor-pointer">
            3D Academy
          </button>
          <button type="button" onClick={() => onNavigate('roadmap')} className="hover:text-[var(--text-primary)] cursor-pointer">
            Roadmap
          </button>
          <button type="button" onClick={() => onNavigate('tools')} className="hover:text-[var(--text-primary)] cursor-pointer">
            IT Tools
          </button>
          <button type="button" onClick={() => onNavigate('store')} className="hover:text-[var(--text-primary)] cursor-pointer">
            M365 License Store
          </button>
          <button type="button" onClick={() => onNavigate('jobs')} className="hover:text-[var(--text-primary)] cursor-pointer">
            24h Jobs
          </button>
          <button
            type="button"
            onClick={onOpenAutopilot}
            className="mint-accent-badge rounded-full px-2.5 py-1 font-mono text-[10px] font-bold hover:opacity-85 transition cursor-pointer"
          >
            {liveFeedsCount}/{totalFeedsCount} • {new Date(lastSyncedAt).toLocaleTimeString()}
          </button>
        </div>
      </div>
    </footer>
  );
}
