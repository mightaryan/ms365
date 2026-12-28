import { useState } from 'react';
import {
  Calculator,
  CheckCircle2,
  ExternalLink,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { STORE_CATALOG } from '../data/storeCatalog';
import { LICENSE_MATRIX } from '../data/msArsenal';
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
  const [tab, setTab] = useState<'all' | 'm365' | 'security'>('all');
  const [seatCount, setSeatCount] = useState<number>(50);
  const [planTier, setPlanTier] = useState<'bp' | 'e5'>('bp');
  const [includeCopilot, setIncludeCopilot] = useState<boolean>(true);
  const [addedId, setAddedId] = useState<string | null>(null);

  const filtered = STORE_CATALOG.filter((item) => {
    if (tab === 'all') return true;
    const isSecurityOrInfra = ['defender', 'intune', 'windows', 'azure'].includes(item.productKey || '');
    return tab === 'security' ? isSecurityOrInfra : !isSecurityOrInfra;
  });

  const perUserBase = planTier === 'bp' ? 22 : 57;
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
    <div className="space-y-5 animate-panel-reveal">
      {/* Header & Tabs */}
      <div className="glass-card rounded-3xl p-5 sm:p-7 flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--text-primary)]">
            {strings.storeTitle}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[var(--text-secondary)] max-w-3xl">
            {strings.storeSubtitle}
          </p>
        </div>

        <div className="skeuo-well clay-rail rounded-2xl p-1.5 flex items-center gap-1.5 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer transition ${
              tab === 'all'
                ? 'mint-pill-btn'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/60 dark:hover:bg-emerald-950/50'
            }`}
          >
            All Licenses ({STORE_CATALOG.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('m365')}
            className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer transition ${
              tab === 'm365'
                ? 'violet-pill-btn'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/60 dark:hover:bg-emerald-950/50'
            }`}
          >
            <PackageCheck className="h-3.5 w-3.5" />
            M365, Teams &amp; Copilot
          </button>
          <button
            type="button"
            onClick={() => setTab('security')}
            className={`shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer transition ${
              tab === 'security'
                ? 'sky-pill-btn'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-white/60 dark:hover:bg-emerald-950/50'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Intune, Security &amp; Azure
          </button>
          <button
            type="button"
            onClick={onOpenCart}
            className="gold-pill-btn shrink-0 whitespace-nowrap flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>
              {strings.quoteCart} ({totalQuoteItems})
            </span>
          </button>
        </div>
      </div>

      {/* Live Quote Banner when items are added */}
      {totalQuoteItems > 0 && (
        <div className="glass-card-strong rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-emerald-500/40">
          <div className="flex items-center gap-2.5 text-xs font-bold text-[var(--text-primary)]">
            <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
            <span>
              {strings.quoteCart}: {totalQuoteItems} license{totalQuoteItems > 1 ? 's' : ''} selected
              {oneTimeTotal > 0 ? ` • $${oneTimeTotal.toLocaleString()} perpetual` : ''}
              {monthlyCartTotal > 0 ? ` • $${monthlyCartTotal.toLocaleString()}/mo subscription` : ''}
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
      <section className="glass-card rounded-3xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            <Calculator className="h-4 w-4" /> {strings.seatCalculator}
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-bold text-[var(--text-primary)] mb-2">
              <span>Tenant User Seats</span>
              <span className="font-mono text-base text-emerald-600 dark:text-emerald-400">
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

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setPlanTier('bp')}
              className={`rounded-2xl px-4 py-2 text-xs font-bold border cursor-pointer ${
                planTier === 'bp'
                  ? 'border-emerald-500 bg-emerald-500/18 text-[var(--text-primary)]'
                  : 'border-emerald-500/20 text-[var(--text-secondary)]'
              }`}
            >
              M365 Business Premium ($22/user)
            </button>
            <button
              type="button"
              onClick={() => setPlanTier('e5')}
              className={`rounded-2xl px-4 py-2 text-xs font-bold border cursor-pointer ${
                planTier === 'e5'
                  ? 'border-emerald-500 bg-emerald-500/18 text-[var(--text-primary)]'
                  : 'border-emerald-500/20 text-[var(--text-secondary)]'
              }`}
            >
              M365 E5 Enterprise ($57/user)
            </button>
            <button
              type="button"
              onClick={() => setIncludeCopilot((v) => !v)}
              className={`flex items-center gap-1.5 rounded-2xl px-4 py-2 text-xs font-bold border cursor-pointer ${
                includeCopilot
                  ? 'border-sky-500 bg-sky-500/15 text-[var(--text-primary)]'
                  : 'border-emerald-500/20 text-[var(--text-secondary)]'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-500" />
              + M365 Copilot ($30/user)
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-sky-500/12 border border-emerald-500/25 p-5 space-y-2">
          <div className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Estimated Tenant Investment
          </div>
          <div className="font-display text-3xl font-extrabold text-[var(--text-primary)]">
            ${monthlyEstimate.toLocaleString()}
            <span className="text-sm font-semibold text-[var(--text-muted)]"> / month</span>
          </div>
          <div className="text-xs font-semibold text-[var(--text-secondary)]">
            Annualized: ${annualEstimate.toLocaleString()} / yr (${perUserTotal}/user/mo)
          </div>
          {seatCount > 300 && planTier === 'bp' && (
            <p className="rounded-xl bg-amber-500/15 px-3 py-1.5 text-[11px] font-semibold text-amber-800 dark:text-amber-200">
              Note: Business Premium caps at 300 seats; switch to E3/E5 above 300 users.
            </p>
          )}
        </div>
      </section>

      {/* Catalog Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-5">
        {filtered.map((item) => {
          const inCartQty = cart.find((c) => c.item.id === item.id)?.qty || 0;
          return (
            <article key={item.id} className="glass-card glass-3d-hover rounded-3xl p-6 flex flex-col justify-between gap-4">
              <div className="space-y-3">
                {item.previewImage && (
                  <div className="relative h-36 w-full rounded-2xl overflow-hidden border border-emerald-500/20 bg-emerald-50 dark:bg-emerald-950/60">
                    <img
                      src={item.previewImage}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 dark:bg-emerald-950/90 border border-emerald-500/25 shadow-sm">
                      <MsProductLogo product={item.productKey || 'm365'} size={20} />
                    </span>
                    <span className="absolute top-2.5 right-2.5 rounded-full bg-white/90 dark:bg-emerald-950/90 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                      {item.badge}
                    </span>
                  </div>
                )}

                {/* Visual 3D Gradient Header Tile */}
                <div className="rounded-2xl bg-gradient-to-br from-emerald-400/18 via-white/75 to-sky-400/18 dark:from-emerald-900/45 dark:via-emerald-950/60 dark:to-sky-900/35 border border-emerald-500/20 p-3.5 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/85 dark:bg-emerald-950/80 border border-emerald-500/20">
                      <MsProductLogo product={item.productKey || 'm365'} size={22} />
                    </div>
                    <span className="text-xs font-bold text-[var(--text-primary)]">
                      Cloud &amp; OS License
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-display text-xl font-extrabold text-[var(--text-primary)]">
                      ${item.priceOneTime ?? item.priceMonthly}
                    </div>
                    <div className="text-[10px] font-medium text-[var(--text-secondary)]">{item.priceUnit}</div>
                  </div>
                </div>

                <div>
                  <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                    {item.name}
                  </h2>
                  <p className="mt-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    {item.tagline}
                  </p>
                </div>

                <ul className="space-y-1.5">
                  {item.specs.map((sp) => (
                    <li key={sp} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{sp}</span>
                    </li>
                  ))}
                </ul>

                <div className="rounded-xl bg-emerald-500/8 border border-emerald-500/15 p-3 text-[11px] text-[var(--text-secondary)]">
                  <strong className="text-emerald-700 dark:text-emerald-300">IT Admin Note: </strong>
                  {item.itAdminNote}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => handleAdd(item)}
                  className="mint-pill-btn flex-1 flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold cursor-pointer"
                >
                  {addedId === item.id ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Added to Quote ({inCartQty})
                    </>
                  ) : inCartQty > 0 ? (
                    <>
                      <Plus className="h-3.5 w-3.5" /> {strings.addToQuote} ({inCartQty} in quote)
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
                  className="glass-card flex items-center gap-1 rounded-xl px-3.5 py-2.5 text-xs font-bold text-[var(--text-primary)] hover:border-emerald-500/50"
                  title="Buy Official"
                >
                  <ShoppingBag className="h-3.5 w-3.5 text-emerald-500" />
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Microsoft 365 Licensing Matrix Comparator */}
      <section className="glass-card rounded-[2rem] p-6 sm:p-8 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="gold-accent-badge inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
              SKU Decision Matrix
            </span>
            <h2 className="mt-1 font-display text-xl font-extrabold text-[var(--text-primary)]">
              Microsoft 365 Business vs Enterprise License Feature Matrix
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Compare capabilities across Business Basic, Standard, Business Premium, E3, and E5 before purchasing seats.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto skeuo-well rounded-2xl p-2">
          <table className="w-full text-left text-xs border-collapse min-w-[720px]">
            <thead>
              <tr className="border-b border-emerald-500/20 text-[11px] font-extrabold uppercase text-[var(--text-muted)]">
                <th className="py-3 px-3">Capability</th>
                <th className="py-3 px-3">Bus. Basic</th>
                <th className="py-3 px-3">Bus. Standard</th>
                <th className="py-3 px-3 text-emerald-700 dark:text-emerald-300">Bus. Premium</th>
                <th className="py-3 px-3">M365 E3</th>
                <th className="py-3 px-3 text-amber-600 dark:text-amber-300">M365 E5 (Gold)</th>
              </tr>
            </thead>
            <tbody>
              {LICENSE_MATRIX.map((row) => (
                <tr key={row.feature} className="border-b border-emerald-500/10 hover:bg-emerald-500/6">
                  <td className="py-2.5 px-3 font-bold text-[var(--text-primary)]">{row.feature}</td>
                  <td className="py-2.5 px-3 text-[var(--text-secondary)]">{row.basic}</td>
                  <td className="py-2.5 px-3 text-[var(--text-secondary)]">{row.standard}</td>
                  <td className="py-2.5 px-3 font-semibold text-emerald-700 dark:text-emerald-300">{row.premium}</td>
                  <td className="py-2.5 px-3 text-[var(--text-secondary)]">{row.e3}</td>
                  <td className="py-2.5 px-3 font-bold text-amber-700 dark:text-amber-300">{row.e5}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
