import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import {
  ALL_DIAMOND_COLORS,
  isRoundShape,
  lookupRapaportUsdPerCarat,
  normalizeClarity,
  RAP_CLARITY_ORDER,
} from '../utils/rapaportParser';
import { extractFancyParts } from '../utils/fancyColor';
import { DIAMOND_SHAPES } from '../data/shapes';

import { DiamondItem } from '../types';

const FANCY_CALC_SHAPES: string[] = Array.from(
  new Set([
    ...DIAMOND_SHAPES.filter((s) => !isRoundShape(s.name)).map((s) => s.name),
    'Cushion',
  ])
);

export const DiamondDetailScreen: React.FC = () => {
  const { diamonds, selectedDiamondId, goBack } = useApp();
  const stone = diamonds.find((d) => d.id === selectedDiamondId) || diamonds[0];
  if (!stone) {
    return (
      <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
        <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin py-3 flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => goBack('diamond-inventory')}
            aria-label="Back to diamond inventory"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="font-title text-title-sm text-light-on-surface">Stone Removed</span>
        </header>
        <main className="flex-1 px-page-margin py-12 flex flex-col items-center justify-center text-center gap-3">
          <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
            inventory_2
          </span>
          <p className="font-title text-title-md text-light-on-surface">
            No diamonds available in inventory
          </p>
          <button
            type="button"
            onClick={() => goBack('diamond-inventory')}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
          >
            Back to Inventory
          </button>
        </main>
        <BottomNav variant="4-tab-inventory" searchTarget="diamond-search-criteria" />
      </div>
    );
  }
  return <DiamondDetailContent stone={stone} />;
};

const DiamondDetailContent: React.FC<{ stone: DiamondItem }> = ({ stone }) => {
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
    rapaportRoundSheet,
    rapaportPearSheet,
    getBuyerDiamondPricing,
    updateDiamondRapPct,
    removeStockItem,
    activeBuyerFeedPermission,
    adminMasterStock,
  } = useApp();
  const isAdmin = userRole === 'admin';
  const isBuyer = userRole === 'buyer';
  const perm = activeBuyerFeedPermission;
  const canTrade = !isAdmin && (!isBuyer || perm.allowTradeActions);
  const [confirmRemoveStone, setConfirmRemoveStone] = useState(false);

  const isFancyStone = extractFancyParts(stone).isFancy;
  const stonePricing = getBuyerDiamondPricing(stone);
  const [mediaTab, setMediaTab] = useState<'photo' | 'video' | 'cert'>('video');
  const [angleDeg, setAngleDeg] = useState(0);
  const [isPlaying360, setIsPlaying360] = useState(true);

  const p1 = Math.round(stonePricing.totalPrice * 0.986);
  const p2 = Math.round(stonePricing.totalPrice * 0.972);
  const p3 = Math.round(stonePricing.totalPrice * 0.945);
  const [offerAmount, setOfferAmount] = useState<string>(String(p2));
  const [offerSubmitted, setOfferSubmitted] = useState(false);

  // Live Rapaport Price Calculator state
  const [calcOpen, setCalcOpen] = useState(false);
  const calcDrawerRef = useRef<HTMLElement | null>(null);
  const offerInputRef = useRef<HTMLInputElement | null>(null);

  const getStoneCalcDefaults = (d: typeof stone, priced: typeof stonePricing) => {
    const rawColor = d.color.trim().toUpperCase().charAt(0);
    const color = (ALL_DIAMOND_COLORS as readonly string[]).includes(rawColor) ? rawColor : 'D';
    const clarity = normalizeClarity(d.clarity);
    const shape = isRoundShape(d.shape)
      ? 'Round'
      : (FANCY_CALC_SHAPES as readonly string[]).find(
          (s) => s.toLowerCase() === d.shape.trim().toLowerCase()
        ) || d.shape;
    const isRound = isRoundShape(shape);
    const sheet = isRound ? rapaportRoundSheet : rapaportPearSheet;
    const rapUsd =
      d.rapListPrice && d.rapListPrice > 0
        ? d.rapListPrice
        : lookupRapaportUsdPerCarat(
            d.carat,
            color,
            clarity,
            isRound ? 'round' : 'pear',
            sheet?.entries
          );
    const disc = priced.rapPct ?? -28;
    const netPerCt = priced.pricePerCarat || Math.max(0, Math.round(rapUsd * (1 + disc / 100)));
    const totalUsd = priced.totalPrice || Math.max(0, Math.round(netPerCt * d.carat));
    return {
      carat: d.carat.toFixed(2),
      shape,
      color,
      clarity,
      disc: disc.toFixed(2),
      net: String(netPerCt),
      total: String(totalUsd),
    };
  };

  const initialCalc = getStoneCalcDefaults(stone, stonePricing);
  const [calcCarat, setCalcCarat] = useState<string>(initialCalc.carat);
  const [calcShape, setCalcShape] = useState<string>(initialCalc.shape);
  const [calcColor, setCalcColor] = useState<string>(initialCalc.color);
  const [calcClarity, setCalcClarity] = useState<string>(initialCalc.clarity);
  const [calcDisc, setCalcDisc] = useState<string>(initialCalc.disc);
  const [calcNet, setCalcNet] = useState<string>(initialCalc.net);
  const [calcTotal, setCalcTotal] = useState<string>(initialCalc.total);
  const [detailRapPct, setDetailRapPct] = useState<string>(initialCalc.disc);

  useEffect(() => {
    setOfferAmount(String(Math.round(stonePricing.totalPrice * 0.972)));
    setOfferSubmitted(false);
    setCalcOpen(false);
    setMediaTab('video');
    setAngleDeg(0);
    setIsPlaying360(true);
    const next = getStoneCalcDefaults(stone, stonePricing);
    setCalcCarat(next.carat);
    setCalcShape(next.shape);
    setCalcColor(next.color);
    setCalcClarity(next.clarity);
    setCalcDisc(next.disc);
    setCalcNet(next.net);
    setCalcTotal(next.total);
    setDetailRapPct(next.disc);
  }, [
    stone.id,
    stone.origin,
    stonePricing.totalPrice,
    stonePricing.rapPct,
    stonePricing.markupPct,
    stone.rapListPrice,
    rapaportRoundSheet,
    rapaportPearSheet,
  ]);

  useEffect(() => {
    if (mediaTab !== 'video' || stone.videoUrl || !isPlaying360) return;
    const timer = window.setInterval(() => {
      setAngleDeg((prev) => (prev + 2) % 360);
    }, 35);
    return () => window.clearInterval(timer);
  }, [mediaTab, stone.videoUrl, isPlaying360]);

  const computeCalcRap = (
    caratStr: string,
    shapeVal: string,
    colorVal: string,
    clarityVal: string
  ) => {
    const caratNum = Math.max(0.01, parseFloat(caratStr) || stone.carat || 1.0);
    const isRound = isRoundShape(shapeVal);
    const activeSheet = isRound ? rapaportRoundSheet : rapaportPearSheet;
    const rapUsd = lookupRapaportUsdPerCarat(
      caratNum,
      colorVal,
      clarityVal,
      isRound ? 'round' : 'pear',
      activeSheet?.entries
    );
    const listTotalUsd = Math.round(rapUsd * caratNum);
    return { caratNum, rapUsd, listTotalUsd };
  };

  const { rapUsd: calcRapUsd, listTotalUsd: calcListTotalUsd } = computeCalcRap(
    calcCarat,
    calcShape,
    calcColor,
    calcClarity
  );

  const syncFromRapAndDisc = (
    nextCarat: string,
    nextShape: string,
    nextColor: string,
    nextClarity: string,
    nextDisc: string
  ) => {
    const { caratNum, rapUsd } = computeCalcRap(nextCarat, nextShape, nextColor, nextClarity);
    const discNum = parseFloat(nextDisc);
    const safeDisc = Number.isFinite(discNum) ? discNum : 0;
    const netPerCt = Math.max(0, Math.round(rapUsd * (1 + safeDisc / 100)));
    const totalUsd = Math.max(0, Math.round(netPerCt * caratNum));
    setCalcNet(String(netPerCt));
    setCalcTotal(String(totalUsd));
  };

  const handleCalcNetChange = (val: string) => {
    setCalcNet(val);
    const { caratNum, rapUsd } = computeCalcRap(calcCarat, calcShape, calcColor, calcClarity);
    const netPerCt = Math.max(0, parseFloat(val) || 0);
    const totalUsd = Math.round(netPerCt * caratNum);
    const disc = rapUsd > 0 ? (netPerCt / rapUsd - 1) * 100 : 0;
    setCalcTotal(String(totalUsd));
    setCalcDisc(disc.toFixed(2));
  };

  const handleCalcTotalChange = (val: string) => {
    setCalcTotal(val);
    const { caratNum, rapUsd } = computeCalcRap(calcCarat, calcShape, calcColor, calcClarity);
    const totalUsd = Math.max(0, parseFloat(val) || 0);
    const netPerCt = caratNum > 0 ? Math.round(totalUsd / caratNum) : 0;
    const disc = rapUsd > 0 ? (netPerCt / rapUsd - 1) * 100 : 0;
    setCalcNet(String(netPerCt));
    setCalcDisc(disc.toFixed(2));
  };

  const handleStepRap = (delta: number) => {
    const current = parseFloat(calcDisc) || 0;
    const next = Math.min(100, Math.max(-99.5, current + delta));
    const nextStr = next.toFixed(2);
    setCalcDisc(nextStr);
    syncFromRapAndDisc(calcCarat, calcShape, calcColor, calcClarity, nextStr);
  };

  const handleResetCalc = () => {
    const next = getStoneCalcDefaults(stone, stonePricing);
    setCalcCarat(next.carat);
    setCalcShape(next.shape);
    setCalcColor(next.color);
    setCalcClarity(next.clarity);
    setCalcDisc(next.disc);
    setCalcNet(next.net);
    setCalcTotal(next.total);
  };

  const handleUseCalcInOffer = () => {
    const totalVal = Math.max(0, Math.round(parseFloat(calcTotal) || 0));
    if (!isAdmin) {
      setOfferAmount(String(totalVal));
      setOfferSubmitted(false);
      showToast(`Applied $${totalVal.toLocaleString('en-US')} to Make an Offer`);
      window.setTimeout(() => {
        offerInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        offerInputRef.current?.focus();
      }, 60);
    } else {
      navigator.clipboard?.writeText(String(totalVal)).catch(() => {});
      showToast(`Calculated total $${totalVal.toLocaleString('en-US')} USD`);
    }
  };

  const isSaved = watchlistIds.includes(stone.id);
  const hold = activeHolds.find((h) => h.itemId === stone.id);
  const memo = memos.find((m) => m.itemId === stone.id);
  const inBag = bagIds.includes(stone.id);
  const title = `${stone.carat.toFixed(2)} ct ${stone.shape} · ${stone.color} ${stone.clarity}`;
  const directCertUrl = getDirectCertUrl(stone.lab, stone.certNumber, stone.certUrl);
  const directCertPdfUrl = useMemo(
    () =>
      getDirectCertPdfUrl({
        lab: stone.lab,
        certNumber: stone.certNumber,
        stockId: stone.stockId,
        title,
        subtitle: `${stone.origin} Diamond | ${stone.location} Vault`,
        certUrl: stone.certUrl,
        specs: [
          ['Shape', stone.shape],
          ['Carat Weight', `${stone.carat.toFixed(2)} ct`],
          ['Color Grade', stone.color],
          ['Clarity Grade', stone.clarity],
          ['Cut / Polish / Sym', `${stone.cut} / ${stone.polish} / ${stone.symmetry}`],
          ['Fluorescence', stone.fluorescence],
          ['Measurements', stone.measurements],
          ['Depth / Table', `${stone.depthPct}% / ${stone.tablePct}%`],
          ['Crown Angle / Height', `${stone.crownAngle} deg / ${stone.crownHeight}%`],
          ['Pavilion Angle / Depth', `${stone.pavilionAngle} deg / ${stone.pavilionDepth}%`],
          ['Girdle / Culet', `${stone.girdle} / ${stone.culet}`],
          ['Shade / Milky / BGM', `${stone.shade || 'None'} / ${stone.milky || 'None'} / ${stone.bgm ? 'BGM' : 'No BGM'}`],
          ['Eye Clean', stone.eyeClean ? 'Yes' : 'No'],
        ],
      }),
    [stone, title]
  );
  const stoneRapListUsd = isFancyStone
    ? 0
    : stone.rapListPrice ||
      lookupRapaportUsdPerCarat(
        stone.carat,
        stone.color,
        stone.clarity,
        isRoundShape(stone.shape) ? 'round' : 'pear',
        (isRoundShape(stone.shape) ? rapaportRoundSheet : rapaportPearSheet)?.entries
      );

  const handleOfferSubmit = () => {
    const num = Number(offerAmount);
    if (!Number.isFinite(num) || num <= 0) return;
    submitOffer({
      itemId: stone.id,
      category: 'diamond',
      stockId: stone.stockId,
      title,
      subtitle: `${stone.lab} #${stone.certNumber} · ${stone.location}`,
      listPrice: stonePricing.totalPrice,
      offerPrice: num,
      rapDeltaLabel:
        isFancyStone || stonePricing.rapPct === undefined
          ? `$${Math.round(num / Math.max(0.01, stone.carat)).toLocaleString('en-US')}/ct`
          : `${Number((stonePricing.rapPct - 2).toFixed(2))}% Rap`,
    });
    setOfferSubmitted(true);
  };

  return (
    <div className={`min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col ${isAdmin ? 'pb-24' : 'pb-36'}`}>
      {/* Contextual Detail Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin py-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => goBack('diamond-inventory')}
            aria-label="Back to diamond inventory"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div className="flex flex-col">
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {stone.stockId}
            </span>
            <span className="font-label text-label-sm text-light-primary">
              {stone.status} · {!isBuyer || perm.showLocation ? stone.location : 'Trade Vault'}
            </span>
            {isAdmin && (() => {
              const master = adminMasterStock.find(
                (m) => m.stockId.trim().toLowerCase() === stone.stockId.trim().toLowerCase()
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
              onClick={() => toggleBagItem(stone.id)}
              aria-label={inBag ? 'Remove from bag' : 'Add to bag'}
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full border bg-light-surface transition-colors ${
                inBag
                  ? 'border-light-primary text-light-primary'
                  : 'border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
              }`}
            >
              <span className="material-symbols-outlined text-title-lg">
                {inBag ? 'shopping_bag' : 'add_shopping_cart'}
              </span>
            </button>
          )}
          <button
            type="button"
            onClick={() => showToast(`Copied specification link for ${stone.stockId}`)}
            aria-label="Share diamond specifications"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg">share</span>
          </button>
          <button
            type="button"
            onClick={() => toggleWatchlist(stone.id)}
            aria-label="Save to watchlist"
            aria-pressed={isSaved}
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
              onClick={() => setConfirmRemoveStone((v) => !v)}
              aria-label={`Remove ${stone.stockId} from stock`}
              title="Remove Stock"
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors ${
                confirmRemoveStone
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

      {isAdmin && confirmRemoveStone && (
        <div
          role="alertdialog"
          aria-label="Confirm stock removal"
          className="mx-page-margin mt-3 rounded-md border border-light-error/40 bg-light-error-container/20 px-3 py-2.5 flex items-center justify-between gap-2"
        >
          <span className="font-body text-label-sm text-light-on-surface">
            Remove <strong className="font-mono">{stone.stockId}</strong> from live inventory?
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setConfirmRemoveStone(false);
                removeStockItem({
                  category: 'diamonds',
                  id: stone.id,
                  stockId: stone.stockId,
                });
                goBack('diamond-inventory');
              }}
              className="px-2.5 py-1 rounded bg-light-error text-white font-label text-label-sm"
            >
              Confirm Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirmRemoveStone(false)}
              className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {/* 360° / HD Stone Viewer */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface overflow-hidden flex flex-col">
          <div className="relative w-full h-72 bg-light-surface-bright overflow-hidden flex items-center justify-center">
            {mediaTab === 'cert' && isBuyer && !perm.showCertificates ? (
              <div className="w-full h-full bg-light-surface-container-low p-6 flex flex-col items-center justify-center text-center gap-2">
                <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
                  lock
                </span>
                <p className="font-title text-title-sm text-light-on-surface">
                  Lab Certificate Restricted
                </p>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Admin has restricted certificate &amp; PDF visibility for your account.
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
              isDirectImageUrl(stone.certUrl) ? (
                <div className="relative w-full h-full bg-white">
                  <a
                    href={directCertUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full h-full"
                  >
                    <img
                      src={stone.certUrl}
                      alt={`${stone.lab} #${stone.certNumber} certificate`}
                      className="w-full h-full object-contain"
                    />
                  </a>
                  <a
                    href={directCertPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    <span>Open {stone.lab} PDF</span>
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                </div>
              ) : isDirectPdfUrl(stone.certUrl) ? (
                <div className="relative w-full h-full bg-white">
                  <iframe
                    src={directCertPdfUrl}
                    title={`${stone.lab} #${stone.certNumber} certificate PDF`}
                    className="w-full h-full border-0 bg-white"
                  />
                  <a
                    href={directCertPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm shadow-sm"
                  >
                    <span>Open {stone.lab} PDF</span>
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
                        {stone.lab} Diamond Grading Report
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        #{stone.certNumber}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 font-mono text-mono-sm text-light-on-surface tabular-nums">
                      <div>Shape: {stone.shape}</div>
                      <div>Carat: {stone.carat.toFixed(2)} ct</div>
                      <div>Color: {stone.color}</div>
                      <div>Clarity: {stone.clarity}</div>
                      <div>Cut / Pol / Sym: {stone.cut}-{stone.polish}-{stone.symmetry}</div>
                      <div>Fluor: {stone.fluorescence}</div>
                      <div>Depth / Table: {stone.depthPct}% / {stone.tablePct}%</div>
                      <div>Location: {!isBuyer || perm.showLocation ? stone.location : 'Trade Vault'}</div>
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
                      <span>Open {stone.lab} Direct PDF</span>
                    </a>
                    <a
                      href={directCertUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-primary font-label text-label-sm hover:bg-light-surface-container"
                    >
                      <span>{stone.lab} Verify</span>
                      <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                  </div>
                </div>
              )
            ) : mediaTab === 'video' && stone.videoUrl ? (
              <div className="relative w-full h-full bg-black">
                {isDirectVideoUrl(stone.videoUrl) ? (
                  <video
                    src={stone.videoUrl}
                    poster={stone.image}
                    autoPlay
                    loop
                    muted
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <iframe
                    src={stone.videoUrl}
                    title={`${title} 360 degree view`}
                    className="w-full h-full border-0 bg-white"
                    allow="autoplay; fullscreen"
                  />
                )}
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {stone.lab} #{stone.certNumber}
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
                  <AssetImage
                    src={stone.image}
                    alt={`${title} 360 view`}
                    className="w-full h-full object-contain"
                  />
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
                  {stone.lab} #{stone.certNumber}
                </span>
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-sm bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                  360° HD
                </span>
              </div>
            ) : (
              <div className="relative w-full h-full bg-white">
                <AssetImage
                  src={stone.image}
                  alt={`${title} macro view`}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {stone.lab} #{stone.certNumber}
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
              { id: 'cert' as const, label: `${stone.lab} Cert` },
            ].map((tab) => {
              const active = mediaTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMediaTab(tab.id)}
                  className={`py-1.5 rounded font-label text-label-md transition-colors ${
                    active
                      ? 'bg-light-surface text-light-primary border border-light-outline-variant'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Title & Wholesale Pricing */}
        <section
          aria-label="Stone pricing summary"
          className="flex flex-col gap-gutter-sm border-b border-light-surface-container pb-4"
        >
          <div className="flex items-start justify-between gap-gutter-sm">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">
              {title}
            </h1>
            <span
              className={`shrink-0 px-2 py-0.5 rounded-sm border font-label text-label-sm ${
                stone.status === 'Available'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}
            >
              {stone.status}
            </span>
          </div>
          {(!isBuyer || perm.showSpecs) && (
            <p className="font-body text-body-md text-light-on-surface-variant">
              {stone.cut} Cut · {stone.polish} Polish · {stone.symmetry} Symmetry · {stone.fluorescence} Fluor
            </p>
          )}
          {!isBuyer || perm.showPrice ? (
            <>
              <div id="detail-pricing-block" className="flex items-center justify-between gap-2 pt-2">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  {!isFancyStone && (!isBuyer || perm.showRapAndCash) && (
                    <>
                      {stonePricing.rapPct !== undefined && (
                        <span className="font-mono text-title-md text-light-primary tabular-nums shrink-0">
                          {stonePricing.rapPct}%
                        </span>
                      )}
                      {stone.cashPct !== undefined && (
                        <span className="font-mono text-label-md text-emerald-700 tabular-nums shrink-0">
                          Cash {stone.cashPct}%
                        </span>
                      )}
                    </>
                  )}
                  <span className="font-mono text-title-md text-light-on-surface-variant tabular-nums shrink-0">
                    {formatMoney(stonePricing.pricePerCarat, currency)}/ct
                  </span>
                  <span className="font-mono text-headline-lg-mobile text-light-tertiary tabular-nums shrink-0">
                    {formatMoney(stonePricing.totalPrice, currency)}
                  </span>
                </div>
                {!isFancyStone && (!isBuyer || perm.showRapAndCash) && (
                  <button
                    type="button"
                    id="open-price-calc-btn"
                    aria-label="Open Rap Calculator"
                    aria-expanded={calcOpen}
                    title="Rap Calculator"
                    onClick={() => {
                      const opening = !calcOpen;
                      setCalcOpen(opening);
                      if (opening) {
                        window.setTimeout(() => {
                          calcDrawerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                        }, 40);
                      }
                    }}
                    className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors shrink-0 ${
                      calcOpen
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant bg-light-surface-container-low text-light-primary hover:bg-light-surface-container'
                    }`}
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      calculate
                    </span>
                  </button>
                )}
              </div>
              {!isFancyStone && (!isBuyer || perm.showRapAndCash) && stoneRapListUsd > 0 && (() => {
                const parsedPct = parseFloat(detailRapPct);
                const safePct = Number.isFinite(parsedPct)
                  ? Math.min(200, Math.max(-99.5, parsedPct))
                  : stonePricing.rapPct ?? 0;
                const previewPerCt = Math.max(1, Math.round(stoneRapListUsd * (1 + safePct / 100)));
                const previewTotal = Math.max(1, Math.round(previewPerCt * stone.carat));
                const originPresets =
                  stone.origin === 'Lab-Grown'
                    ? [-95, -90, -85, -80, -70]
                    : [-50, -40, -30, -20, -10];
                const isModified =
                  stonePricing.rapPct !== undefined &&
                  Math.abs(safePct - stonePricing.rapPct) >= 0.01;
                const applyPctPreview = (nextPct: number) => {
                  const clamped = Number(Math.min(200, Math.max(-99.5, nextPct)).toFixed(2));
                  const nextStr = String(clamped);
                  setDetailRapPct(nextStr);
                  setCalcDisc(clamped.toFixed(2));
                  syncFromRapAndDisc(calcCarat, calcShape, calcColor, calcClarity, clamped.toFixed(2));
                };
                return (
                  <div
                    id="white-rap-percentage-option"
                    className="mt-1 rounded-md border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-label-sm text-light-primary">
                        {stone.origin} White · Rap % Option
                      </span>
                      <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                        List ${stoneRapListUsd.toLocaleString('en-US')}/ct
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                      {originPresets.map((presetPct) => {
                        const active = Math.abs(safePct - presetPct) < 0.01;
                        return (
                          <button
                            key={presetPct}
                            type="button"
                            onClick={() => applyPctPreview(presetPct)}
                            className={`shrink-0 px-2.5 py-1 rounded border font-mono text-label-sm tabular-nums ${
                              active
                                ? 'border-light-primary bg-light-primary text-light-on-primary'
                                : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                            }`}
                          >
                            {presetPct > 0 ? `+${presetPct}` : presetPct}%
                          </button>
                        );
                      })}
                      {isModified && stonePricing.rapPct !== undefined && (
                        <button
                          type="button"
                          onClick={() => applyPctPreview(stonePricing.rapPct!)}
                          className="shrink-0 px-2 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-primary hover:bg-light-surface-container"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 focus-within:border-light-primary">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Rap %
                        </span>
                        <input
                          id="detail-white-rap-pct-input"
                          type="number"
                          step="0.5"
                          min="-99.5"
                          max="200"
                          aria-label={`${stone.origin} White Rap percentage`}
                          value={detailRapPct}
                          onChange={(e) => {
                            const val = e.target.value;
                            setDetailRapPct(val);
                            const num = parseFloat(val);
                            if (Number.isFinite(num)) {
                              setCalcDisc(num.toFixed(2));
                              syncFromRapAndDisc(
                                calcCarat,
                                calcShape,
                                calcColor,
                                calcClarity,
                                num.toFixed(2)
                              );
                            }
                          }}
                          className="w-16 text-right bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none"
                        />
                        <span className="font-label text-label-sm text-light-on-surface-variant">%</span>
                      </label>
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="text-right font-mono text-[12px] leading-tight tabular-nums">
                          <div className="text-light-on-surface-variant">
                            {formatMoney(previewPerCt, currency)}/ct
                          </div>
                          <div className="text-light-tertiary font-medium">
                            {formatMoney(previewTotal, currency)}
                          </div>
                        </div>
                        {isAdmin ? (
                          <button
                            type="button"
                            id="apply-detail-rap-pct-btn"
                            onClick={() => updateDiamondRapPct(stone.id, safePct)}
                            className="shrink-0 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                          >
                            Apply %
                          </button>
                        ) : canTrade ? (
                          <button
                            type="button"
                            id="use-detail-rap-pct-offer-btn"
                            onClick={() => {
                              setOfferAmount(String(previewTotal));
                              setOfferSubmitted(false);
                              showToast(
                                `Applied ${safePct > 0 ? `+${safePct}` : safePct}% (${formatMoney(previewTotal, currency)}) to Offer`
                              );
                              window.setTimeout(() => {
                                offerInputRef.current?.scrollIntoView({
                                  behavior: 'smooth',
                                  block: 'center',
                                });
                                offerInputRef.current?.focus();
                              }, 60);
                            }}
                            className="shrink-0 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                          >
                            Use %
                          </button>
                        ) : null}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </>
          ) : (
            <div className="pt-2 flex items-center justify-between gap-2">
              <span className="font-label text-label-lg text-light-primary">
                Price on Request
              </span>
              <span className="font-body text-[11px] text-light-on-surface-variant">
                Contact Trade Admin for quote
              </span>
            </div>
          )}
        </section>

        {/* Rap Calculator Drawer (Icon-only trigger; opens only when clicked) */}
        {calcOpen && !isFancyStone && (!isBuyer || (perm.showPrice && perm.showRapAndCash)) && (
          <section
            ref={calcDrawerRef}
            id="price-calc-drawer"
            aria-label="Rap Calculator"
            className="rounded-md border border-light-outline-variant bg-light-surface flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-light-outline-variant bg-light-surface-container-low">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-light-primary text-light-on-primary">
                  <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                    calculate
                  </span>
                </span>
                <h2 className="font-title text-title-md text-light-on-surface">Rap Calculator</h2>
              </div>
              <button
                type="button"
                id="close-price-calc-btn"
                aria-label="Close Rap Calculator"
                onClick={() => setCalcOpen(false)}
                className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container"
              >
                <span className="material-symbols-outlined text-title-sm" aria-hidden="true">
                  close
                </span>
              </button>
            </div>

            {/* Top: Your Diamond (Size, Shape, Color, Clarity) */}
            <div className="p-3 bg-light-surface-container-low/60 border-b border-light-outline-variant flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-title text-title-sm text-light-on-surface">Your Diamond</span>
                <span className="font-mono text-[11px] text-light-primary">
                  {isRoundShape(calcShape)
                    ? rapaportRoundSheet
                      ? `Round PDF (${rapaportRoundSheet.fileName})`
                      : 'Round Rap (US $)'
                    : rapaportPearSheet
                      ? `Pear PDF (${rapaportPearSheet.fileName})`
                      : 'Pear Rap (All Fancy · US $)'}
                </span>
              </div>
              <div className="grid grid-cols-12 gap-1.5 items-end">
                <div className="col-span-3 flex flex-col gap-1">
                  <label
                    htmlFor="buyer-calc-carat"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Size
                  </label>
                  <input
                    id="buyer-calc-carat"
                    type="number"
                    step="0.01"
                    min="0.01"
                    max="10.99"
                    value={calcCarat}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCalcCarat(val);
                      syncFromRapAndDisc(val, calcShape, calcColor, calcClarity, calcDisc);
                    }}
                    className="w-full h-11 rounded border border-light-outline-variant bg-light-surface px-1.5 text-center font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                  />
                </div>
                <div className="col-span-5 flex flex-col gap-1">
                  <label
                    htmlFor="buyer-calc-shape"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Shape
                  </label>
                  <select
                    id="buyer-calc-shape"
                    value={calcShape}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCalcShape(val);
                      syncFromRapAndDisc(calcCarat, val, calcColor, calcClarity, calcDisc);
                    }}
                    className="w-full h-11 rounded border border-light-outline-variant bg-light-surface px-1.5 text-center font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    <optgroup label="Round Rapaport">
                      <option value="Round">Round</option>
                    </optgroup>
                    <optgroup label="Pear Rapaport (All Non-Round)">
                      {FANCY_CALC_SHAPES.map((shapeOpt) => (
                        <option key={shapeOpt} value={shapeOpt}>
                          {shapeOpt}
                        </option>
                      ))}
                      {!isRoundShape(calcShape) &&
                        !(FANCY_CALC_SHAPES as readonly string[]).includes(calcShape) && (
                          <option value={calcShape}>{calcShape}</option>
                        )}
                    </optgroup>
                  </select>
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <label
                    htmlFor="buyer-calc-color"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Color
                  </label>
                  <select
                    id="buyer-calc-color"
                    value={calcColor}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCalcColor(val);
                      syncFromRapAndDisc(calcCarat, calcShape, val, calcClarity, calcDisc);
                    }}
                    className="w-full h-11 rounded border border-light-outline-variant bg-light-surface px-1 text-center font-mono text-mono-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    {ALL_DIAMOND_COLORS.map((colOpt) => (
                      <option key={colOpt} value={colOpt}>
                        {colOpt}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-span-2 flex flex-col gap-1">
                  <label
                    htmlFor="buyer-calc-clarity"
                    className="font-label text-label-sm text-light-on-surface-variant"
                  >
                    Clarity
                  </label>
                  <select
                    id="buyer-calc-clarity"
                    value={calcClarity}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCalcClarity(val);
                      syncFromRapAndDisc(calcCarat, calcShape, calcColor, val, calcDisc);
                    }}
                    className="w-full h-11 rounded border border-light-outline-variant bg-light-surface px-0.5 text-center font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                  >
                    {RAP_CLARITY_ORDER.map((clOpt) => (
                      <option key={clOpt} value={clOpt}>
                        {clOpt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Bottom Split: List Price (Left) | Your Price + Rap Stepper (Right) */}
            <div className="grid grid-cols-12 border-b border-light-outline-variant">
              <div className="col-span-4 bg-light-surface-container-low p-3 flex flex-col justify-between gap-3 border-r border-light-outline-variant">
                <div className="font-title text-title-sm text-light-on-surface">List Price</div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">$/CT</span>
                  <span
                    id="buyer-calc-rap"
                    className="font-mono text-title-md text-light-on-surface tabular-nums"
                  >
                    ${calcRapUsd.toLocaleString('en-US')}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    $TOTAL
                  </span>
                  <span
                    id="buyer-calc-list-total"
                    className="font-mono text-title-md text-light-on-surface tabular-nums"
                  >
                    ${calcListTotalUsd.toLocaleString('en-US')}
                  </span>
                </div>
              </div>

              <div className="col-span-8 bg-light-surface p-3 flex flex-col gap-2.5">
                <div className="font-title text-title-sm text-light-primary">Your Price</div>
                <div className="grid grid-cols-12 gap-2 items-stretch">
                  <div className="col-span-7 flex flex-col justify-between gap-2">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="buyer-calc-net-input"
                        className="font-label text-label-sm text-light-on-surface-variant"
                      >
                        $/CT
                      </label>
                      <input
                        id="buyer-calc-net-input"
                        type="number"
                        step="1"
                        min="0"
                        value={calcNet}
                        onChange={(e) => handleCalcNetChange(e.target.value)}
                        className="w-full h-9 rounded border border-light-outline-variant bg-light-surface px-2 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="buyer-calc-total-input"
                        className="font-label text-label-sm text-light-on-surface-variant"
                      >
                        $TOTAL
                      </label>
                      <input
                        id="buyer-calc-total-input"
                        type="number"
                        step="1"
                        min="0"
                        value={calcTotal}
                        onChange={(e) => handleCalcTotalChange(e.target.value)}
                        className="w-full h-9 rounded border border-light-outline-variant bg-light-surface px-2 font-mono text-mono-md text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="col-span-5 flex flex-col gap-1">
                    <label
                      htmlFor="buyer-calc-disc"
                      className="font-label text-label-sm text-light-on-surface-variant"
                    >
                      Rap
                    </label>
                    <div className="flex-1 flex flex-col rounded border border-light-outline-variant overflow-hidden">
                      <button
                        type="button"
                        id="buyer-calc-rap-plus"
                        aria-label="Increase Rap"
                        onClick={() => handleStepRap(1)}
                        className="h-8 bg-light-surface-container text-light-primary font-mono text-title-md hover:bg-light-surface-container-high flex items-center justify-center"
                      >
                        +
                      </button>
                      <input
                        id="buyer-calc-disc"
                        type="number"
                        step="0.5"
                        min="-99.5"
                        max="100"
                        value={calcDisc}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCalcDisc(val);
                          syncFromRapAndDisc(calcCarat, calcShape, calcColor, calcClarity, val);
                        }}
                        className="w-full flex-1 bg-light-surface px-1 py-1 text-center font-mono text-mono-md text-light-on-surface tabular-nums border-y border-light-outline-variant focus:border-light-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        id="buyer-calc-rap-minus"
                        aria-label="Decrease Rap"
                        onClick={() => handleStepRap(-1)}
                        className="h-8 bg-light-surface-container text-light-primary font-mono text-title-md hover:bg-light-surface-container-high flex items-center justify-center"
                      >
                        -
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-3 bg-light-surface flex items-center justify-between gap-2">
              <button
                type="button"
                id="buyer-calc-reset-btn"
                onClick={handleResetCalc}
                className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
              >
                Reset Stone
              </button>
              <button
                type="button"
                id="buyer-calc-offer-btn"
                onClick={handleUseCalcInOffer}
                className="flex-1 px-3 py-2 rounded bg-light-primary font-label text-label-md text-light-on-primary hover:bg-light-primary-container"
              >
                {isAdmin ? 'Copy Total USD' : 'Use Price in Offer'}
              </button>
            </div>
          </section>
        )}

        {/* Grading Specifications Grid */}
        {!isBuyer || perm.showSpecs ? (
          <>
            <section className="flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">{t('Specifications')}</h2>
              <div className="grid grid-cols-2 gap-gutter-sm">
                {[
                  ...(extractFancyParts(stone).isFancy
                    ? [
                        {
                          label: 'Fancy Color / Intensity',
                          val: `${extractFancyParts(stone).fancyColor || 'Yellow'} · ${extractFancyParts(stone).fancyIntensity || 'Fancy'}`,
                        },
                        {
                          label: 'Fancy Overtone',
                          val: extractFancyParts(stone).fancyOvertone || 'None',
                        },
                      ]
                    : []),
                  { label: 'Cut / Pol / Sym', val: `${stone.cut} / ${stone.polish} / ${stone.symmetry}` },
                  { label: 'Fluorescence', val: stone.fluorescence },
                  { label: 'Measurements', val: stone.measurements },
                  { label: 'Depth / Table', val: `${stone.depthPct}% / ${stone.tablePct}%` },
                  { label: 'Shade / Milky', val: `${stone.shade || 'None'} / ${stone.milky || 'None'}` },
                  {
                    label: 'BGM Status',
                    val: stone.bgm
                      ? `BGM (${[stone.shade && stone.shade !== 'None' ? stone.shade : '', stone.milky && stone.milky !== 'None' ? `${stone.milky} Milky` : ''].filter(Boolean).join(' · ') || 'Yes'})`
                      : 'No BGM',
                  },
                  { label: 'Girdle / Culet', val: `${stone.girdle} / ${stone.culet}` },
                  ...(isFancyStone
                    ? !isBuyer || perm.showPrice
                      ? [
                          {
                            label: 'Price / ct',
                            val: `${formatMoney(stonePricing.pricePerCarat, currency)}/ct`,
                          },
                          {
                            label: 'Total USD',
                            val: formatMoney(stonePricing.totalPrice, currency),
                          },
                        ]
                      : []
                    : !isBuyer || (perm.showPrice && perm.showRapAndCash)
                      ? [
                          {
                            label: 'Rap List (US $)',
                            val: `$${stoneRapListUsd.toLocaleString('en-US')}/ct`,
                          },
                          {
                            label: 'Rap % Discount',
                            val: stonePricing.rapPct !== undefined ? `${stonePricing.rapPct}%` : '—',
                          },
                          {
                            label: 'Cash %',
                            val: stone.cashPct !== undefined ? `${stone.cashPct}%` : '—',
                          },
                        ]
                      : []),
                  {
                    label: 'Origin / Vault',
                    val: `${stone.origin} · ${!isBuyer || perm.showLocation ? stone.location : 'Trade Vault'}`,
                  },
                ].map((spec) => (
                  <div
                    key={spec.label}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-0.5"
                  >
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {spec.label}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {spec.val}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Proportions & Angles */}
            <section className="flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                Proportions &amp; Angles
              </h2>
              <div className="grid grid-cols-2 gap-gutter-sm">
                {[
                  { label: 'Crown Angle', val: `${stone.crownAngle}°` },
                  { label: 'Crown Height', val: `${stone.crownHeight}%` },
                  { label: 'Pavilion Angle', val: `${stone.pavilionAngle}°` },
                  { label: 'Pavilion Depth', val: `${stone.pavilionDepth}%` },
                ].map((p) => (
                  <div
                    key={p.label}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-0.5"
                  >
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {p.label}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                      {p.val}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Inclusions & Eye Clean */}
            <section className="flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                Inclusions &amp; Shade
              </h2>
              <div className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding grid grid-cols-2 gap-y-2.5 gap-x-4">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface-variant">Black</span>
                  <span className="font-mono text-mono-sm text-light-on-surface">{stone.blackInclusion}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface-variant">White</span>
                  <span className="font-mono text-mono-sm text-light-on-surface">{stone.whiteInclusion}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface-variant">Open</span>
                  <span className="font-mono text-mono-sm text-light-on-surface">{stone.openInclusion}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-md text-light-on-surface-variant">Eye Clean</span>
                  <span className="font-mono text-mono-sm text-light-primary">
                    {stone.eyeClean ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </section>
          </>
        ) : (
          <section className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex items-center gap-2.5">
            <span className="material-symbols-outlined text-title-md text-light-outline" aria-hidden="true">
              visibility_off
            </span>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              Measurements, proportions, and inclusion details are restricted by Admin for your account.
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
                  List: {formatMoney(stonePricing.totalPrice, currency)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
              {(isFancyStone || stonePricing.rapPct === undefined
                ? [
                    {
                      label: `$${Math.round(p1 / Math.max(0.01, stone.carat)).toLocaleString()}/ct ($${p1.toLocaleString()})`,
                      val: p1,
                    },
                    {
                      label: `$${Math.round(p2 / Math.max(0.01, stone.carat)).toLocaleString()}/ct ($${p2.toLocaleString()})`,
                      val: p2,
                    },
                    {
                      label: `$${Math.round(p3 / Math.max(0.01, stone.carat)).toLocaleString()}/ct ($${p3.toLocaleString()})`,
                      val: p3,
                    },
                  ]
                : [
                    { label: `${Number((stonePricing.rapPct - 1).toFixed(2))}% ($${p1.toLocaleString()})`, val: p1 },
                    { label: `${Number((stonePricing.rapPct - 2).toFixed(2))}% ($${p2.toLocaleString()})`, val: p2 },
                    { label: `${Number((stonePricing.rapPct - 4).toFixed(2))}% ($${p3.toLocaleString()})`, val: p3 },
                  ]
              ).map((preset) => {
                const active = Number(offerAmount) === preset.val;
                return (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => setOfferAmount(String(preset.val))}
                    className={`shrink-0 px-2.5 py-1 rounded-full border font-mono text-mono-sm tabular-nums ${
                      active
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
            <div className="flex items-center gap-gutter-sm">
              <label className="flex-1 flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 focus-within:border-light-primary">
                <span className="font-mono text-mono-md text-light-on-surface-variant">$</span>
                <input
                  ref={offerInputRef}
                  id="offer-amount-input"
                  type="number"
                  value={offerAmount}
                  onChange={(e) => {
                    setOfferAmount(e.target.value);
                    setOfferSubmitted(false);
                  }}
                  aria-label="Offer amount in USD"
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

        {/* GIA Certificate Card */}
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
                  {stone.lab} #{stone.certNumber}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Diamond Dossier · Direct PDF Link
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
              {!isDirectPdfUrl(stone.certUrl) && (
                <a
                  href={directCertUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Verify ${stone.lab} report #${stone.certNumber}`}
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

      {/* Sticky Bottom Action Bar (Buyers only) */}
      {canTrade && (
        <div className="fixed bottom-14 left-0 right-0 z-20 max-w-md mx-auto bg-light-surface border-t border-light-outline-variant px-page-margin py-2.5 grid grid-cols-3 gap-gutter-sm">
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
                totalPrice: stonePricing.totalPrice,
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
                itemId: stone.id,
                category: 'diamond',
                stockId: stone.stockId,
                title,
                subtitle: `${stone.lab} #${stone.certNumber} · ${stone.cut} ${stone.polish} ${stone.symmetry}`,
                location: !isBuyer || perm.showLocation ? stone.location : 'Trade Vault',
                totalPrice: stonePricing.totalPrice,
                image: stone.image,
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

      <BottomNav variant="4-tab-inventory" searchTarget="diamond-search-criteria" />
    </div>
  );
};
