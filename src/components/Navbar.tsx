import { useState } from 'react';
import {
  Activity,
  Box,
  Briefcase,
  Globe,
  Layers,
  Menu,
  Moon,
  Newspaper,
  Search,
  Server,
  ShoppingBag,
  Sun,
  TerminalSquare,
  Wrench,
  X,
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
  cartCount,
  onOpenCart,
}: NavbarProps) {
  const [langOpen, setLangOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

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
  const currentItem = navItems.find((n) => n.id === activeSection) || navItems[0];

  const selectAndClose = (id: SectionId) => {
    onSelectSection(id);
    setMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--clay-border)] bg-white/82 dark:bg-[#0a101b]/84 backdrop-blur-2xl supports-[backdrop-filter]:bg-white/75 dark:supports-[backdrop-filter]:bg-[#0a101b]/76">
      <div className="mx-auto max-w-[1680px] px-3 sm:px-5 lg:px-8">
        {/* Sleek Single-Row Minimalist Header Across Every Page & Every Screen */}
        <div className="flex h-14 sm:h-[60px] items-center justify-between gap-2 sm:gap-3">
          {/* Left: Brand Wordmark + Active Page Context on Small Screens */}
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <button
              type="button"
              onClick={() => selectAndClose('overview')}
              className="flex items-center gap-2 sm:gap-2.5 text-left group cursor-pointer shrink-0"
            >
              <div className="relative flex h-8 w-8 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#122244] via-[#0c1830] to-[#1a2232] dark:from-[#f5f7fc] dark:to-[#d8e3f4] shadow-sm ring-1 ring-black/10 dark:ring-white/25 transition-transform duration-200 group-hover:scale-105">
                <div className="grid grid-cols-2 gap-[2px]">
                  <span className="h-[6px] w-[6px] rounded-[1.5px] bg-[#60a5fa] dark:bg-[#1e4596]" />
                  <span className="h-[6px] w-[6px] rounded-[1.5px] bg-[#f8fafc] dark:bg-[#0a162e]" />
                  <span className="h-[6px] w-[6px] rounded-[1.5px] bg-[#cbd5e1] dark:bg-[#3b76e0]" />
                  <span className="h-[6px] w-[6px] rounded-[1.5px] bg-[#38bdf8] dark:bg-[#111827]" />
                </div>
              </div>
              <span className="font-display text-[15px] sm:text-[17px] font-extrabold tracking-tight text-[var(--text-primary)] whitespace-nowrap">
                ms365<span className="text-[#2f64c8] dark:text-[#6ea2f5]">.help</span>
              </span>
            </button>

            {/* Clean Current Page Breadcrumb Pill on Mobile/Tablet (<lg) */}
            {activeSection !== 'overview' && (
              <span className="inline-flex lg:hidden items-center gap-1 text-[11px] font-semibold text-[var(--text-muted)] truncate pl-1.5 border-l border-[var(--clay-border)]">
                {currentItem.label}
              </span>
            )}
          </div>

          {/* Center: Minimalist Single-Row Desktop Navigation (lg+) */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center justify-center gap-0.5 rounded-full border border-[var(--clay-border)] bg-[#eef2f8]/80 dark:bg-[#121927]/80 p-1 min-w-0"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSection(item.id)}
                  className={`flex items-center gap-1.5 rounded-full px-2.5 xl:px-3 py-1.5 text-[11px] xl:text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#0b1833] text-[#f8fafc] dark:bg-[#f4f7fc] dark:text-[#0a162e] shadow-sm font-bold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/70 dark:hover:bg-white/5'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0 hidden xl:inline opacity-85" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Right: Clean Compact Action Controls */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              className="inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 rounded-full border border-[var(--clay-border)] bg-white/80 dark:bg-[#121a28]/80 px-2.5 sm:px-3 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[#2f64c8]/40 transition cursor-pointer"
              title="Search Everything (Ctrl+K)"
              aria-label="Global Search"
            >
              <Search className="h-3.5 w-3.5 text-[#1e4596] dark:text-[#89b4fa]" />
              <span className="hidden 2xl:inline text-[11px]">Search</span>
              <kbd className="hidden 2xl:inline-block rounded bg-[#eef2f8] dark:bg-[#1c2638] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                ⌘K
              </kbd>
            </button>

            {/* Desktop Language Selector */}
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setLangOpen((v) => !v)}
                className="inline-flex items-center gap-1 h-8 sm:h-9 rounded-full border border-[var(--clay-border)] bg-white/80 dark:bg-[#121a28]/80 px-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-[#2f64c8]/40 transition cursor-pointer"
                aria-label="Select Language"
              >
                <Globe className="h-3.5 w-3.5 text-[#2f64c8] dark:text-[#89b4fa]" />
                <span>{currentLang.code.toUpperCase()}</span>
              </button>

              {langOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setLangOpen(false)} />
                  <div className="glass-card-strong absolute right-0 mt-2 z-50 w-52 rounded-2xl p-1.5 shadow-2xl">
                    <div className="px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Languages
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
                              ? 'bg-[#0b1833] text-white dark:bg-[#f4f7fc] dark:text-[#0a162e] font-bold'
                              : 'text-[var(--text-secondary)] hover:bg-[#eef2f8] dark:hover:bg-white/5'
                          }`}
                        >
                          <span>{l.nativeName}</span>
                          <span className="font-mono text-[10px] opacity-75">{l.label}</span>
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
              className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-[var(--clay-border)] bg-white/80 dark:bg-[#121a28]/80 text-[var(--text-primary)] hover:border-[#2f64c8]/40 transition cursor-pointer"
              title={theme === 'light' ? strings.darkMode : strings.lightMode}
              aria-label="Toggle Light or Dark Theme"
            >
              {theme === 'light' ? (
                <Moon className="h-3.5 w-3.5 text-[#0a162e]" />
              ) : (
                <Sun className="h-3.5 w-3.5 text-[#f0d08a]" />
              )}
            </button>

            {cartCount > 0 && (
              <button
                type="button"
                onClick={onOpenCart}
                className="mint-pill-btn inline-flex h-8 sm:h-9 items-center gap-1 rounded-full px-2.5 text-xs font-bold cursor-pointer"
                aria-label="Open Quote Cart"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{cartCount}</span>
              </button>
            )}

            {/* Minimal Mobile & Tablet Menu Button (<lg) — Zero Clipped Nav Strip! */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex lg:hidden h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[#0b1833] text-[#f8fafc] dark:bg-[#f4f7fc] dark:text-[#0a162e] shadow-sm cursor-pointer transition"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Sleek Slide-Down Minimalist Mobile & Tablet Navigation Drawer */}
      {menuOpen && (
        <>
          <div
            className="fixed inset-0 top-14 z-30 bg-[#070c16]/45 backdrop-blur-[2px] lg:hidden"
            onClick={() => setMenuOpen(false)}
          />
          <nav
            aria-label="Mobile Navigation"
            className="relative z-40 lg:hidden border-t border-[var(--clay-border)] bg-white/96 dark:bg-[#0b111c]/96 backdrop-blur-2xl shadow-2xl animate-panel-reveal"
          >
            <div className="mx-auto max-w-[1680px] px-4 py-4 space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => selectAndClose(item.id)}
                      className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition cursor-pointer border ${
                        active
                          ? 'bg-[#0b1833] text-white border-[#0b1833] dark:bg-[#f4f7fc] dark:text-[#0a162e] dark:border-[#f4f7fc] font-bold shadow-sm'
                          : 'border-[var(--clay-border)] bg-[#f5f7fb]/80 dark:bg-[#121a28]/80 text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Mobile Language Selector Strip */}
              <div className="sm:hidden pt-3 border-t border-[var(--clay-border)] flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[var(--text-muted)]">
                  <Globe className="h-3.5 w-3.5" /> Language
                </span>
                <select
                  value={lang}
                  onChange={(e) => {
                    onSelectLang(e.target.value as LanguageCode);
                    setMenuOpen(false);
                  }}
                  aria-label="Choose Language"
                  className="rounded-lg border border-[var(--clay-border)] bg-[#f5f7fb] dark:bg-[#121a28] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.label})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </nav>
        </>
      )}
    </header>
  );
}
