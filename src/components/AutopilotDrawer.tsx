import { CheckCircle2, Clock, Cpu, RefreshCw, X } from 'lucide-react';
import type { UIStrings } from '../i18n/translations';
import type { DashboardSnapshot } from '../types';

interface AutopilotDrawerProps {
  open: boolean;
  onClose: () => void;
  snapshot: DashboardSnapshot;
  isSyncing: boolean;
  onTriggerSync: () => void;
  strings: UIStrings;
}

export function AutopilotDrawer({
  open,
  onClose,
  snapshot,
  isSyncing,
  onTriggerSync,
  strings,
}: AutopilotDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-sm">
      <div className="glass-card-strong h-full w-full max-w-lg p-6 overflow-y-auto flex flex-col justify-between gap-6">
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white">
                <Cpu className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                  ms365.help Hourly Autopilot Engine
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Crawls official Microsoft APIs &amp; RSS feeds every 60 minutes
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 hover:bg-emerald-500/15 cursor-pointer"
              aria-label="Close"
            >
              <X className="h-5 w-5 text-[var(--text-primary)]" />
            </button>
          </div>

          <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/25 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs">
              <div className="font-bold text-[var(--text-primary)]">
                Last Sync: {new Date(snapshot.meta.lastSyncedAt).toLocaleString()}
              </div>
              <div className="flex items-center gap-1.5 text-[var(--text-secondary)]">
                <Clock className="h-3.5 w-3.5 text-emerald-500" />
                Next Hourly Run: {new Date(snapshot.meta.nextScheduledAt).toLocaleTimeString()}
              </div>
            </div>

            <button
              type="button"
              disabled={isSyncing}
              onClick={onTriggerSync}
              className="mint-pill-btn flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>{isSyncing ? strings.syncing : strings.syncNow}</span>
            </button>
          </div>

          {/* Live Feed Telemetry List */}
          <div className="space-y-2.5">
            <div className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              Live Feed Pipeline ({snapshot.meta.liveFeedsCount}/{snapshot.meta.totalFeedsCount} Active)
            </div>
            {snapshot.telemetry.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-emerald-500/18 bg-white/60 dark:bg-emerald-950/40 p-3.5 space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[var(--text-primary)]">{t.name}</span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      t.status === 'live'
                        ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {t.status.toUpperCase()} {t.httpStatus ? `(${t.httpStatus})` : ''}
                  </span>
                </div>
                <p className="text-[11px] text-[var(--text-secondary)]">{t.note}</p>
                <div className="flex items-center justify-between font-mono text-[10px] text-[var(--text-muted)]">
                  <span>{t.count} items</span>
                  <span>{t.latencyMs}ms</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/15 bg-white/45 dark:bg-emerald-950/30 p-3.5 text-[11px] text-[var(--text-muted)]">
          Production Autopilot runs via Express Server hourly scheduler (<code className="font-mono">60m</code>), GitHub Actions cron (<code className="font-mono">0 * * * *</code>), and Vercel Cron (<code className="font-mono">/api/index?cron=1</code>).
        </div>
      </div>
    </div>
  );
}
