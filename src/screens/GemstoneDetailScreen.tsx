import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../data/i18n';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import {
  getDirectCertPdfUrl,
  getDirectCertUrl,
  isDirectImageUrl,
  isDirectPdfUrl,
  isDirectVideoUrl,
} from '../utils/certUrl';

import { GemstoneItem } from '../types';

export const GemstoneDetailScreen: React.FC = () => {
  const { gemstones, selectedGemId, goBack } = useApp();
  const gem = gemstones.find((g) => g.id === selectedGemId) || gemstones[0];
  if (!gem) {
    return (
      <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
        <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin py-3 flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => goBack('gems-inventory')}
            aria-label="Back to gemstone inventory"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="font-title text-title-sm text-light-on-surface">Lot Removed</span>
        </header>
        <main className="flex-1 px-page-margin py-12 flex flex-col items-center justify-center text-center gap-3">
          <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
            inventory_2
          </span>
          <p className="font-title text-title-md text-light-on-surface">
            No gemstones available in inventory
          </p>
          <button
            type="button"
            onClick={() => goBack('gems-inventory')}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
          >
            Back to Inventory
          </button>
        </main>
        <BottomNav variant="4-tab-inventory" searchTarget="gems-search-criteria" />
      </div>
    );
  }
  return <GemstoneDetailContent gem={gem} />;
};

const GemstoneDetailContent: React.FC<{ gem: GemstoneItem }> = ({ gem }) => {
  const {
    goBack,
    setChatOpen,
    watchlistIds,
    toggleWatchlist,
    activeHolds,
    openHoldModal,
    memos,
    toggleMemoRequest,
    submitOffer,
    bagIds,
    toggleBagItem,
    currency,
    showToast,
    t,
    userRole,
    applyBuyerPrice,
    removeStockItem,
    activeBuyerFeedPermission,
    adminMasterStock,
  } = useApp();
  const isAdmin = userRole === 'admin';
  const isBuyer = userRole === 'buyer';
  const perm = activeBuyerFeedPermission;
  const canTrade = !isAdmin && (!isBuyer || perm.allowTradeActions);
  const [confirmRemoveGem, setConfirmRemoveGem] = useState(false);

  const gemTotalPrice = applyBuyerPrice(gem.totalPrice, 'gem', gem);
  const gemPricePerCarat = applyBuyerPrice(gem.pricePerCarat, 'gem', gem);
  const [mediaTab, setMediaTab] = useState<'photo' | 'video' | 'cert'>('video');
  const [angleDeg, setAngleDeg] = useState(0);
  const [isPlaying360, setIsPlaying360] = useState(true);

  const p5 = Math.round(gemTotalPrice * 0.95);
  const p10 = Math.round(gemTotalPrice * 0.90);
  const p15 = Math.round(gemTotalPrice * 0.85);
  const [offerAmount, setOfferAmount] = useState(String(p10));
  const [offerSubmitted, setOfferSubmitted] = useState(false);

  useEffect(() => {
    setOfferAmount(String(Math.round(gemTotalPrice * 0.90)));
    setOfferSubmitted(false);
    setMediaTab('video');
    setAngleDeg(0);
    setIsPlaying360(true);
  }, [gem.id, gemTotalPrice]);

  useEffect(() => {
    if (mediaTab !== 'video' || gem.videoUrl || !isPlaying360) return;
    const timer = window.setInterval(() => {
      setAngleDeg((prev) => (prev + 2) % 360);
    }, 35);
    return () => window.clearInterval(timer);
  }, [mediaTab, gem.videoUrl, isPlaying360]);

  const isSaved = watchlistIds.includes(gem.id);
  const hold = activeHolds.find((h) => h.itemId === gem.id);
  const memo = memos.find((m) => m.itemId === gem.id);
  const inBag = bagIds.includes(gem.id);
  const title = `${gem.carat.toFixed(2)} ct ${gem.variety} · ${gem.colorTone}`;
  const directCertUrl = getDirectCertUrl(gem.lab, gem.certNumber, gem.certUrl);
  const directCertPdfUrl = useMemo(
    () =>
      getDirectCertPdfUrl({
        lab: gem.lab,
        certNumber: gem.certNumber,
        stockId: gem.stockId,
        title,
        subtitle: `${gem.origin} Origin | ${gem.location} Vault`,
        certUrl: gem.certUrl,
        specs: [
          ['Variety', gem.variety],
          ['Weight', `${gem.carat.toFixed(2)} ct`],
          ['Origin', gem.origin],
          ['Treatment', gem.treatment],
          ['Color Tone', gem.colorTone],
          ['Cut / Shape', gem.cutShape],
          ['Measurements', gem.measurements],
          ['Transparency', gem.transparency],
        ],
      }),
    [gem, title]
  );

  const handleOfferSubmit = () => {
    const num = Number(offerAmount);
    if (!Number.isFinite(num) || num <= 0) return;
    submitOffer({
      itemId: gem.id,
      category: 'gem',
      stockId: gem.stockId,
      title,
      subtitle: `${gem.lab} · ${gem.colorTone} · ${gem.treatment}`,
      listPrice: gemTotalPrice,
      offerPrice: num,
    });
    setOfferSubmitted(true);
  };

  return (
    <div className={`min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col ${isAdmin ? 'pb-24' : 'pb-36'}`}>
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin py-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => goBack('gems-inventory')}
            aria-label="Back to gemstone inventory"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg">arrow_back</span>
          </button>
          <div className="flex flex-col">
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {gem.stockId}
            </span>
            <span className="font-label text-label-sm text-light-primary">
              {gem.status} · {!isBuyer || perm.showLocation ? gem.location : 'Trade Vault'}
            </span>
            {isAdmin && (() => {
              const master = adminMasterStock.find(
                (m) => m.stockId.trim().toLowerCase() === gem.stockId.trim().toLowerCase()
              );
              const memoDisplay = master?.memoName || memo?.memoName;
              const custDisplay = master?.customerName || memo?.customerName;
              if (!memoDisplay && !custDisplay) return null;
              return (
                <span className="font-mono text-[10px] text-light-on-surface-variant truncate">
                  {[memoDisplay ? `Memo: ${memoDisplay}` : '', custDisplay || ''].filter(Boolean).join(' · ')}
                </span>
              );
            })()}
          </div>
        </div>
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            aria-label="Live chat to admin"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg">support_agent</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-primary ring-2 ring-light-surface" />
          </button>
          {canTrade && (
            <button
              type="button"
              onClick={() => toggleBagItem(gem.id)}
              aria-label="Add to bag"
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full border bg-light-surface ${
                inBag ? 'border-light-primary text-light-primary' : 'border-light-outline-variant text-light-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-title-lg">
                {inBag ? 'shopping_bag' : 'add_shopping_cart'}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => showToast(`Shared ${gem.stockId} specification`)}
            aria-label="Share gemstone specifications"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg">share</span>
          </button>
          <button
            type="button"
            onClick={() => toggleWatchlist(gem.id)}
            aria-label="Save to watchlist"
            className={`inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface hover:bg-light-surface-container-low ${
              isSaved ? 'text-light-tertiary' : 'text-light-on-surface'
            }`}
          >
            <span
              className="material-symbols-outlined text-title-lg"
              style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}
            >
              favorite
            </span>
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setConfirmRemoveGem((v) => !v)}
              aria-label={`Remove ${gem.stockId} from stock`}
              title="Remove Stock"
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors ${
                confirmRemoveGem
                  ? 'border-light-error bg-light-error text-white'
                  : 'border-light-error/40 bg-light-surface text-light-error hover:bg-light-error-container/20'
              }`}
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                delete_outline
              </span>
            </button>
          )}
        </div>
      </header>

      {isAdmin && confirmRemoveGem && (
        <div
          role="alertdialog"
          aria-label="Confirm gemstone removal"
          className="mx-page-margin mt-3 rounded-md border border-light-error/40 bg-light-error-container/20 px-3 py-2.5 flex items-center justify-between gap-2"
        >
          <span className="font-body text-label-sm text-light-on-surface">
            Remove <strong className="font-mono">{gem.stockId}</strong> from live inventory?
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setConfirmRemoveGem(false);
                removeStockItem({
                  category: 'gems',
                  id: gem.id,
                  stockId: gem.stockId,
                });
                goBack('gems-inventory');
              }}
              className="px-2.5 py-1 rounded bg-light-error text-white font-label text-label-sm"
            >
              Confirm Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirmRemoveGem(false)}
              className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {/* Media Viewer */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface overflow-hidden flex flex-col">
          <div className="relative w-full h-72 bg-light-surface-bright overflow-hidden flex items-center justify-center">
            {mediaTab === 'cert' && isBuyer && !perm.showCertificates ? (
              <div className="w-full h-full bg-light-surface-container-low p-6 flex flex-col items-center justify-center text-center gap-2">
                <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
                  lock
                </span>
                <p className="font-title text-title-sm text-light-on-surface">
                  Origin Certificate Restricted
                </p>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Admin has restricted certificate &amp; PDF access for your account.
                </p>
              </div>
            ) : mediaTab !== 'cert' && isBuyer && !perm.showMedia ? (
              <div className="w-full h-full bg-light-surface-container-low p-6 flex flex-col items-center justify-center text-center gap-2">
                <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
                  hide_image
                </span>
                <p className="font-title text-title-sm text-light-on-surface">
                  Photos &amp; 360° Media Hidden
                </p>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Media viewing is disabled by Admin for this account.
                </p>
              </div>
            ) : mediaTab === 'cert' ? (
              isDirectImageUrl(gem.certUrl) ? (
                <div className="relative w-full h-full bg-white">
                  <a
                    href={directCertUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full h-full"
                  >
                    <img
                      src={gem.certUrl}
                      alt={`${gem.lab} #${gem.certNumber} certificate`}
                      className="w-full h-full object-contain"
                    />
                  </a>
                  <a
                    href={directCertPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    <span>Open {gem.lab} PDF</span>
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                </div>
              ) : isDirectPdfUrl(gem.certUrl) ? (
                <div className="relative w-full h-full bg-white">
                  <iframe
                    src={directCertPdfUrl}
                    title={`${gem.lab} #${gem.certNumber} certificate PDF`}
                    className="w-full h-full border-0 bg-white"
                  />
                  <a
                    href={directCertPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm shadow-sm"
                  >
                    <span>Open {gem.lab} PDF</span>
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                </div>
              ) : (
                <div className="w-full h-full bg-light-surface-container-low p-4 flex flex-col justify-between">
                  <a
                    href={directCertPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col gap-2.5 flex-1 justify-center group"
                  >
                    <div className="flex items-center justify-between border-b border-light-outline-variant pb-2">
                      <span className="font-title text-title-md text-light-primary group-hover:underline">
                        {gem.lab} Origin Report
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        #{gem.certNumber}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 font-mono text-mono-sm text-light-on-surface tabular-nums">
                      <div>Variety: {gem.variety}</div>
                      <div>Weight: {gem.carat.toFixed(2)} ct</div>
                      <div>Origin: {gem.origin}</div>
                      <div>Treatment: {gem.treatment}</div>
                      <div>Color: {gem.colorTone}</div>
                      <div>Shape: {gem.cutShape}</div>
                    </div>
                  </a>
                  <div className="flex items-center gap-2 pt-2">
                    <a
                      href={directCertPdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                    >
                      <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                        picture_as_pdf
                      </span>
                      <span>Open {gem.lab} Direct PDF</span>
                    </a>
                    <a
                      href={directCertUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-primary font-label text-label-sm hover:bg-light-surface-container"
                    >
                      <span>{gem.lab} Verify</span>
                      <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                  </div>
                </div>
              )
            ) : mediaTab === 'video' && gem.videoUrl ? (
              <div className="relative w-full h-full bg-black">
                {isDirectVideoUrl(gem.videoUrl) ? (
                  <video
                    src={gem.videoUrl}
                    poster={gem.image}
                    autoPlay
                    loop
                    muted
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <iframe
                    src={gem.videoUrl}
                    title={`${title} 360 degree view`}
                    className="w-full h-full border-0 bg-white"
                    allow="autoplay; fullscreen"
                  />
                )}
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {gem.lab} #{gem.certNumber}
                </span>
              </div>
            ) : mediaTab === 'video' ? (
              <div className="relative w-full h-full bg-white flex items-center justify-center overflow-hidden">
                <div
                  className={`w-full h-full flex items-center justify-center ${
                    isPlaying360 ? '' : 'transition-transform duration-150'
                  }`}
                  style={{ transform: `rotate(${angleDeg}deg) scale(1.06)` }}
                >
                  <AssetImage src={gem.image} alt={`${title} 360 view`} className="w-full h-full object-contain" />
                </div>
                <div className="absolute bottom-2.5 left-3 right-3 rounded-full border border-light-outline-variant bg-light-surface/90 backdrop-blur-sm px-2.5 py-1 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying360((v) => !v)}
                    aria-label={isPlaying360 ? 'Pause 360 rotation' : 'Play 360 rotation'}
                    className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-light-outline-variant bg-light-surface text-light-primary shrink-0"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      {isPlaying360 ? 'pause' : 'play_arrow'}
                    </span>
                  </button>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={angleDeg}
                    onChange={(e) => {
                      setIsPlaying360(false);
                      setAngleDeg(Number(e.target.value));
                    }}
                    aria-label="Rotate 360 view"
                    className="w-full accent-light-primary"
                  />
                  <span className="font-mono text-[10px] text-light-on-surface-variant w-8 text-right tabular-nums">
                    {angleDeg}°
                  </span>
                </div>
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {gem.lab} #{gem.certNumber}
                </span>
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-sm bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                  360° HD
                </span>
              </div>
            ) : (
              <div className="relative w-full h-full bg-white">
                <AssetImage src={gem.image} alt={title} className="w-full h-full object-cover" />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {gem.lab} #{gem.certNumber}
                </span>
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-sm bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                  HD Photo
                </span>
              </div>
            )}
          </div>
          <div className="grid grid-cols-3 border-t border-light-surface-container bg-light-surface-container-low p-1 gap-1">
            {[
              { id: 'photo' as const, label: 'Photo' },
              { id: 'video' as const, label: '360° Video' },
              { id: 'cert' as const, label: `${gem.lab} Cert` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setMediaTab(tab.id)}
                className={`py-1.5 rounded font-label text-label-md ${
                  mediaTab === tab.id
                    ? 'bg-light-surface text-light-primary border border-light-outline-variant'
                    : 'text-light-on-surface-variant'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </section>

        {/* Title & Pricing */}
        <section className="flex flex-col gap-gutter-sm border-b border-light-surface-container pb-4">
          <div className="flex items-start justify-between gap-gutter-sm">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">
              {title}
            </h1>
            <span className="shrink-0 px-2 py-0.5 rounded-sm bg-emerald-50 text-emerald-700 border border-emerald-200 font-label text-label-sm">
              {gem.status}
            </span>
          </div>
          {(!isBuyer || perm.showSpecs) && (
            <p className="font-body text-body-md text-light-on-surface-variant">
              {gem.origin} · {gem.treatment} · {gem.cutShape}
            </p>
          )}
          <div className="flex items-baseline justify-between pt-2">
            {!isBuyer || perm.showPrice ? (
              <>
                <div className="flex items-baseline gap-gutter-sm">
                  <span className="font-mono text-display-lg-mobile text-light-on-surface tabular-nums">
                    {formatMoney(gemTotalPrice, currency)}
                  </span>
                  <span className="font-label text-label-md text-light-primary">
                    {!isBuyer || perm.showLocation ? gem.location : 'Trade'} Vault
                  </span>
                </div>
                <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
                  {formatMoney(gemPricePerCarat, currency)}/ct
                </span>
              </>
            ) : (
              <>
                <span className="font-label text-label-lg text-light-primary">Price on Request</span>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  {!isBuyer || perm.showLocation ? gem.location : 'Trade'} Vault
                </span>
              </>
            )}
          </div>
        </section>

        {/* Specifications */}
        {!isBuyer || perm.showSpecs ? (
          <section className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">{t('Specifications')}</h2>
            <div className="grid grid-cols-2 gap-gutter-sm">
              {[
                { label: 'Origin', val: gem.origin },
                { label: 'Treatment', val: gem.treatment },
                { label: 'Measurements', val: gem.measurements },
                { label: 'Cut / Shape', val: gem.cutShape },
                { label: 'Color / Saturation', val: gem.colorTone },
                { label: 'Transparency', val: gem.transparency },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-0.5"
                >
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {s.label}
                  </span>
                  <span className="font-mono text-mono-sm text-light-on-surface">{s.val}</span>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex items-center gap-2.5">
            <span className="material-symbols-outlined text-title-md text-light-outline" aria-hidden="true">
              visibility_off
            </span>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              Gemstone specifications restricted by Admin for your account.
            </p>
          </section>
        )}

        {/* Make an Offer (Buyers only) */}
        {canTrade && (
          <section
            id="make-offer-section"
            className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">{t('Make an Offer')}</h2>
              {(!isBuyer || perm.showPrice) && (
                <span className="font-label text-label-sm text-light-primary tabular-nums">
                  List: {formatMoney(gemTotalPrice, currency)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
              {[
                { label: `-5% ($${p5.toLocaleString()})`, val: p5 },
                { label: `-10% ($${p10.toLocaleString()})`, val: p10 },
                { label: `-15% ($${p15.toLocaleString()})`, val: p15 },
              ].map((p) => (
                <button
                  key={p.val}
                  type="button"
                  onClick={() => setOfferAmount(String(p.val))}
                  className={`shrink-0 px-2.5 py-1 rounded-full border font-mono text-mono-sm tabular-nums ${
                    Number(offerAmount) === p.val
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-gutter-sm">
              <label className="flex-1 flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 focus-within:border-light-primary">
                <span className="font-mono text-mono-md text-light-on-surface-variant">$</span>
                <input
                  type="number"
                  value={offerAmount}
                  onChange={(e) => {
                    setOfferAmount(e.target.value);
                    setOfferSubmitted(false);
                  }}
                  className="w-full bg-transparent border-0 p-0 font-mono text-mono-md text-light-on-surface tabular-nums focus:outline-none"
                />
              </label>
              <button
                type="button"
                onClick={handleOfferSubmit}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
              >
                {offerSubmitted ? 'Offer Sent' : t('Submit Offer')}
              </button>
            </div>
          </section>
        )}

        {/* Lab Cert Card */}
        {!isBuyer || perm.showCertificates ? (
          <div className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex items-center justify-between gap-gutter-sm hover:border-light-primary transition-colors">
            <a
              href={directCertPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-w-0 flex items-center gap-gutter-md"
            >
              <div className="w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-title-lg">verified</span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-title-md text-light-on-surface tabular-nums">
                  {gem.lab} #{gem.certNumber}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Origin Report · Direct PDF Link
                </span>
              </div>
            </a>
            <div className="flex items-center gap-1.5 shrink-0">
              <a
                href={directCertPdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
              >
                <span>{t('Open PDF')}</span>
                <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                  picture_as_pdf
                </span>
              </a>
              {!isDirectPdfUrl(gem.certUrl) && (
                <a
                  href={directCertUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Verify ${gem.lab} report #${gem.certNumber}`}
                  className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface text-light-primary hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    open_in_new
                  </span>
                </a>
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex items-center gap-2.5">
            <span className="material-symbols-outlined text-title-md text-light-outline" aria-hidden="true">
              lock
            </span>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              Lab certificate &amp; PDF download hidden by Admin for your account.
            </p>
          </div>
        )}
      </main>

      {canTrade && (
        <div className="fixed bottom-14 left-0 right-0 z-20 max-w-md mx-auto bg-light-surface border-t border-light-outline-variant px-page-margin py-2.5 grid grid-cols-3 gap-gutter-sm">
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
            className={`inline-flex items-center justify-center px-3 py-2.5 rounded border font-label text-label-md ${
              hold
                ? 'border-light-primary text-light-primary bg-light-secondary-container/40'
                : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
            }`}
          >
            {hold ? `On Hold (${hold.duration})` : t('Hold')}
          </button>
          <a
            href="#make-offer-section"
            className="inline-flex items-center justify-center px-3 py-2.5 rounded border border-light-primary bg-light-surface text-light-primary font-label text-label-md hover:bg-light-surface-container-low"
          >
            {t('Offer')}
          </a>
          <button
            type="button"
            onClick={() =>
              toggleMemoRequest({
                itemId: gem.id,
                category: 'gem',
                stockId: gem.stockId,
                title,
                subtitle: `${gem.lab} #${gem.certNumber} · ${gem.origin}`,
                location: !isBuyer || perm.showLocation ? gem.location : 'Trade Vault',
                totalPrice: gemTotalPrice,
                image: gem.image,
              })
            }
            className={`inline-flex items-center justify-center px-3 py-2.5 rounded font-label text-label-md ${
              memo
                ? 'bg-light-secondary-container text-light-on-secondary-container'
                : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
            }`}
          >
            {memo ? 'Memo Req' : t('Memo')}
          </button>
        </div>
      )}

      <BottomNav variant="4-tab-inventory" searchTarget="gems-search-criteria" />
    </div>
  );
};
