import React from 'react';
import { AppHeader } from '../components/AppHeader';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../data/i18n';
import { ItemCategory } from '../types';

export const BagScreen: React.FC = () => {
  const {
    diamonds,
    gemstones,
    jewellery,
    bagIds,
    toggleBagItem,
    checkoutBag,
    profile,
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
  const isBuyer = userRole === 'buyer';
  const perm = activeBuyerFeedPermission;

  const bagItems = bagIds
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
          totalPrice: getBuyerDiamondPricing(d).totalPrice,
          image: d.image,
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
          totalPrice: applyBuyerPrice(g.totalPrice, 'gem', g),
          image: g.image,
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
          totalPrice: applyBuyerPrice(j.totalPrice, 'jewellery', j),
          image: j.image,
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
    totalPrice: number;
    image: string;
  }>;

  const subtotal = bagItems.reduce((sum, item) => sum + item.totalPrice, 0);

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
      <AppHeader subtitle={t('Bag')} />

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface">Trade Allocation Bag</h2>
          <span className="font-mono text-mono-sm text-light-primary tabular-nums">
            {bagItems.length} {bagItems.length === 1 ? 'Item' : 'Items'}
          </span>
        </div>

        {bagItems.length === 0 ? (
          <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center flex flex-col items-center gap-3">
            <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
              shopping_bag
            </span>
            <p className="font-body text-label-md text-light-on-surface-variant">
              Your trade bag is empty. Add certified diamonds, gemstones, or fine jewellery to submit a purchase order or consignment memo.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigateTo('diamond-inventory')}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Diamonds
              </button>
              <button
                type="button"
                onClick={() => navigateTo('gems-inventory')}
                className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface font-label text-label-md"
              >
                Gems
              </button>
            </div>
          </div>
        ) : (
          <>
            <section className="flex flex-col gap-gutter-sm">
              {bagItems.map((item) => (
                <article
                  key={item.id}
                  className="rounded-md border border-light-outline-variant bg-light-surface p-3 flex items-center gap-3"
                >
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
                    <button
                      type="button"
                      onClick={() => openDetail(item.category, item.id)}
                      className="text-left w-full"
                    >
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {item.stockId}
                      </span>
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
                  <button
                    type="button"
                    onClick={() => toggleBagItem(item.id)}
                    aria-label={`Remove ${item.stockId} from bag`}
                    className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant text-light-on-surface-variant hover:text-light-error shrink-0"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      delete_outline
                    </span>
                  </button>
                </article>
              ))}
            </section>

            {/* Settlement Summary */}
            <section className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface-variant">Account Credit</span>
                <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                  {profile.creditLine}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-label text-label-md text-light-on-surface-variant">Vault Delivery</span>
                <span className="font-body text-label-sm text-light-on-surface">Insured Armored</span>
              </div>
              <div className="flex items-baseline justify-between pt-2 border-t border-light-surface-container">
                <span className="font-title text-title-md text-light-on-surface">Subtotal</span>
                <span className="font-mono text-title-lg text-light-primary tabular-nums">
                  {!isBuyer || perm.showPrice ? formatMoney(subtotal, currency) : 'Price on Request'}
                </span>
              </div>

              {!isBuyer || perm.allowTradeActions ? (
                <div className="grid grid-cols-1 gap-gutter-sm pt-2">
                  <button
                    type="button"
                    onClick={() => checkoutBag('order')}
                    className="w-full py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors"
                  >
                    {!isBuyer || perm.showPrice
                      ? `Confirm Purchase Order · ${formatMoney(subtotal, currency)}`
                      : 'Confirm Purchase Order'}
                  </button>
                  <button
                    type="button"
                    onClick={() => checkoutBag('memo')}
                    className="w-full py-2.5 rounded border border-light-primary bg-light-surface text-light-primary font-label text-label-md hover:bg-light-surface-container-low transition-colors"
                  >
                    Submit 7-Day Consignment Memo
                  </button>
                </div>
              ) : (
                <div className="rounded bg-light-surface-container-low border border-light-outline-variant px-3 py-2.5 text-center">
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    Order, Hold &amp; Memo checkout is restricted by Admin for your account.
                  </p>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <BottomNav variant="5-tab-trade" />
    </div>
  );
};
