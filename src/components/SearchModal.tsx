import { useEffect, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { ACADEMY_3D_LESSONS } from '../data/academy3d';
import { AUTOMATION_VAULT, RBAC_LEAST_PRIVILEGE_MAP } from '../data/msArsenal';
import { STORE_CATALOG } from '../data/storeCatalog';
import { MS_ERROR_CODES } from '../data/tenantSetupData';
import type { DashboardSnapshot, SectionId } from '../types';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  snapshot: DashboardSnapshot;
  onJump: (section: SectionId) => void;
}

export function SearchModal({ open, onClose, snapshot, onJump }: SearchModalProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
      }
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const q = query.trim().toLowerCase();

  const results: { title: string; subtitle: string; badge: string; section: SectionId }[] = [];

  const toolEntries = [
    { title: 'What Is My Tenant ID (Entra ID Lookup)', subtitle: 'whatismytenantid • OpenID & UserRealm lookup', badge: 'IT Tool', section: 'tools' as SectionId },
    { title: 'My Public IP & Entra Named Location CIDR', subtitle: 'myip • IPv4/IPv6, ASN & Conditional Access CIDR', badge: 'IT Tool', section: 'tools' as SectionId },
    { title: 'Microsoft 365 & Azure Network Test', subtitle: 'networktest • Live latency & endpoint probe', badge: 'IT Tool', section: 'tools' as SectionId },
    { title: 'Live MX, SPF, DKIM & DMARC DNS Inspector', subtitle: 'dnslookup • Mail security verification', badge: 'IT Tool', section: 'tools' as SectionId },
    { title: 'Entra JWT Token Decoder & Azure Subnet CIDR', subtitle: 'jwt.ms • Local token claims & GUID generator', badge: 'IT Tool', section: 'tools' as SectionId },
  ];
  toolEntries.forEach((t) => {
    if (!q || `${t.title} ${t.subtitle}`.toLowerCase().includes(q)) results.push(t);
  });

  AUTOMATION_VAULT.forEach((v) => {
    if (!q || `${v.title} ${v.category} ${v.purpose} ${v.code}`.toLowerCase().includes(q)) {
      results.push({ title: v.title, subtitle: `${v.category} • ${v.language}`, badge: 'Vault Script', section: 'tools' });
    }
  });

  RBAC_LEAST_PRIVILEGE_MAP.forEach((r) => {
    if (!q || `${r.task} ${r.leastPrivilegeRole}`.toLowerCase().includes(q)) {
      results.push({ title: r.leastPrivilegeRole, subtitle: r.task, badge: 'RBAC Role', section: 'tools' });
    }
  });

  MS_ERROR_CODES.forEach((e) => {
    if (!q || `${e.code} ${e.title} ${e.product}`.toLowerCase().includes(q)) {
      results.push({ title: `${e.code} — ${e.title}`, subtitle: e.product, badge: 'Error Fix', section: 'health' });
    }
  });

  snapshot.health.forEach((h) => {
    if (!q || `${h.service} ${h.title} ${h.simpleExplanation}`.toLowerCase().includes(q)) {
      results.push({ title: `${h.service}: ${h.title}`, subtitle: h.status, badge: 'Health', section: 'health' });
    }
  });

  (snapshot.tenantArticles || []).slice(0, 40).forEach((t) => {
    if (!q || `${t.title} ${t.category} ${t.summary}`.toLowerCase().includes(q)) {
      results.push({ title: t.title, subtitle: `${t.category} • ${t.durationMinutes} min`, badge: 'Tenant Guide', section: 'tenant' });
    }
  });

  snapshot.news.slice(0, 30).forEach((n) => {
    if (!q || `${n.title} ${n.category} ${n.source}`.toLowerCase().includes(q)) {
      results.push({ title: n.title, subtitle: `${n.category} • ${n.source}`, badge: 'AI & News', section: 'news' });
    }
  });

  ACADEMY_3D_LESSONS.forEach((l) => {
    if (!q || `${l.title} ${l.certTag} ${l.tldr}`.toLowerCase().includes(q)) {
      results.push({ title: l.title, subtitle: l.certTag, badge: '3D Lesson', section: 'academy' });
    }
  });

  snapshot.deprecations.forEach((d) => {
    if (!q || `${d.title} ${d.deprecatedCommand} ${d.replacementCommand}`.toLowerCase().includes(q)) {
      results.push({ title: d.title, subtitle: d.deadline, badge: 'Deprecated CLI', section: 'roadmap' });
    }
  });

  snapshot.roadmaps.slice(0, 25).forEach((r) => {
    if (!q || `${r.title} ${r.product} ${r.suite}`.toLowerCase().includes(q)) {
      results.push({ title: r.title, subtitle: `${r.suite} • ${r.status}`, badge: 'Roadmap', section: 'roadmap' });
    }
  });

  STORE_CATALOG.forEach((s) => {
    if (!q || `${s.name} ${s.tagline}`.toLowerCase().includes(q)) {
      results.push({ title: s.name, subtitle: s.tagline, badge: 'Store', section: 'store' });
    }
  });

  snapshot.jobs.items.slice(0, 25).forEach((j) => {
    if (!q || `${j.title} ${j.location} ${j.department}`.toLowerCase().includes(q)) {
      results.push({ title: j.title, subtitle: `${j.location} • ${j.hoursAgo}h ago`, badge: '24h Job', section: 'jobs' });
    }
  });

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-sm pt-16 px-4">
      <div className="glass-card-strong w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl">
        <div className="flex items-center gap-3 border-b border-emerald-500/20 px-5 py-4">
          <Search className="h-5 w-5 text-emerald-500 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search anything across ms365.help (e.g., Tenant DNS, Copilot, AZ-305, Get-MsolUser, Surface)..."
            className="w-full bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 hover:bg-emerald-500/15 cursor-pointer"
          >
            <X className="h-4 w-4 text-[var(--text-primary)]" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-1.5">
          {results.slice(0, 18).map((r, idx) => (
            <button
              key={`${r.badge}-${idx}`}
              type="button"
              onClick={() => {
                onJump(r.section);
                onClose();
              }}
              className="w-full flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left hover:bg-emerald-500/12 transition cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-[var(--text-primary)] truncate">{r.title}</div>
                <div className="text-[11px] text-[var(--text-muted)] truncate">{r.subtitle}</div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {r.badge}
                </span>
                <ArrowRight className="h-3.5 w-3.5 text-emerald-500" />
              </div>
            </button>
          ))}
          {results.length === 0 && (
            <div className="py-10 text-center text-xs text-[var(--text-muted)]">
              No results matched "{query}".
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
