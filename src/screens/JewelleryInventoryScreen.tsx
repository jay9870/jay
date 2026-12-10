import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../data/i18n';
import { AppHeader } from '../components/AppHeader';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { HorizontalSlider } from '../components/HorizontalSlider';

export const JewelleryInventoryScreen: React.FC = () => {
  const {
    jewellery,
    jewelleryCriteria,
    setJewelleryCriteria,
    resetJewelleryCriteria,
    navigateTo,
    setSelectedJewelleryId,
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
  } = useApp();
  const isAdmin = userRole === 'admin';
  const isBuyer = userRole === 'buyer';
  const perm = activeBuyerFeedPermission;

  const [query, setQuery] = useState(jewelleryCriteria.query || '');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'memo'>('all');
  const [sortMode, setSortMode] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');
  const [showAllIgnoreCriteria, setShowAllIgnoreCriteria] = useState(false);

  useEffect(() => {
    setQuery(jewelleryCriteria.query || '');
  }, [jewelleryCriteria.query]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minCt = parseFloat(jewelleryCriteria.caratFrom);
    const maxCt = parseFloat(jewelleryCriteria.caratTo);

    const list = jewellery.filter((j) => {
      if (
        !isItemAllowedForBuyer({
          category: 'jewellery',
          stockId: j.stockId,
          location: j.location,
          badgeTag: j.badgeTag,
        })
      ) {
        return false;
      }
      if (!showAllIgnoreCriteria) {
        if (
          jewelleryCriteria.categories.length > 0 &&
          !jewelleryCriteria.categories.some((c) => c.toLowerCase() === j.category.toLowerCase())
        ) {
          return false;
        }
        if (
          jewelleryCriteria.metals.length > 0 &&
          !jewelleryCriteria.metals.some((m) => j.metal.toLowerCase().includes(m.toLowerCase()))
        ) {
          return false;
        }
        if (
          jewelleryCriteria.styles.length > 0 &&
          !jewelleryCriteria.styles.some(
            (s) =>
              j.settingStyle.toLowerCase().includes(s.toLowerCase()) ||
              j.title.toLowerCase().includes(s.toLowerCase())
          )
        ) {
          return false;
        }
        if (jewelleryCriteria.certifiedOnly && !j.certNumber) {
          return false;
        }
        if (
          jewelleryCriteria.labs.length > 0 &&
          !jewelleryCriteria.labs.some((l) => j.hallmarkLab.toLowerCase().includes(l.toLowerCase()))
        ) {
          return false;
        }
        if (
          jewelleryCriteria.statuses.length > 0 &&
          !jewelleryCriteria.statuses.includes(j.status)
        ) {
          return false;
        }
        if (Number.isFinite(minCt) && j.totalCarat < minCt) return false;
        if (Number.isFinite(maxCt) && j.totalCarat > maxCt) return false;
      }
      if (statusFilter === 'available' && j.status !== 'Available') return false;
      if (statusFilter === 'memo' && j.status !== 'Memo') return false;
      if (q) {
        const hay = `${j.stockId} ${j.category} ${j.title} ${j.metal} ${j.settingStyle} ${j.centerStone} ${j.hallmarkLab} ${j.certNumber} ${j.location} ${j.badgeTag || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortMode === 'newest') return list;
    return [...list].sort((a, b) => {
      const aTotal = applyBuyerPrice(a.totalPrice, 'jewellery');
      const bTotal = applyBuyerPrice(b.totalPrice, 'jewellery');
      return sortMode === 'price-asc' ? aTotal - bTotal : bTotal - aTotal;
    });
  }, [jewellery, jewelleryCriteria, query, statusFilter, sortMode, showAllIgnoreCriteria, applyBuyerPrice, isItemAllowedForBuyer]);

  const activeFilterChips = [
    jewelleryCriteria.categories.length > 0 ? jewelleryCriteria.categories.join('/') : null,
    jewelleryCriteria.caratFrom || jewelleryCriteria.caratTo
      ? `${jewelleryCriteria.caratFrom || '0.25'}–${jewelleryCriteria.caratTo || '20.00'} ct`
      : null,
    jewelleryCriteria.metals.length > 0 ? jewelleryCriteria.metals.slice(0, 2).join('/') : null,
    jewelleryCriteria.labs.length > 0 ? jewelleryCriteria.labs.join('/') : null,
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
              setJewelleryCriteria((p) => ({ ...p, query: e.target.value }));
            }}
            placeholder="Stock ID, GIA #, Solitaire, 18K WG..."
            aria-label="Search jewellery"
            className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setJewelleryCriteria((p) => ({ ...p, query: '' }));
              }}
              aria-label="Clear search"
              className="text-light-on-surface-variant hover:text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md">close</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setQuery('GIA')}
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
            Showing {filtered.length} certified piece{filtered.length === 1 ? '' : 's'}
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
                  ? 'Price Low'
                  : 'Price High'}
            </span>
          </button>
        </section>

        {/* Active Criteria Bar */}
        <section className="px-page-margin">
          <HorizontalSlider ariaLabel="Active jewellery search filters">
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
              onClick={() => navigateTo('jewellery-search-criteria')}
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

        {/* Jewellery Feed */}
        <section className="px-page-margin flex flex-col gap-gutter-md">
          {filtered.length === 0 ? (
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-display-lg-mobile text-light-outline">
                diamond
              </span>
              <p className="font-title text-title-md text-light-on-surface">
                No jewellery matches your criteria
              </p>
              <button
                type="button"
                onClick={() => {
                  resetJewelleryCriteria();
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
            filtered.map((piece) => {
            const isSaved = watchlistIds.includes(piece.id);
            const hold = activeHolds.find((h) => h.itemId === piece.id);
            const memo = memos.find((m) => m.itemId === piece.id);
            const pieceTotalPrice = applyBuyerPrice(piece.totalPrice, 'jewellery');

            return (
              <article
                key={piece.id}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-md"
              >
                <div
                  onClick={() => {
                    setSelectedJewelleryId(piece.id);
                    navigateTo('jewellery-detail');
                  }}
                  className="flex items-start gap-gutter-md cursor-pointer"
                >
                  <div className="w-20 h-20 shrink-0 rounded bg-light-surface-container-low border border-light-surface-container overflow-hidden flex items-center justify-center">
                    {!isBuyer || perm.showMedia ? (
                      <AssetImage
                        src={piece.image}
                        alt={piece.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-title-lg text-light-outline" aria-hidden="true">
                        workspace_premium
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {piece.stockId}
                        </span>
                        {(!isBuyer || perm.showCertificates) && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                            {piece.hallmarkLab.split('·').pop()?.trim() || 'GIA'}
                          </span>
                        )}
                        <span
                          className={`px-1.5 py-0.5 rounded-sm border font-label text-label-sm ${
                            piece.status === 'Available'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {piece.status}
                        </span>
                        {piece.badgeTag && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                            {piece.badgeTag}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatchlist(piece.id);
                        }}
                        aria-label={`Save ${piece.stockId} to watchlist`}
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
                      {piece.title}
                    </h2>
                    {!isBuyer || perm.showSpecs ? (
                      <>
                        <p className="font-label text-label-md text-light-on-surface-variant">
                          {piece.centerStone} · {!isBuyer || perm.showLocation ? piece.location : 'Trade Vault'}
                        </p>
                        <p className="font-mono text-mono-sm text-light-outline tabular-nums">
                          {piece.grossWeight} · {piece.sizing}
                        </p>
                      </>
                    ) : (
                      <p className="font-body text-[11px] text-light-outline">
                        {!isBuyer || perm.showLocation ? piece.location : 'Trade Vault'} · Specifications restricted
                      </p>
                    )}
                  </div>
                </div>

                <footer className="pt-2.5 border-t border-light-surface-container flex flex-col gap-gutter-sm">
                  <div className="flex items-baseline justify-between gap-gutter-sm">
                    {!isBuyer || perm.showPrice ? (
                      <span className="font-mono text-display-lg-mobile text-light-on-surface tabular-nums">
                        {formatMoney(pieceTotalPrice, currency)}
                      </span>
                    ) : (
                      <span className="font-label text-label-md text-light-primary">
                        Price on Request
                      </span>
                    )}
                    <span className="font-label text-label-sm text-light-primary">
                      {piece.availabilityLabel}
                    </span>
                  </div>
                  {isAdmin || (isBuyer && !perm.allowTradeActions) ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedJewelleryId(piece.id);
                        navigateTo('jewellery-detail');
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
                            itemId: piece.id,
                            category: 'jewellery',
                            stockId: piece.stockId,
                            title: piece.title,
                            subtitle: `${piece.hallmarkLab} · ${
                              !isBuyer || perm.showLocation ? piece.location : 'Trade Vault'
                            }`,
                            location: !isBuyer || perm.showLocation ? piece.location : 'Trade Vault',
                            totalPrice: pieceTotalPrice,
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
                            itemId: piece.id,
                            category: 'jewellery',
                            stockId: piece.stockId,
                            title: piece.title,
                            subtitle: `${piece.hallmarkLab} · ${piece.sizing}`,
                            location: !isBuyer || perm.showLocation ? piece.location : 'Trade Vault',
                            totalPrice: pieceTotalPrice,
                            image: piece.image,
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

      <BottomNav variant="4-tab-inventory" searchTarget="jewellery-search-criteria" />
    </div>
  );
};
