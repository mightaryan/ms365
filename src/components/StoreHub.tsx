import { useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  PackageCheck,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import { LICENSE_MATRIX } from '../data/msArsenal';
import { STORE_CATALOG } from '../data/storeCatalog';
import type { UIStrings } from '../i18n/translations';
import type { StoreItem } from '../types';
import { MsProductLogo } from './MicrosoftLogos';

interface StoreHubProps {
  strings: UIStrings;
  cart: { item: StoreItem; qty: number }[];
  onAddToCart: (item: StoreItem) => void;
  onOpenCart: () => void;
}

export function StoreHub({ strings, cart, onAddToCart, onOpenCart }: StoreHubProps) {
  const [tab, setTab] = useState<'all' | 'suite' | 'security' | 'addon'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [seatCount, setSeatCount] = useState<number>(50);
  const [planTier, setPlanTier] = useState<'bp' | 'e3' | 'e5'>('bp');
  const [includeCopilot, setIncludeCopilot] = useState<boolean>(true);
  const [addedId, setAddedId] = useState<string | null>(null);

  const countSuite = STORE_CATALOG.filter((i) => i.categoryGroup === 'suite').length;
  const countSec = STORE_CATALOG.filter((i) => i.categoryGroup === 'security').length;
  const countAddon = STORE_CATALOG.filter((i) => i.categoryGroup === 'addon').length;

  const ql = searchQuery.trim().toLowerCase();
  const filtered = STORE_CATALOG.filter((item) => {
    if (tab !== 'all' && item.categoryGroup !== tab) return false;
    if (!ql) return true;
    return `${item.name} ${item.tagline} ${item.badge} ${item.bestFor || ''} ${item.specs.join(' ')} ${(item.complianceHighlights || []).join(' ')}`
      .toLowerCase()
      .includes(ql);
  });

  const perUserBase = planTier === 'bp' ? 22 : planTier === 'e3' ? 36 : 57;
  const perUserTotal = perUserBase + (includeCopilot ? 30 : 0);
  const monthlyEstimate = seatCount * perUserTotal;
  const annualEstimate = monthlyEstimate * 12;

  const totalQuoteItems = cart.reduce((acc, c) => acc + c.qty, 0);
  const oneTimeTotal = cart.reduce((acc, c) => acc + (c.item.priceOneTime || 0) * c.qty, 0);
  const monthlyCartTotal = cart.reduce((acc, c) => acc + (c.item.priceMonthly || 0) * c.qty, 0);

  function handleAdd(item: StoreItem) {
    onAddToCart(item);
    setAddedId(item.id);
    setTimeout(() => setAddedId(null), 1600);
  }

  return (
    <div className="space-y-4 sm:space-y-5 animate-panel-reveal">
      {/* Header & Tabs */}
      <div className="glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
          <div>
            <h1 className="font-display text-xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
              {strings.storeTitle}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] max-w-3xl">
              Compare {STORE_CATALOG.length} Microsoft 365, Security, Frontline, Voice, BI &amp; Azure licenses with eligibility, seat limits, compliance notes, and budget calculator.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="gold-pill-btn shrink-0 self-start xl:self-auto whitespace-nowrap flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>
              {strings.quoteCart} ({totalQuoteItems})
            </span>
          </button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="skeuo-well clay-rail rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto">
            <button
              type="button"
              onClick={() => setTab('all')}
              className={`shrink-0 whitespace-nowrap rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition ${
                tab === 'all' ? 'mint-pill-btn' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              All Licenses ({STORE_CATALOG.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('suite')}
              className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition ${
                tab === 'suite' ? 'mint-pill-btn' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <PackageCheck className="h-3.5 w-3.5" />
              Suites ({countSuite})
            </button>
            <button
              type="button"
              onClick={() => setTab('security')}
              className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition ${
                tab === 'security' ? 'sky-pill-btn' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Security &amp; ID ({countSec})
            </button>
            <button
              type="button"
              onClick={() => setTab('addon')}
              className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer transition ${
                tab === 'addon' ? 'gold-pill-btn' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Add-Ons, Voice &amp; BI ({countAddon})
            </button>
          </div>

          <div className="relative w-full md:w-72 shrink-0">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search F3, E5, Entra P2, Power BI..."
              className="skeuo-well w-full rounded-xl pl-9 pr-3 py-2 text-xs text-[var(--text-primary)] focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>
      </div>

      {/* Live Quote Banner */}
      {totalQuoteItems > 0 && (
        <div className="glass-card-strong rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-emerald-500/35">
          <div className="flex items-center gap-2 text-xs font-bold text-[var(--text-primary)]">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>
              {strings.quoteCart}: {totalQuoteItems} license{totalQuoteItems > 1 ? 's' : ''}
              {oneTimeTotal > 0 ? ` • $${oneTimeTotal.toLocaleString()} perpetual` : ''}
              {monthlyCartTotal > 0 ? ` • $${monthlyCartTotal.toLocaleString()}/mo` : ''}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenCart}
            className="mint-pill-btn rounded-xl px-4 py-1.5 text-xs font-bold cursor-pointer"
          >
            Review {strings.quoteCart}
          </button>
        </div>
      )}

      {/* Interactive Tenant Seat & Copilot Budget Calculator */}
      <section className="glass-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
        <div className="lg:col-span-7 space-y-3.5">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <Calculator className="h-4 w-4" /> {strings.seatCalculator}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-primary)] mb-1.5">
              <span>Tenant User Seats</span>
              <span className="font-mono text-sm sm:text-base text-emerald-600 dark:text-emerald-400">
                {seatCount} users
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={1000}
              step={5}
              value={seatCount}
              onChange={(e) => setSeatCount(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                ['bp', 'Bus. Premium ($22)'],
                ['e3', 'M365 E3 ($36)'],
                ['e5', 'M365 E5 ($57)'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setPlanTier(k)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold border cursor-pointer transition ${
                  planTier === k
                    ? 'mint-pill-btn'
                    : 'skeuo-well text-[var(--text-secondary)]'
                }`}
              >
                {lbl}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setIncludeCopilot((v) => !v)}
              className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold border cursor-pointer transition ${
                includeCopilot
                  ? 'sky-pill-btn'
                  : 'skeuo-well text-[var(--text-secondary)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              + Copilot ($30)
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 skeuo-well rounded-2xl p-4 sm:p-5 space-y-1.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Estimated Tenant Investment
          </div>
          <div className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            ${monthlyEstimate.toLocaleString()}
            <span className="text-xs sm:text-sm font-semibold text-[var(--text-muted)]"> / month</span>
          </div>
          <div className="text-xs font-semibold text-[var(--text-secondary)]">
            Annual: ${annualEstimate.toLocaleString()}/yr (${perUserTotal}/user/mo)
          </div>
          {seatCount > 300 && planTier === 'bp' && (
            <p className="rounded-xl bg-amber-500/15 px-3 py-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
              Business Premium caps at 300 seats; switch to E3 or E5 above 300 users.
            </p>
          )}
        </div>
      </section>

      {/* Catalog Grid (18 Rich Detailed Microsoft Licenses) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
        {filtered.map((item) => {
          const inCartQty = cart.find((c) => c.item.id === item.id)?.qty || 0;
          const isOpen = expandedId === item.id;
          return (
            <article key={item.id} className="glass-card glass-3d-hover rounded-2xl sm:rounded-3xl p-4 sm:p-5 flex flex-col justify-between gap-3.5">
              <div className="space-y-3">
                {item.previewImage && (
                  <div className="relative h-28 sm:h-32 w-full rounded-2xl overflow-hidden border border-[var(--clay-border)] bg-emerald-50 dark:bg-emerald-950/60">
                    <img
                      src={item.previewImage}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-2 left-2 flex h-7 w-7 items-center justify-center rounded-lg bg-white/95 dark:bg-emerald-950/90 border border-[var(--clay-border)] shadow-sm">
                      <MsProductLogo product={item.productKey || 'm365'} size={17} />
                    </span>
                    <span className="absolute top-2 right-2 rounded-full bg-white/95 dark:bg-emerald-950/90 px-2 py-0.5 text-[10px] font-bold text-[var(--text-primary)] border border-[var(--clay-border)]">
                      {item.badge}
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h2 className="font-display text-base font-extrabold text-[var(--text-primary)] leading-snug">
                      {item.name}
                    </h2>
                    <p className="mt-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      {item.tagline}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display text-lg font-extrabold text-[var(--text-primary)]">
                      ${item.priceOneTime ?? item.priceMonthly}
                    </div>
                    <div className="text-[10px] text-[var(--text-muted)] max-w-[90px] leading-tight">
                      {item.priceUnit}
                    </div>
                  </div>
                </div>

                {/* Key Admin Eligibility Pills */}
                <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                  {item.seatLimit && (
                    <span className="inline-flex items-center gap-1 rounded-full skeuo-well px-2.5 py-0.5 text-[var(--text-secondary)]">
                      <Users className="h-3 w-3" /> {item.seatLimit}
                    </span>
                  )}
                  {item.copilotEligible && (
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 border ${
                        item.copilotEligible === 'Eligible'
                          ? 'sky-accent-badge'
                          : item.copilotEligible === 'Not Eligible'
                          ? 'bg-rose-500/10 border-rose-500/25 text-rose-700 dark:text-rose-300'
                          : 'violet-accent-badge'
                      }`}
                    >
                      <Sparkles className="h-2.5 w-2.5" /> Copilot: {item.copilotEligible}
                    </span>
                  )}
                </div>

                <ul className="space-y-1.5">
                  {item.specs.map((sp) => (
                    <li key={sp} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{sp}</span>
                    </li>
                  ))}
                </ul>

                {/* Expandable Deep SKU Details */}
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : item.id)}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
                >
                  {isOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                  <span>{isOpen ? 'Hide Admin & Billing Details' : 'Full SKU Details, Billing & Compliance'}</span>
                </button>

                {isOpen && (
                  <div className="skeuo-well rounded-2xl p-3 space-y-2 text-[11px]">
                    {item.bestFor && (
                      <div>
                        <strong className="text-[var(--text-primary)]">Best For: </strong>
                        <span className="text-[var(--text-secondary)]">{item.bestFor}</span>
                      </div>
                    )}
                    {item.billingNote && (
                      <div>
                        <strong className="text-[var(--text-primary)]">Billing: </strong>
                        <span className="text-[var(--text-secondary)]">{item.billingNote}</span>
                      </div>
                    )}
                    {item.complianceHighlights && (
                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {item.complianceHighlights.map((c) => (
                          <span key={c} className="mint-accent-badge rounded-full px-2 py-0.5 text-[10px] font-bold">
                            {c}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="pt-1 border-t border-[var(--clay-border)] text-[var(--text-secondary)]">
                      <strong className="text-[var(--text-primary)]">IT Admin Note: </strong>
                      {item.itAdminNote}
                    </div>
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleAdd(item)}
                  className="mint-pill-btn flex-1 flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold cursor-pointer"
                >
                  {addedId === item.id ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Added ({inCartQty})
                    </>
                  ) : inCartQty > 0 ? (
                    <>
                      <Plus className="h-3.5 w-3.5" /> {strings.addToQuote} ({inCartQty})
                    </>
                  ) : (
                    <>
                      <Plus className="h-3.5 w-3.5" /> {strings.addToQuote}
                    </>
                  )}
                </button>

                <a
                  href={item.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="gold-pill-btn flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold"
                  title="Official Microsoft Page"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Expanded 21-Row Microsoft 365 Licensing Matrix Comparator */}
      <section className="glass-card rounded-2xl sm:rounded-[2rem] p-4 sm:p-7 space-y-4">
        <div>
          <span className="gold-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
            SKU Decision Matrix ({LICENSE_MATRIX.length} Capabilities)
          </span>
          <h2 className="mt-1 font-display text-lg sm:text-xl font-extrabold text-[var(--text-primary)]">
            Microsoft 365 Business vs Enterprise License Feature Matrix
          </h2>
          <p className="text-xs text-[var(--text-secondary)]">
            Side-by-side comparison across Business Basic, Standard, Business Premium, E3, and E5.
          </p>
        </div>

        <div className="overflow-x-auto skeuo-well rounded-2xl p-2">
          <table className="w-full text-left text-xs border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-[var(--clay-border)] text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                <th className="py-2.5 px-3">Capability</th>
                <th className="py-2.5 px-3">Bus. Basic</th>
                <th className="py-2.5 px-3">Bus. Standard</th>
                <th className="py-2.5 px-3 text-emerald-700 dark:text-emerald-300">Bus. Premium</th>
                <th className="py-2.5 px-3">M365 E3</th>
                <th className="py-2.5 px-3 text-amber-700 dark:text-amber-300">M365 E5</th>
              </tr>
            </thead>
            <tbody>
              {LICENSE_MATRIX.map((row) => (
                <tr key={row.feature} className="border-b border-[var(--clay-border)] hover:bg-emerald-500/6">
                  <td className="py-2 px-3 font-bold text-[var(--text-primary)]">{row.feature}</td>
                  <td className="py-2 px-3 text-[var(--text-secondary)]">{row.basic}</td>
                  <td className="py-2 px-3 text-[var(--text-secondary)]">{row.standard}</td>
                  <td className="py-2 px-3 font-semibold text-emerald-700 dark:text-emerald-300">{row.premium}</td>
                  <td className="py-2 px-3 text-[var(--text-secondary)]">{row.e3}</td>
                  <td className="py-2 px-3 font-bold text-amber-700 dark:text-amber-300">{row.e5}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
