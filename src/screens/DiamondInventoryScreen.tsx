import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../data/i18n';
import { AppHeader } from '../components/AppHeader';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { HorizontalSlider } from '../components/HorizontalSlider';
import { filterDiamonds } from '../utils/diamondFilter';
import { extractFancyParts } from '../utils/fancyColor';

export const DiamondInventoryScreen: React.FC = () => {
  const {
    diamonds,
    diamondCriteria,
    setDiamondCriteria,
    resetDiamondCriteria,
    navigateTo,
    setSelectedDiamondId,
    watchlistIds,
    toggleWatchlist,
    activeHolds,
    openHoldModal,
    memos,
    toggleMemoRequest,
    currency,
    t,
    userRole,
    getBuyerDiamondPricing,
    activeBuyerFeedPermission,
    isItemAllowedForBuyer,
    removeStockItem,
  } = useApp();
  const isAdmin = userRole === 'admin';
  const isBuyer = userRole === 'buyer';
  const perm = activeBuyerFeedPermission;

  const [searchQuery, setSearchQuery] = useState(diamondCriteria.query || '');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'memo'>('all');
  const [sortMode, setSortMode] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');
  const [showAllIgnoreCriteria, setShowAllIgnoreCriteria] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);

  useEffect(() => {
    setSearchQuery(diamondCriteria.query || '');
  }, [diamondCriteria.query]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const baseList = showAllIgnoreCriteria
      ? diamonds.filter((d) => {
          if (!q) return true;
          const hay = `${d.stockId} ${d.origin} ${d.shape} ${d.color} ${d.clarity} ${d.lab} ${d.certNumber} ${d.location} ${d.carat} ${d.badgeTag || ''}`.toLowerCase();
          return hay.includes(q);
        })
      : filterDiamonds(diamonds, diamondCriteria, searchQuery);

    const list = baseList.filter((d) => {
      if (
        !isItemAllowedForBuyer({
          category: 'diamond',
          stockId: d.stockId,
          origin: d.origin,
          location: d.location,
          badgeTag: d.badgeTag,
        })
      ) {
        return false;
      }
      if (statusFilter === 'available' && d.status !== 'Available') return false;
      if (statusFilter === 'memo' && d.status !== 'Memo') return false;
      return true;
    });

    if (sortMode === 'newest') return list;
    return [...list].sort((a, b) => {
      const aPpc = getBuyerDiamondPricing(a).pricePerCarat;
      const bPpc = getBuyerDiamondPricing(b).pricePerCarat;
      return sortMode === 'price-asc' ? aPpc - bPpc : bPpc - aPpc;
    });
  }, [
    diamonds,
    diamondCriteria,
    searchQuery,
    statusFilter,
    sortMode,
    showAllIgnoreCriteria,
    getBuyerDiamondPricing,
    isItemAllowedForBuyer,
  ]);

  const activeFilterChips = [
    diamondCriteria.origin,
    diamondCriteria.shapes.length > 0 ? diamondCriteria.shapes.join('/') : null,
    diamondCriteria.caratFrom || diamondCriteria.caratTo
      ? `${diamondCriteria.caratFrom || '0.10'}–${diamondCriteria.caratTo || '10.00+'} ct`
      : null,
    diamondCriteria.whiteColors.length > 0 ? diamondCriteria.whiteColors.join('–') : null,
    diamondCriteria.clarity.length > 0 ? diamondCriteria.clarity.slice(0, 3).join('/') : null,
    diamondCriteria.locations.length > 0
      ? `${diamondCriteria.excludeLocations ? 'Excl. ' : ''}${diamondCriteria.locations.join('/')}`
      : null,
    diamondCriteria.labs.length > 0 ? diamondCriteria.labs.join('/') : null,
    diamondCriteria.noBgm ? 'No BGM' : null,
    !diamondCriteria.noBgm && diamondCriteria.milky.length > 0
      ? `Milky: ${diamondCriteria.milky.join('/')}`
      : null,
    !diamondCriteria.noBgm && diamondCriteria.shadeContains.length > 0
      ? `Shade: ${diamondCriteria.shadeContains.join('/')}`
      : null,
  ].filter(Boolean) as string[];

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      <AppHeader />

      {/* Searchbar Strip */}
      <div className="bg-light-surface border-b border-light-outline-variant px-page-margin pb-3 pt-2">
        <form
          onSubmit={(e) => e.preventDefault()}
          role="search"
          className="w-full flex items-center gap-gutter-sm px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low focus-within:border-light-primary focus-within:bg-light-surface"
        >
          <span className="material-symbols-outlined text-title-lg text-light-outline" aria-hidden="true">
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setDiamondCriteria((p) => ({ ...p, query: e.target.value }));
            }}
            placeholder="Stock ID, GIA #, Round 1.50 D..."
            aria-label="Search diamonds"
            className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setDiamondCriteria((p) => ({ ...p, query: '' }));
              }}
              aria-label="Clear search"
              className="text-light-on-surface-variant hover:text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md">close</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchQuery('6492018412')}
            title="Quick GIA Lookup"
            aria-label="Scan certificate QR code"
            className="inline-flex items-center justify-center text-light-primary hover:text-light-primary-container"
          >
            <span className="material-symbols-outlined text-title-lg">qr_code_scanner</span>
          </button>
        </form>
      </div>

      <main className="flex-1 flex flex-col gap-gutter-md pt-3">
        {/* Results Summary & Sort */}
        <section className="px-page-margin flex items-center justify-between gap-gutter-sm border-b border-light-surface-container pb-2">
          <p className="font-label text-label-md text-light-on-surface-variant tabular-nums">
            Showing {filtered.length} certified stone{filtered.length === 1 ? '' : 's'}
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
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              swap_vert
            </span>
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
          <HorizontalSlider ariaLabel="Active diamond search filters">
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
              onClick={() => navigateTo('diamond-search-criteria')}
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
                aria-pressed={active}
                onClick={() => setStatusFilter(status)}
                className={`px-3 py-1 rounded-full border font-label text-label-sm capitalize ${
                  active
                    ? 'border-light-primary bg-light-primary text-light-on-primary'
                    : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                }`}
              >
                {status === 'all' ? 'All' : status}
              </button>
            );
          })}
        </section>

        {/* Diamond Inventory Feed */}
        <section className="px-page-margin flex flex-col gap-gutter-md">
          {filtered.length === 0 ? (
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-display-lg-mobile text-light-outline">
                diamond
              </span>
              <p className="font-title text-title-md text-light-on-surface">
                No diamonds match your criteria
              </p>
              <button
                type="button"
                onClick={() => {
                  resetDiamondCriteria();
                  setSearchQuery('');
                  setStatusFilter('all');
                  setShowAllIgnoreCriteria(true);
                }}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Show All Inventory
              </button>
            </div>
          ) : (
            filtered.map((stone) => {
              const isSaved = watchlistIds.includes(stone.id);
              const hold = activeHolds.find((h) => h.itemId === stone.id);
              const memo = memos.find((m) => m.itemId === stone.id);
              const title = `${stone.carat.toFixed(2)} ct ${stone.shape} · ${stone.color} ${stone.clarity}`;
              const pricing = getBuyerDiamondPricing(stone);
              const isFancyStone = extractFancyParts(stone).isFancy;

              return (
                <article
                  key={stone.id}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-md"
                >
                  <div
                    onClick={() => {
                      setSelectedDiamondId(stone.id);
                      navigateTo('diamond-detail');
                    }}
                    className="flex items-start gap-gutter-md cursor-pointer"
                  >
                    <div className="w-20 h-20 shrink-0 rounded bg-light-surface-container-low border border-light-surface-container overflow-hidden flex items-center justify-center">
                      {!isBuyer || perm.showMedia ? (
                        <AssetImage
                          src={stone.image}
                          alt={title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <span className="material-symbols-outlined text-title-lg text-light-outline" aria-hidden="true">
                          diamond
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-gutter-sm">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                            {stone.stockId}
                          </span>
                          {(!isBuyer || perm.showCertificates) && (
                            <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                              {stone.lab}
                            </span>
                          )}
                          <span
                            className={`px-1.5 py-0.5 rounded-sm border font-label text-label-sm ${
                              stone.status === 'Available'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border-amber-200'
                            }`}
                          >
                            {stone.status}
                          </span>
                          {stone.badgeTag && (
                            <span className="px-1.5 py-0.5 rounded-sm bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                              {stone.badgeTag}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleWatchlist(stone.id);
                          }}
                          aria-label={`Save ${stone.stockId} to watchlist`}
                          aria-pressed={isSaved}
                          className={`inline-flex items-center justify-center w-7 h-7 rounded-full transition-colors ${
                            isSaved
                              ? 'text-light-tertiary'
                              : 'text-light-outline hover:text-light-tertiary'
                          }`}
                        >
                          <span
                            className="material-symbols-outlined text-title-lg"
                            style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}
                            aria-hidden="true"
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
                            {stone.cut} Cut · {stone.polish} Pol · {stone.symmetry} Sym · {stone.fluorescence}
                          </p>
                          <p className="font-mono text-mono-sm text-light-outline tabular-nums">
                            {stone.measurements} · {stone.depthPct}% / {stone.tablePct}% ·{' '}
                            {!stone.bgm && (!stone.shade || stone.shade === 'None') && (!stone.milky || stone.milky === 'None')
                              ? 'No BGM'
                              : `Shade: ${stone.shade || 'None'} · Milky: ${stone.milky || 'None'}`}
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
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="font-mono text-display-lg-mobile text-light-on-surface tabular-nums">
                              {formatMoney(pricing.totalPrice, currency)}
                            </span>
                            {!isFancyStone && (!isBuyer || perm.showRapAndCash) && (
                              <>
                                {pricing.rapPct !== undefined && (
                                  <span className="font-mono text-mono-sm text-light-tertiary tabular-nums">
                                    {pricing.rapPct}% Rap
                                  </span>
                                )}
                                {stone.cashPct !== undefined && (
                                  <span className="font-mono text-mono-sm text-emerald-700 tabular-nums">
                                    · Cash {stone.cashPct}%
                                  </span>
                                )}
                                {pricing.rapListPrice ? (
                                  <span className="font-mono text-[11px] text-light-primary tabular-nums">
                                    (Rap ${pricing.rapListPrice.toLocaleString()}/ct US)
                                  </span>
                                ) : null}
                              </>
                            )}
                          </div>
                          <div className="flex items-baseline gap-1.5 shrink-0">
                            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                              {formatMoney(pricing.pricePerCarat, currency)}/ct
                            </span>
                            <span className="font-label text-label-sm text-light-primary">
                              {!isBuyer || perm.showLocation ? stone.location : 'Trade Vault'}
                            </span>
                          </div>
                        </>
                      ) : (
                        <>
                          <span className="font-label text-label-md text-light-primary">
                            Price on Request
                          </span>
                          <span className="font-label text-label-sm text-light-on-surface-variant">
                            {!isBuyer || perm.showLocation ? stone.location : 'Trade Vault'}
                          </span>
                        </>
                      )}
                    </div>

                    {isAdmin ? (
                      <div className="flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedDiamondId(stone.id);
                            navigateTo('diamond-detail');
                          }}
                          className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:border-light-primary"
                        >
                          View Stock Details
                        </button>
                        {confirmRemoveId === stone.id ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                removeStockItem({
                                  category: 'diamonds',
                                  id: stone.id,
                                  stockId: stone.stockId,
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
                            aria-label={`Remove ${stone.stockId}`}
                            onClick={() => setConfirmRemoveId(stone.id)}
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
                          setSelectedDiamondId(stone.id);
                          navigateTo('diamond-detail');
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
                              itemId: stone.id,
                              category: 'diamond',
                              stockId: stone.stockId,
                              title,
                              subtitle: `${stone.lab} #${stone.certNumber} · ${
                                !isBuyer || perm.showLocation ? stone.location : 'Trade Vault'
                              }`,
                              location: !isBuyer || perm.showLocation ? stone.location : 'Trade Vault',
                              totalPrice: pricing.totalPrice,
                            })
                          }
                          className={`inline-flex items-center justify-center px-3 py-2 rounded border font-label text-label-md transition-colors ${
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
                              itemId: stone.id,
                              category: 'diamond',
                              stockId: stone.stockId,
                              title,
                              subtitle: `${stone.lab} #${stone.certNumber} · ${stone.cut} ${stone.polish} ${stone.symmetry}`,
                              location: !isBuyer || perm.showLocation ? stone.location : 'Trade Vault',
                              totalPrice: pricing.totalPrice,
                              image: stone.image,
                            })
                          }
                          className={`inline-flex items-center justify-center px-3 py-2 rounded font-label text-label-md transition-colors ${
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

      <BottomNav variant="4-tab-inventory" searchTarget="diamond-search-criteria" />
    </div>
  );
};
