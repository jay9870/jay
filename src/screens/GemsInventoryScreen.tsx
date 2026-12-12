import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../data/i18n';
import { AppHeader } from '../components/AppHeader';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { HorizontalSlider } from '../components/HorizontalSlider';
import { filterGemstones } from '../utils/gemFilter';

export const GemsInventoryScreen: React.FC = () => {
  const {
    gemstones,
    gemCriteria,
    setGemCriteria,
    resetGemCriteria,
    navigateTo,
    setSelectedGemId,
    watchlistIds,
    toggleWatchlist,
    activeHolds,
    openHoldModal,
    memos,
    toggleMemoRequest,
    currency,
    t,
    userRole,
    applyBuyerPrice,
    activeBuyerFeedPermission,
    isItemAllowedForBuyer,
    removeStockItem,
  } = useApp();
  const isAdmin = userRole === 'admin';
  const isBuyer = userRole === 'buyer';
  const perm = activeBuyerFeedPermission;

  const [query, setQuery] = useState(gemCriteria.query || '');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'memo'>('all');
  const [sortMode, setSortMode] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');
  const [showAllIgnoreCriteria, setShowAllIgnoreCriteria] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  useEffect(() => {
    setQuery(gemCriteria.query || '');
  }, [gemCriteria.query]);

  const filtered = useMemo(() => {
    const base = showAllIgnoreCriteria
      ? gemstones.filter((g) => {
          const q = query.trim().toLowerCase();
          if (!q) return true;
          const hay = `${g.stockId} ${g.variety} ${g.colorTone} ${g.origin} ${g.treatment} ${g.cutShape} ${g.lab} ${g.certNumber} ${g.location} ${g.badgeTag || ''}`.toLowerCase();
          return hay.includes(q);
        })
      : filterGemstones(gemstones, gemCriteria, query);

    const list = base.filter((g) => {
      if (
        !isItemAllowedForBuyer({
          category: 'gem',
          stockId: g.stockId,
          location: g.location,
          badgeTag: g.badgeTag,
        })
      ) {
        return false;
      }
      if (statusFilter === 'available' && g.status !== 'Available') return false;
      if (statusFilter === 'memo' && g.status !== 'Memo') return false;
      return true;
    });
    if (sortMode === 'newest') return list;
    return [...list].sort((a, b) => {
      const aPpc = applyBuyerPrice(a.pricePerCarat, 'gem', a);
      const bPpc = applyBuyerPrice(b.pricePerCarat, 'gem', b);
      return sortMode === 'price-asc' ? aPpc - bPpc : bPpc - aPpc;
    });
  }, [gemstones, gemCriteria, query, statusFilter, sortMode, showAllIgnoreCriteria, applyBuyerPrice, isItemAllowedForBuyer]);

  const activeFilterChips = [
    gemCriteria.varieties.length > 0 ? gemCriteria.varieties.join('/') : null,
    gemCriteria.cuts.length > 0 ? gemCriteria.cuts.join('/') : null,
    gemCriteria.caratFrom || gemCriteria.caratTo
      ? `${gemCriteria.caratFrom || '0.50'}–${gemCriteria.caratTo || '15.00'} ct`
      : null,
    gemCriteria.origins.length > 0 ? gemCriteria.origins.slice(0, 2).join('/') : null,
    gemCriteria.labs.length > 0 ? gemCriteria.labs.join('/') : null,
  ].filter(Boolean) as string[];

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      <AppHeader />

      {/* Searchbar */}
      <div className="bg-light-surface border-b border-light-outline-variant px-page-margin pb-3 pt-2">
        <form
          onSubmit={(e) => e.preventDefault()}
          role="search"
          className="w-full flex items-center gap-gutter-sm px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low focus-within:border-light-primary focus-within:bg-light-surface"
        >
          <span className="material-symbols-outlined text-title-lg text-light-outline">search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setGemCriteria((p) => ({ ...p, query: e.target.value }));
            }}
            placeholder="Stock ID, SSEF/GIA #, Emerald, Unheated..."
            aria-label="Search gemstones"
            className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setGemCriteria((p) => ({ ...p, query: '' }));
              }}
              aria-label="Clear search"
              className="text-light-on-surface-variant hover:text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md">close</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setQuery('SSEF')}
            aria-label="Search SSEF reports"
            className="inline-flex items-center justify-center text-light-primary hover:text-light-primary-container"
          >
            <span className="material-symbols-outlined text-title-lg">qr_code_scanner</span>
          </button>
        </form>
      </div>

      <main className="flex-1 flex flex-col gap-gutter-md pt-3">
        {/* Results & Sort */}
        <section className="px-page-margin flex items-center justify-between gap-gutter-sm border-b border-light-surface-container pb-2">
          <p className="font-label text-label-md text-light-on-surface-variant tabular-nums">
            Showing {filtered.length} certified gemstone{filtered.length === 1 ? '' : 's'}
          </p>
          <button
            type="button"
            onClick={() =>
              setSortMode((m) =>
                m === 'newest' ? 'price-asc' : m === 'price-asc' ? 'price-desc' : 'newest'
              )
            }
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-title-md">swap_vert</span>
            <span>
              {sortMode === 'newest'
                ? 'Newest'
                : sortMode === 'price-asc'
                  ? '$/ct Low'
                  : '$/ct High'}
            </span>
          </button>
        </section>

        {/* Active Criteria Bar */}
        <section className="px-page-margin">
          <HorizontalSlider ariaLabel="Active gemstone search filters">
            <button
              type="button"
              onClick={() => setShowAllIgnoreCriteria((v) => !v)}
              className={`shrink-0 px-2.5 py-1 rounded border font-label text-label-sm ${
                showAllIgnoreCriteria
                  ? 'border-light-primary bg-light-primary text-light-on-primary'
                  : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface'
              }`}
            >
              Show All
            </button>
            {activeFilterChips.map((chip) => (
              <span
                key={chip}
                className="shrink-0 px-2.5 py-1 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
              >
                {chip}
              </span>
            ))}
            <button
              type="button"
              onClick={() => navigateTo('gems-search-criteria')}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-label-lg">tune</span>
              <span>Edit Filters</span>
            </button>
          </HorizontalSlider>
        </section>

        {/* Status Filter Bar */}
        <section className="px-page-margin flex items-center gap-gutter-xs">
          <span className="font-label text-label-sm text-light-on-surface-variant mr-1">
            Status:
          </span>
          {(['all', 'available', 'memo'] as const).map((status) => {
            const active = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 rounded-full border font-label text-label-sm capitalize ${
                  active
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                }`}
              >
                {status}
              </button>
            );
          })}
        </section>

        {/* Gemstone Feed */}
        <section className="px-page-margin flex flex-col gap-gutter-md">
          {filtered.length === 0 ? (
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-display-lg-mobile text-light-outline">
                hexagon
              </span>
              <p className="font-title text-title-md text-light-on-surface">
                No gemstones match your criteria
              </p>
              <button
                type="button"
                onClick={() => {
                  resetGemCriteria();
                  setQuery('');
                  setStatusFilter('all');
                  setShowAllIgnoreCriteria(true);
                }}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Show All Inventory
              </button>
            </div>
          ) : (
            filtered.map((gem) => {
            const isSaved = watchlistIds.includes(gem.id);
            const hold = activeHolds.find((h) => h.itemId === gem.id);
            const memo = memos.find((m) => m.itemId === gem.id);
            const title = `${gem.carat.toFixed(2)} ct ${gem.variety} · ${gem.colorTone}`;
            const gemTotalPrice = applyBuyerPrice(gem.totalPrice, 'gem', gem);
            const gemPricePerCarat = applyBuyerPrice(gem.pricePerCarat, 'gem', gem);

            return (
              <article
                key={gem.id}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-md"
              >
                <div
                  onClick={() => {
                    setSelectedGemId(gem.id);
                    navigateTo('gemstone-detail');
                  }}
                  className="flex items-start gap-gutter-md cursor-pointer"
                >
                  <div className="w-20 h-20 shrink-0 rounded bg-light-surface-container-low border border-light-surface-container overflow-hidden flex items-center justify-center">
                    {!isBuyer || perm.showMedia ? (
                      <AssetImage
                        src={gem.image}
                        alt={title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-title-lg text-light-outline" aria-hidden="true">
                        hexagon
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {gem.stockId}
                        </span>
                        {(!isBuyer || perm.showCertificates) && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                            {gem.lab}
                          </span>
                        )}
                        <span
                          className={`px-1.5 py-0.5 rounded-sm border font-label text-label-sm ${
                            gem.status === 'Available'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {gem.status}
                        </span>
                        {gem.badgeTag && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                            {gem.badgeTag}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatchlist(gem.id);
                        }}
                        aria-label={`Save ${gem.stockId} to watchlist`}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full ${
                          isSaved
                            ? 'text-light-tertiary'
                            : 'text-light-outline hover:text-light-tertiary'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-title-lg"
                          style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                    <h2 className="font-title text-title-md text-light-on-surface truncate">
                      {title}
                    </h2>
                    {!isBuyer || perm.showSpecs ? (
                      <>
                        <p className="font-label text-label-md text-light-on-surface-variant">
                          {gem.origin} · {gem.treatment} · {gem.cutShape}
                        </p>
                        <p className="font-mono text-mono-sm text-light-outline tabular-nums">
                          {gem.measurements}
                        </p>
                      </>
                    ) : (
                      <p className="font-body text-[11px] text-light-outline">
                        Detailed specifications restricted by Admin
                      </p>
                    )}
                  </div>
                </div>

                <footer className="pt-2.5 border-t border-light-surface-container flex flex-col gap-gutter-sm">
                  <div className="flex items-baseline justify-between gap-gutter-sm">
                    {!isBuyer || perm.showPrice ? (
                      <>
                        <span className="font-mono text-display-lg-mobile text-light-on-surface tabular-nums">
                          {formatMoney(gemTotalPrice, currency)}
                        </span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {formatMoney(gemPricePerCarat, currency)}/ct
                          </span>
                          <span className="font-label text-label-sm text-light-primary">
                            {!isBuyer || perm.showLocation ? gem.location : 'Trade Vault'}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <span className="font-label text-label-md text-light-primary">
                          Price on Request
                        </span>
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          {!isBuyer || perm.showLocation ? gem.location : 'Trade Vault'}
                        </span>
                      </>
                    )}
                  </div>
                  {isAdmin ? (
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedGemId(gem.id);
                          navigateTo('gemstone-detail');
                        }}
                        className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:border-light-primary"
                      >
                        View Stock Details
                      </button>
                      {confirmRemoveId === gem.id ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              removeStockItem({
                                category: 'gems',
                                id: gem.id,
                                stockId: gem.stockId,
                              });
                              setConfirmRemoveId(null);
                            }}
                            className="px-2.5 py-2 rounded bg-light-error text-white font-label text-label-sm"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(null)}
                            className="px-2.5 py-2 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Remove ${gem.stockId}`}
                          onClick={() => setConfirmRemoveId(gem.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded border border-light-error/40 bg-light-surface text-light-error font-label text-label-md hover:bg-light-error-container/20 shrink-0"
                        >
                          <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                            delete_outline
                          </span>
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  ) : isBuyer && !perm.allowTradeActions ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedGemId(gem.id);
                        navigateTo('gemstone-detail');
                      }}
                      className="w-full inline-flex items-center justify-center px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:border-light-primary"
                    >
                      View Stock Details
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() =>
                          openHoldModal({
                            itemId: gem.id,
                            category: 'gem',
                            stockId: gem.stockId,
                            title,
                            subtitle: `${gem.lab} #${gem.certNumber} · ${
                              !isBuyer || perm.showLocation ? gem.location : 'Trade Vault'
                            }`,
                            location: !isBuyer || perm.showLocation ? gem.location : 'Trade Vault',
                            totalPrice: gemTotalPrice,
                          })
                        }
                        className={`inline-flex items-center justify-center px-3 py-2 rounded border font-label text-label-md ${
                          hold
                            ? 'border-light-primary text-light-primary bg-light-secondary-container/40'
                            : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
                        }`}
                      >
                        {hold ? `On Hold (${hold.duration})` : t('Hold')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          toggleMemoRequest({
                            itemId: gem.id,
                            category: 'gem',
                            stockId: gem.stockId,
                            title,
                            subtitle: `${gem.lab} #${gem.certNumber} · ${gem.origin} · ${gem.treatment}`,
                            location: !isBuyer || perm.showLocation ? gem.location : 'Trade Vault',
                            totalPrice: gemTotalPrice,
                            image: gem.image,
                          })
                        }
                        className={`inline-flex items-center justify-center px-3 py-2 rounded font-label text-label-md ${
                          memo
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                        }`}
                      >
                        {memo ? t('Memo Requested') : t('Request Memo')}
                      </button>
                    </div>
                  )}
                </footer>
              </article>
            );
          })
          )}
        </section>
      </main>

      <BottomNav variant="4-tab-inventory" searchTarget="gems-search-criteria" />
    </div>
  );
};
