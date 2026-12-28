import { useState } from 'react';
import { ExternalLink, Newspaper, Search, Sparkles } from 'lucide-react';
import type { UIStrings } from '../i18n/translations';
import type { NewsItem } from '../types';
import { MsProductLogo, inferProductLogo } from './MicrosoftLogos';

interface NewsAndAIHubProps {
  news: NewsItem[];
  strings: UIStrings;
}

export function NewsAndAIHub({ news, strings }: NewsAndAIHubProps) {
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [query, setQuery] = useState<string>('');

  const categories = ['All', ...Array.from(new Set(news.map((n) => n.category)))];
  const q = query.trim().toLowerCase();

  const seenNews = new Set<string>();
  const filtered = news.filter((item) => {
    if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
    if (q && !`${item.title} ${item.summary} ${item.source} ${item.category}`.toLowerCase().includes(q)) return false;
    const slug = item.title
      .replace(/\s*[-–|]\s*(LinkedIn|Microsoft.*)$/i, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '')
      .slice(0, 52);
    const urlKey = item.url.split('?')[0].toLowerCase();
    if (seenNews.has(slug) || seenNews.has(urlKey)) return false;
    seenNews.add(slug);
    seenNews.add(urlKey);
    return true;
  });

  return (
    <div className="space-y-5 animate-panel-reveal">
      {/* Cute 3D Product & AI Showcase Banner */}
      <section className="glass-card rounded-[2rem] p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 space-y-3">
          <div className="violet-accent-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-[11px] font-extrabold">
            <Sparkles className="h-3.5 w-3.5" /> {news.length} Live Microsoft, Copilot AI &amp; Product Stories Synced
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {strings.newsTitle}
          </h1>
          <p className="text-sm text-[var(--text-secondary)] max-w-3xl">
            {strings.newsSubtitle}
          </p>

          <div className="relative max-w-md pt-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-emerald-500 mt-0.5" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Copilot, Windows 11, Surface, Defender, PowerShell..."
              className="w-full rounded-2xl border border-emerald-500/20 bg-white/70 dark:bg-emerald-950/45 pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        {/* Cute 3D Microsoft Product Gallery Strip */}
        <div className="lg:col-span-5 grid grid-cols-2 gap-3">
          <div className="rounded-3xl overflow-hidden border border-emerald-500/25 bg-white/75 dark:bg-emerald-950/45 shadow-lg">
            <img
              src="/images/copilot-ai.jpg"
              alt="Microsoft Copilot AI 3D Assistant Mascot"
              className="h-32 w-full object-cover"
            />
            <div className="px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-[var(--text-primary)]">
              <MsProductLogo product="copilot" size={18} />
              <span className="truncate">Copilot &amp; AI</span>
            </div>
          </div>
          <div className="rounded-3xl overflow-hidden border border-emerald-500/25 bg-white/75 dark:bg-emerald-950/45 shadow-lg">
            <img
              src="/images/surface-laptop.jpg"
              alt="Surface Copilot+ PC 3D Showcase"
              className="h-32 w-full object-cover"
            />
            <div className="px-3 py-2 flex items-center gap-2 text-[11px] font-bold text-[var(--text-primary)]">
              <MsProductLogo product="windows" size={18} />
              <span className="truncate">Windows &amp; Surface</span>
            </div>
          </div>
        </div>
      </section>

      {/* Reflexive Single-Row Scrollable Clay Category Rail */}
      <div className="skeuo-well clay-rail rounded-2xl p-2 flex items-center gap-1.5 overflow-x-auto">
        {categories.map((cat) => {
          const isActive = categoryFilter === cat;
          const activeClass = /ai|copilot/i.test(cat)
            ? 'violet-pill-btn'
            : /windows|azure|graph/i.test(cat)
            ? 'sky-pill-btn'
            : /security|defender/i.test(cat)
            ? 'gold-pill-btn'
            : 'mint-pill-btn';
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                isActive
                  ? activeClass
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/60 dark:hover:bg-emerald-950/50'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* News Cards Grid */}
      <div key={categoryFilter} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
        {filtered.map((item) => {
          const logoKey = item.productKey || inferProductLogo(`${item.title} ${item.category}`);
          const badgeTone = /ai|copilot/i.test(item.category)
            ? 'violet-accent-badge'
            : /windows|azure|graph/i.test(item.category)
            ? 'sky-accent-badge'
            : /security|defender/i.test(item.category)
            ? 'gold-accent-badge'
            : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20';
          return (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="glass-card glass-3d-hover rounded-3xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="skeuo-well flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
                      <MsProductLogo product={logoKey} size={22} />
                    </div>
                    <span className={`truncate rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badgeTone}`}>
                      {item.category}
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)]">
                    {new Date(item.publishedAt).toLocaleDateString()}
                  </span>
                </div>

                <h2 className="font-display text-base font-bold text-[var(--text-primary)] line-clamp-2">
                  {item.title}
                </h2>
                <p className="text-xs text-[var(--text-secondary)] line-clamp-3 leading-relaxed">
                  {item.summary}
                </p>
              </div>

              <div className="pt-3 border-t border-emerald-500/12 flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 text-[var(--text-muted)] truncate">
                  <Newspaper className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                  {item.source}
                </span>
                <span className="inline-flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                  Read Dispatch <ExternalLink className="h-3 w-3" />
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}
