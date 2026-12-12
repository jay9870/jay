import React from 'react';
import { AppHeader } from '../components/AppHeader';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../data/i18n';
import { ItemCategory } from '../types';

export const WatchlistScreen: React.FC = () => {
  const {
    diamonds,
    gemstones,
    jewellery,
    watchlistIds,
    toggleWatchlist,
    activeHolds,
    openHoldModal,
    memos,
    toggleMemoRequest,
    bagIds,
    toggleBagItem,
    currency,
    navigateTo,
    setSelectedDiamondId,
    setSelectedGemId,
    setSelectedJewelleryId,
    t,
    userRole,
    getBuyerDiamondPricing,
    applyBuyerPrice,
    activeBuyerFeedPermission,
    isItemAllowedForBuyer,
  } = useApp();
  const isAdmin = userRole === 'admin';
  const isBuyer = userRole === 'buyer';
  const perm = activeBuyerFeedPermission;

  const savedItems = watchlistIds
    .map((id) => {
      const d = diamonds.find((x) => x.id === id);
      if (d) {
        if (
          !isItemAllowedForBuyer({
            category: 'diamond',
            stockId: d.stockId,
            origin: d.origin,
            location: d.location,
            badgeTag: d.badgeTag,
          })
        ) {
          return null;
        }
        return {
          id: d.id,
          category: 'diamond' as ItemCategory,
          stockId: d.stockId,
          title: `${d.carat.toFixed(2)} ct ${d.shape} · ${d.color} · ${d.clarity}`,
          subtitle: `${!isBuyer || perm.showCertificates ? `${d.lab} #${d.certNumber}` : 'Certified'} · ${
            !isBuyer || perm.showLocation ? d.location : 'Trade Vault'
          }`,
          location: !isBuyer || perm.showLocation ? d.location : 'Trade Vault',
          totalPrice: getBuyerDiamondPricing(d).totalPrice,
          image: d.image,
          badge: !isBuyer || perm.showCertificates ? d.lab : 'Certified',
        };
      }
      const g = gemstones.find((x) => x.id === id);
      if (g) {
        if (
          !isItemAllowedForBuyer({
            category: 'gem',
            stockId: g.stockId,
            location: g.location,
            badgeTag: g.badgeTag,
          })
        ) {
          return null;
        }
        return {
          id: g.id,
          category: 'gem' as ItemCategory,
          stockId: g.stockId,
          title: `${g.carat.toFixed(2)} ct ${g.variety} · ${g.colorTone}`,
          subtitle: `${!isBuyer || perm.showCertificates ? `${g.lab} #${g.certNumber}` : 'Certified'} · ${
            !isBuyer || perm.showLocation ? g.origin : 'Trade Vault'
          }`,
          location: !isBuyer || perm.showLocation ? g.location : 'Trade Vault',
          totalPrice: applyBuyerPrice(g.totalPrice, 'gem', g),
          image: g.image,
          badge: !isBuyer || perm.showCertificates ? g.lab : 'Certified',
        };
      }
      const j = jewellery.find((x) => x.id === id);
      if (j) {
        if (
          !isItemAllowedForBuyer({
            category: 'jewellery',
            stockId: j.stockId,
            location: j.location,
            badgeTag: j.badgeTag,
          })
        ) {
          return null;
        }
        return {
          id: j.id,
          category: 'jewellery' as ItemCategory,
          stockId: j.stockId,
          title: j.title,
          subtitle: `${!isBuyer || perm.showCertificates ? j.hallmarkLab : 'Hallmarked'} · ${j.sizing}`,
          location: !isBuyer || perm.showLocation ? j.location : 'Trade Vault',
          totalPrice: applyBuyerPrice(j.totalPrice, 'jewellery', j),
          image: j.image,
          badge: j.category,
        };
      }
      return null;
    })
    .filter(Boolean) as Array<{
    id: string;
    category: ItemCategory;
    stockId: string;
    title: string;
    subtitle: string;
    location: string;
    totalPrice: number;
    image: string;
    badge: string;
  }>;

  const openDetail = (category: ItemCategory, id: string) => {
    if (category === 'diamond') {
      setSelectedDiamondId(id);
      navigateTo('diamond-detail');
    } else if (category === 'gem') {
      setSelectedGemId(id);
      navigateTo('gemstone-detail');
    } else {
      setSelectedJewelleryId(id);
      navigateTo('jewellery-detail');
    }
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      <AppHeader subtitle={t('Watchlist')} />

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface">
            Saved Stones &amp; Pieces
          </h2>
          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
            {savedItems.length} Saved
          </span>
        </div>

        {savedItems.length === 0 ? (
          <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
              favorite_border
            </span>
            <p className="font-body text-label-md text-light-on-surface-variant">
              Your trade watchlist is empty. Tap the heart icon on any diamond, gemstone, or jewellery piece to track it here.
            </p>
            <button
              type="button"
              onClick={() => navigateTo('diamond-inventory')}
              className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
            >
              Browse Diamonds
            </button>
          </div>
        ) : (
          savedItems.map((item) => {
            const onHold = activeHolds.some((h) => h.itemId === item.id);
            const onMemo = memos.some((m) => m.itemId === item.id && m.status !== 'Returned');
            const inBag = bagIds.includes(item.id);

            return (
              <article
                key={item.id}
                className="rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-sm"
              >
                <div className="flex items-start gap-3">
                  <button
                    type="button"
                    onClick={() => openDetail(item.category, item.id)}
                    className="w-16 h-16 shrink-0 rounded bg-light-surface-container-low border border-light-surface-container overflow-hidden flex items-center justify-center"
                  >
                    {!isBuyer || perm.showMedia ? (
                      <AssetImage src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <span className="material-symbols-outlined text-title-md text-light-outline" aria-hidden="true">
                        diamond
                      </span>
                    )}
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {item.stockId} · {item.badge}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleWatchlist(item.id)}
                        aria-label={`Remove ${item.stockId} from watchlist`}
                        className="text-light-tertiary hover:opacity-80"
                      >
                        <span
                          className="material-symbols-outlined text-title-md"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => openDetail(item.category, item.id)}
                      className="text-left w-full"
                    >
                      <h3 className="font-title text-title-md text-light-on-surface truncate">
                        {item.title}
                      </h3>
                      <p className="font-label text-label-sm text-light-on-surface-variant truncate">
                        {item.subtitle}
                      </p>
                      <p className="font-mono text-mono-md text-light-primary tabular-nums mt-0.5">
                        {!isBuyer || perm.showPrice
                          ? formatMoney(item.totalPrice, currency)
                          : 'Price on Request'}
                      </p>
                    </button>
                  </div>
                </div>

                {isAdmin || (isBuyer && !perm.allowTradeActions) ? (
                  <div className="pt-2 border-t border-light-surface-container">
                    <button
                      type="button"
                      onClick={() => openDetail(item.category, item.id)}
                      className="w-full py-2 px-3 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-sm hover:border-light-primary"
                    >
                      View Stock Details
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-gutter-xs pt-2 border-t border-light-surface-container">
                    <button
                      type="button"
                      onClick={() =>
                        openHoldModal({
                          itemId: item.id,
                          category: item.category,
                          stockId: item.stockId,
                          title: item.title,
                          subtitle: item.subtitle,
                          location: item.location,
                          totalPrice: item.totalPrice,
                        })
                      }
                      className={`py-2 px-2 rounded border font-label text-label-sm transition-colors ${
                        onHold
                          ? 'border-light-tertiary bg-light-tertiary-container text-light-on-tertiary-container'
                          : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      {onHold ? 'On Hold' : 'Hold'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        toggleMemoRequest({
                          itemId: item.id,
                          category: item.category,
                          stockId: item.stockId,
                          title: item.title,
                          subtitle: item.subtitle,
                          location: item.location,
                          totalPrice: item.totalPrice,
                          image: item.image,
                        })
                      }
                      className={`py-2 px-2 rounded border font-label text-label-sm transition-colors ${
                        onMemo
                          ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                          : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      {onMemo ? 'Memoed' : 'Memo'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBagItem(item.id)}
                      className={`py-2 px-2 rounded font-label text-label-sm transition-colors ${
                        inBag
                          ? 'bg-light-primary-container text-light-on-primary'
                          : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                      }`}
                    >
                      {inBag ? 'In Bag' : 'Add to Bag'}
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </main>

      <BottomNav variant="4-tab-inventory" searchTarget="diamond-inventory" />
    </div>
  );
};
