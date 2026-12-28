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
    <header className="sticky top-2.5 z-40 w-full px-3 sm:px-5 lg:px-8">
      <div className="glass-card-strong mx-auto max-w-[1680px] rounded-2xl px-2.5 py-2 sm:px-4 lg:px-5">
        {/* Always Single-Row Desktop Bar (lg+), Clean Compact Top + Scrollable Strip on Mobile/Tablet (<lg) */}
        <div className="flex items-center justify-between gap-1.5 sm:gap-2 lg:gap-3">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => onSelectSection('overview')}
            className="flex items-center gap-2 sm:gap-2.5 shrink-0 text-left group cursor-pointer"
          >
            <div className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-sky-600 shadow-md shadow-emerald-500/25 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
              <div className="grid grid-cols-2 gap-0.5">
                <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-[2px] bg-rose-200" />
                <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-[2px] bg-emerald-200" />
                <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-[2px] bg-sky-200" />
                <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 rounded-[2px] bg-amber-200" />
              </div>
            </div>
            <span className="font-display text-sm sm:text-lg font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
              ms365<span className="text-emerald-500">.help</span>
            </span>
          </button>

          {/* Reflexive Desktop Single-Row Navigation (lg+ fits cleanly without wrapping!) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex flex-1 items-center justify-center gap-0.5 min-w-0 overflow-x-auto no-scrollbar rounded-xl skeuo-well px-1.5 py-1"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`flex items-center gap-1.5 rounded-lg px-2 xl:px-2.5 2xl:px-3 py-1.5 text-[11px] xl:text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'mint-pill-btn'
                      : 'text-[var(--text-secondary)] hover:bg-emerald-500/10 hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 hidden xl:inline" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right Action Cluster (Never wraps) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="skeuo-well flex items-center gap-1.5 rounded-xl px-2 sm:px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:border-emerald-500/45 transition cursor-pointer"
              title="Search Everything (Ctrl+K)"
              aria-label="Global Search"
            >
              <Search className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden 2xl:inline text-[11px]">Search</span>
              <kbd className="hidden 2xl:inline-block rounded bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[10px] text-emerald-700 dark:text-emerald-300">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={onOpenAutopilot}
              className="flex items-center gap-1 sm:gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/12 px-2 sm:px-2.5 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20 transition cursor-pointer"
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
              <span className="font-mono text-[11px]">
                {liveFeedsCount}/{totalFeedsCount}
              </span>
            </button>

            {/* Language Selector */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen((v) => !v)}
                className="skeuo-well flex items-center gap-1 rounded-xl px-2 sm:px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-emerald-500/45 transition cursor-pointer"
                aria-label="Select Language"
              >
                <Globe className="h-3.5 w-3.5 text-sky-500" />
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
              className="skeuo-well flex items-center gap-1.5 rounded-xl px-2 sm:px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)] hover:border-amber-500/50 transition cursor-pointer"
              title={theme === 'light' ? strings.darkMode : strings.lightMode}
              aria-label="Toggle Light or Dark Theme"
            >
              {theme === 'light' ? (
                <Moon className="h-3.5 w-3.5 text-amber-600" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-amber-300" />
              )}
            </button>

            {cartCount > 0 && (
              <button
                type="button"
                onClick={onOpenCart}
                className="gold-pill-btn flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold cursor-pointer"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{cartCount}</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile & Small Tablet Scrollable Navigation Strip (< lg) */}
        <nav
          aria-label="Mobile Navigation"
          className="mt-2 flex lg:hidden items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectSection(item.id)}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? 'mint-pill-btn'
                    : 'skeuo-well text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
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
