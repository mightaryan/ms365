import { Suspense, lazy, useEffect, useState } from 'react';
import { ExternalLink, ShoppingBag, Trash2, X } from 'lucide-react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { OverviewDashboard } from './components/OverviewDashboard';
import { getLangMeta, getStrings } from './i18n/translations';
import type { DashboardSnapshot, LanguageCode, SectionId, StoreItem } from './types';

const Academy3DStudio = lazy(() =>
  import('./components/Academy3DStudio').then((m) => ({ default: m.Academy3DStudio }))
);
const AutopilotDrawer = lazy(() =>
  import('./components/AutopilotDrawer').then((m) => ({ default: m.AutopilotDrawer }))
);
const Ms365Chatbot = lazy(() =>
  import('./components/Ms365Chatbot').then((m) => ({ default: m.Ms365Chatbot }))
);
const JobsPortal24h = lazy(() =>
  import('./components/JobsPortal24h').then((m) => ({ default: m.JobsPortal24h }))
);
const ITToolsHub = lazy(() =>
  import('./components/ITToolsHub').then((m) => ({ default: m.ITToolsHub }))
);
const NewsAndAIHub = lazy(() =>
  import('./components/NewsAndAIHub').then((m) => ({ default: m.NewsAndAIHub }))
);
const RoadmapAndCompliance = lazy(() =>
  import('./components/RoadmapAndCompliance').then((m) => ({ default: m.RoadmapAndCompliance }))
);
const SearchModal = lazy(() =>
  import('./components/SearchModal').then((m) => ({ default: m.SearchModal }))
);
const ServiceHealthHub = lazy(() =>
  import('./components/ServiceHealthHub').then((m) => ({ default: m.ServiceHealthHub }))
);
const StoreHub = lazy(() =>
  import('./components/StoreHub').then((m) => ({ default: m.StoreHub }))
);
const TenantSetupStudio = lazy(() =>
  import('./components/TenantSetupStudio').then((m) => ({ default: m.TenantSetupStudio }))
);

const EMPTY_SNAPSHOT: DashboardSnapshot = {
  meta: {
    domain: 'ms365.help',
    reason: 'loading',
    lastSyncedAt: new Date().toISOString(),
    nextScheduledAt: new Date(Date.now() + 3600 * 1000).toISOString(),
    intervalMinutes: 60,
    liveFeedsCount: 0,
    totalFeedsCount: 14,
  },
  telemetry: [],
  health: [],
  roadmaps: [],
  learn: { certifications: [], articles: [] },
  tenantArticles: [],
  deprecations: [],
  guidelines: [],
  news: [],
  jobs: { items: [], last24hCount: 0, totalMicrosoftOpenings: 0 },
};

const PATH_TO_SECTION: Record<string, SectionId> = {
  '/': 'overview',
  '/tenant-setup': 'tenant',
  '/news': 'news',
  '/health': 'health',
  '/3d-academy': 'academy',
  '/roadmaps': 'roadmap',
  '/tools': 'tools',
  '/store': 'store',
  '/jobs': 'jobs',
};

const SECTION_META: Record<SectionId, { path: string; title: string }> = {
  overview: {
    path: '/',
    title: 'ms365.help — Microsoft 365, AI & Azure IT Command Center, 3D Academy & Tenant Setup',
  },
  tenant: {
    path: '/tenant-setup',
    title: 'Microsoft 365 Tenant Setup Studio, DNS Generator & 500+ Guides | ms365.help',
  },
  news: {
    path: '/news',
    title: 'Microsoft Official News, Copilot AI & Product Launches | ms365.help',
  },
  health: {
    path: '/health',
    title: 'Microsoft Service Health, Incident ETAs & Error Code Decoder | ms365.help',
  },
  academy: {
    path: '/3d-academy',
    title: 'Interactive 3D Microsoft Certification Academy (AZ-900 to AZ-305 & MS-102) | ms365.help',
  },
  roadmap: {
    path: '/roadmaps',
    title: 'Microsoft 365 & Azure Roadmaps, Guidelines & Deprecated CLI | ms365.help',
  },
  tools: {
    path: '/tools',
    title: 'Microsoft IT Tools Hub: WhatIsMyTenantID, MyIP, NetworkTest & JWT | ms365.help',
  },
  store: {
    path: '/store',
    title: 'Microsoft 365, Copilot, Intune & Cloud License Store | ms365.help',
  },
  jobs: {
    path: '/jobs',
    title: 'Microsoft 24-Hour Live Job Portal & Cloud Careers | ms365.help',
  },
};

export function App() {
  const [section, setSection] = useState<SectionId>(() => {
    const clean = window.location.pathname.replace(/\/+$/, '') || '/';
    return PATH_TO_SECTION[clean] || 'overview';
  });
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('ms365_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const [lang, setLang] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem('ms365_lang') as LanguageCode | null;
    return saved || 'en';
  });

  const [snapshot, setSnapshot] = useState<DashboardSnapshot>(EMPTY_SNAPSHOT);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [autopilotOpen, setAutopilotOpen] = useState<boolean>(false);
  const [chatOpen, setChatOpen] = useState<boolean>(false);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [cart, setCart] = useState<{ item: StoreItem; qty: number }[]>([]);
  const [selectedAdminCenter, setSelectedAdminCenter] = useState<string | null>(null);

  const openAdminCenterGuide = (centerId?: string) => {
    setSelectedAdminCenter(centerId || null);
    setSection('tenant');
  };

  const strings = getStrings(lang);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('ms365_theme', theme);
  }, [theme]);

  useEffect(() => {
    const meta = getLangMeta(lang);
    document.documentElement.dir = meta.dir;
    document.documentElement.lang = meta.code;
    localStorage.setItem('ms365_lang', lang);
  }, [lang]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    const meta = SECTION_META[section];
    if (meta) {
      document.title = meta.title;
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.setAttribute('href', `https://ms365.help${meta.path}`);
      if (window.location.pathname !== meta.path) {
        window.history.replaceState(null, '', `${meta.path}${window.location.search}`);
      }
    }
  }, [section]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  async function loadDashboard() {
    try {
      const res = await fetch('/api/dashboard');
      if (res.ok) {
        const data = (await res.json()) as DashboardSnapshot;
        setSnapshot(data);
      }
    } catch (err) {
      console.error('Failed loading MS365.help dashboard:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
    const timer = setInterval(loadDashboard, 5 * 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  async function triggerManualSync() {
    setIsSyncing(true);
    try {
      const res = await fetch('/api/autopilot/sync', { method: 'POST' });
      if (res.ok) {
        const fresh = (await res.json()) as DashboardSnapshot;
        setSnapshot(fresh);
      }
    } finally {
      setIsSyncing(false);
    }
  }

  function addToCart(item: StoreItem) {
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) => (c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { item, qty: 1 }];
    });
  }

  const totalCartItems = cart.reduce((acc, c) => acc + c.qty, 0);

  return (
    <div className="min-h-screen flex flex-col">
      <div className="mint-aurora-bg" />
      <div className="mint-grid-overlay" />

      <Navbar
        activeSection={section}
        onSelectSection={setSection}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
        lang={lang}
        onSelectLang={setLang}
        strings={strings}
        onOpenSearch={() => setSearchOpen(true)}
        cartCount={totalCartItems}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1 mx-auto w-full max-w-[1680px] px-3 sm:px-5 lg:px-8 pt-3 sm:pt-5 pb-8 sm:pb-10">
        {loading && snapshot.health.length === 0 ? (
          <div className="glass-card rounded-3xl p-12 text-center space-y-3">
            <div className="mx-auto h-10 w-10 rounded-2xl bg-emerald-500 animate-pulse" />
            <p className="text-sm font-bold text-[var(--text-primary)]">
              Initializing ms365.help Autopilot Telemetry...
            </p>
          </div>
        ) : (
          <Suspense
            fallback={
              <div className="glass-card rounded-3xl p-10 text-center text-xs font-bold text-[var(--text-muted)]">
                Loading ms365.help module...
              </div>
            }
          >
            {section === 'overview' && (
              <OverviewDashboard
                snapshot={snapshot}
                theme={theme}
                strings={strings}
                onNavigate={setSection}
                onOpenAdminCenter={openAdminCenterGuide}
              />
            )}

            {section === 'tenant' && (
              <TenantSetupStudio
                articles={snapshot.tenantArticles || snapshot.learn.articles.map((a) => ({
                  ...a,
                  kind: 'Module',
                  category: 'Tenant Onboarding & DNS',
                }))}
                strings={strings}
                initialAdminCenter={selectedAdminCenter}
              />
            )}

            {section === 'news' && (
              <NewsAndAIHub news={snapshot.news} strings={strings} />
            )}

            {section === 'health' && (
              <ServiceHealthHub items={snapshot.health} strings={strings} />
            )}

            {section === 'academy' && (
              <Academy3DStudio
                articles={snapshot.learn.articles}
                certifications={snapshot.learn.certifications}
                theme={theme}
                lang={lang}
                strings={strings}
              />
            )}

            {section === 'roadmap' && (
              <RoadmapAndCompliance
                roadmaps={snapshot.roadmaps}
                deprecations={snapshot.deprecations}
                guidelines={snapshot.guidelines}
                strings={strings}
              />
            )}

            {section === 'tools' && <ITToolsHub strings={strings} />}

            {section === 'store' && (
              <StoreHub
                strings={strings}
                cart={cart}
                onAddToCart={addToCart}
                onOpenCart={() => setCartOpen(true)}
              />
            )}

            {section === 'jobs' && (
              <JobsPortal24h
                jobs={snapshot.jobs.items}
                last24hCount={snapshot.jobs.last24hCount}
                totalOpenings={snapshot.jobs.totalMicrosoftOpenings}
                strings={strings}
              />
            )}
          </Suspense>
        )}
      </main>

      <Footer
        onNavigate={setSection}
        lastSyncedAt={snapshot.meta.lastSyncedAt}
        onOpenAutopilot={() => setAutopilotOpen(true)}
        liveFeedsCount={snapshot.meta.liveFeedsCount}
        totalFeedsCount={snapshot.meta.totalFeedsCount}
      />

      <Suspense fallback={null}>
        <Ms365Chatbot
          open={chatOpen}
          onToggle={setChatOpen}
          snapshot={snapshot}
          onJump={(target) => {
            setSection(target);
            if (window.innerWidth < 768) setChatOpen(false);
          }}
        />
        {searchOpen && (
          <SearchModal
            open={searchOpen}
            onClose={() => setSearchOpen(false)}
            snapshot={snapshot}
            onJump={setSection}
          />
        )}

        {autopilotOpen && (
          <AutopilotDrawer
            open={autopilotOpen}
            onClose={() => setAutopilotOpen(false)}
            snapshot={snapshot}
            isSyncing={isSyncing}
            onTriggerSync={triggerManualSync}
            strings={strings}
          />
        )}
      </Suspense>

      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-sm">
          <div className="glass-card-strong h-full w-full max-w-md p-6 flex flex-col justify-between gap-4 overflow-y-auto">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-5 w-5 text-emerald-500" />
                  <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                    {strings.quoteCart} ({totalCartItems})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="rounded-xl p-1.5 hover:bg-emerald-500/15 cursor-pointer"
                >
                  <X className="h-5 w-5 text-[var(--text-primary)]" />
                </button>
              </div>

              {cart.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">Your IT procurement quote list is empty.</p>
              ) : (
                <div className="space-y-3">
                  {cart.map(({ item, qty }) => (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-emerald-500/20 bg-white/60 dark:bg-emerald-950/40 p-3.5 flex items-start justify-between gap-2"
                    >
                      <div>
                        <div className="text-xs font-bold text-[var(--text-primary)]">{item.name}</div>
                        <div className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                          Qty: {qty} × ${item.priceOneTime ?? item.priceMonthly} ({item.priceUnit})
                        </div>
                        <a
                          href={item.officialUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                        >
                          Official Microsoft Checkout <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCart((p) => p.filter((x) => x.item.id !== item.id))}
                        className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-500/15 cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <button
                type="button"
                onClick={() => setCart([])}
                className="rounded-xl border border-emerald-500/25 px-4 py-2.5 text-xs font-bold text-[var(--text-secondary)] hover:bg-emerald-500/10 cursor-pointer"
              >
                Clear Quote List
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
