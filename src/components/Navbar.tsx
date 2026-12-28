import { useState } from 'react';
import {
  Activity,
  Briefcase,
  Box,
  Cpu,
  Globe,
  Layers,
  Moon,
  Newspaper,
  RefreshCw,
  Search,
  Server,
  ShoppingBag,
  Sun,
  TerminalSquare,
  Wrench,
} from 'lucide-react';
import { LANGUAGES, type UIStrings } from '../i18n/translations';
import type { LanguageCode, SectionId } from '../types';

interface NavbarProps {
  activeSection: SectionId;
  onSelectSection: (section: SectionId) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  lang: LanguageCode;
  onSelectLang: (lang: LanguageCode) => void;
  strings: UIStrings;
  onOpenSearch: () => void;
  onOpenAutopilot: () => void;
  liveFeedsCount: number;
  totalFeedsCount: number;
  isSyncing: boolean;
  cartCount: number;
  onOpenCart: () => void;
}

export function Navbar({
  activeSection,
  onSelectSection,
  theme,
  onToggleTheme,
  lang,
  onSelectLang,
  strings,
  onOpenSearch,
  onOpenAutopilot,
  liveFeedsCount,
  totalFeedsCount,
  isSyncing,
  cartCount,
  onOpenCart,
}: NavbarProps) {
  const [langOpen, setLangOpen] = useState(false);

  const navItems: { id: SectionId; label: string; icon: typeof Layers }[] = [
    { id: 'overview', label: strings.navOverview, icon: Layers },
    { id: 'tenant', label: strings.navTenant, icon: Server },
    { id: 'news', label: strings.navNews, icon: Newspaper },
    { id: 'health', label: strings.navHealth, icon: Activity },
    { id: 'academy', label: strings.navAcademy, icon: Box },
    { id: 'roadmap', label: strings.navRoadmap, icon: TerminalSquare },
    { id: 'tools', label: strings.navTools, icon: Wrench },
    { id: 'store', label: strings.navStore, icon: ShoppingBag },
    { id: 'jobs', label: strings.navJobs, icon: Briefcase },
  ];

  const currentLang = LANGUAGES.find((l) => l.code === lang) || LANGUAGES[0];

  return (
    <header className="sticky top-3 z-40 mx-auto max-w-[1460px] px-3 sm:px-6">
      <div className="glass-card-strong rounded-2xl px-3 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* MS365.help Brand Logo */}
          <button
            type="button"
            onClick={() => onSelectSection('overview')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-sky-600 shadow-lg shadow-emerald-500/30 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
              <div className="grid grid-cols-2 gap-1">
                <span className="h-2.5 w-2.5 rounded-[3px] bg-rose-200/95" />
                <span className="h-2.5 w-2.5 rounded-[3px] bg-emerald-200/95" />
                <span className="h-2.5 w-2.5 rounded-[3px] bg-sky-200/95" />
                <span className="h-2.5 w-2.5 rounded-[3px] bg-amber-200/95" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
                  ms365<span className="text-emerald-500">.help</span>
                </span>
                <span className="hidden 2xl:inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">
                  Suite
                </span>
              </div>
              <p className="text-[11px] font-medium text-[var(--text-muted)] hidden 2xl:block">
                {strings.brandSubtitle}
              </p>
            </div>
          </button>

          {/* Desktop Navigation Pills */}
          <nav className="hidden xl:flex items-center gap-0.5 rounded-xl bg-emerald-500/6 p-1 border border-emerald-500/12">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`flex items-center gap-1 rounded-lg px-2 2xl:px-2.5 py-1.5 text-[11px] 2xl:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'mint-pill-btn'
                      : 'text-[var(--text-secondary)] hover:bg-emerald-500/10 hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 hidden 2xl:inline" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-white/60 dark:bg-emerald-950/40 px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:border-emerald-500/45 transition cursor-pointer"
              title="Search (Ctrl+K)"
            >
              <Search className="h-3.5 w-3.5 text-emerald-500" />
              <span className="hidden 2xl:inline max-w-[120px] truncate">{strings.searchPlaceholder}</span>
              <kbd className="hidden 2xl:inline-block rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-600 dark:text-emerald-300">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onOpenAutopilot}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer"
              title={strings.autopilotLabel}
            >
              {isSyncing ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin text-emerald-500" />
              ) : (
                <span className="relative flex h-2 w-2 text-emerald-500 live-pulse-dot">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                </span>
              )}
              <Cpu className="h-3.5 w-3.5 hidden sm:inline" />
              <span className="hidden sm:inline">
                {liveFeedsCount}/{totalFeedsCount}
              </span>
            </button>

            {/* Language Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen((v) => !v)}
                className="flex items-center gap-1 rounded-xl border border-emerald-500/20 bg-white/60 dark:bg-emerald-950/40 px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-emerald-500/45 transition cursor-pointer"
                aria-label="Select Language"
              >
                <Globe className="h-3.5 w-3.5 text-emerald-500" />
                <span>{currentLang.code.toUpperCase()}</span>
              </button>

              {langOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />
                  <div className="glass-card-strong absolute right-0 mt-2 z-50 w-52 rounded-2xl p-1.5 shadow-2xl">
                    <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Modern Languages
                    </div>
                    <div className="max-h-72 overflow-y-auto space-y-0.5">
                      {LANGUAGES.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => {
                            onSelectLang(l.code);
                            setLangOpen(false);
                          }}
                          className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium transition cursor-pointer ${
                            l.code === lang
                              ? 'bg-emerald-500/18 text-emerald-700 dark:text-emerald-300 font-semibold'
                              : 'text-[var(--text-secondary)] hover:bg-emerald-500/10'
                          }`}
                        >
                          <span>{l.nativeName}</span>
                          <span className="font-mono text-[10px] opacity-70">{l.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={onToggleTheme}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-white/60 dark:bg-emerald-950/40 px-2.5 py-2 text-xs font-semibold text-[var(--text-primary)] hover:border-emerald-500/45 transition cursor-pointer"
              title={theme === 'light' ? strings.darkMode : strings.lightMode}
            >
              {theme === 'light' ? (
                <Moon className="h-3.5 w-3.5 text-emerald-600" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-emerald-300" />
              )}
              <span className="hidden 2xl:inline">
                {theme === 'light' ? strings.lightMode : strings.darkMode}
              </span>
            </button>

            {cartCount > 0 && (
              <button
                type="button"
                onClick={onOpenCart}
                className="mint-pill-btn flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{cartCount}</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Nav Strip */}
        <nav className="mt-2.5 flex xl:hidden items-center gap-1.5 overflow-x-auto pb-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'mint-pill-btn'
                    : 'bg-emerald-500/8 text-[var(--text-secondary)] hover:bg-emerald-500/15'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
