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

import { JewelleryItem } from '../types';

export const JewelleryDetailScreen: React.FC = () => {
  const { jewellery, selectedJewelleryId, goBack } = useApp();
  const piece = jewellery.find((j) => j.id === selectedJewelleryId) || jewellery[0];
  if (!piece) {
    return (
      <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
        <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin py-3 flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={() => goBack('jewellery-inventory')}
            aria-label="Back to jewellery inventory"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <span className="font-title text-title-sm text-light-on-surface">Piece Removed</span>
        </header>
        <main className="flex-1 px-page-margin py-12 flex flex-col items-center justify-center text-center gap-3">
          <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
            inventory_2
          </span>
          <p className="font-title text-title-md text-light-on-surface">
            No jewellery available in inventory
          </p>
          <button
            type="button"
            onClick={() => goBack('jewellery-inventory')}
            className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
          >
            Back to Inventory
          </button>
        </main>
        <BottomNav variant="4-tab-inventory" searchTarget="jewellery-search-criteria" />
      </div>
    );
  }
  return <JewelleryDetailContent piece={piece} />;
};

const JewelleryDetailContent: React.FC<{ piece: JewelleryItem }> = ({ piece }) => {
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
    updateJewelleryItemMedia,
    exportAdminStockCsv,
    adminMasterStock,
  } = useApp();
  const isAdmin = userRole === 'admin';
  const isBuyer = userRole === 'buyer';
  const perm = activeBuyerFeedPermission;
  const canTrade = !isAdmin && (!isBuyer || perm.allowTradeActions);
  const [confirmRemovePiece, setConfirmRemovePiece] = useState(false);

  const pieceTotalPrice = applyBuyerPrice(piece.totalPrice, 'jewellery', piece);
  const [mediaTab, setMediaTab] = useState<'photo' | 'video' | 'cert'>('photo');
  const [activePhotoIndex, setActivePhotoIndex] = useState<0 | 1 | 2>(0);
  const [angleDeg, setAngleDeg] = useState(0);
  const [isPlaying360, setIsPlaying360] = useState(true);

  // Admin inline 3-image / 1-video / certificate editor
  const [mediaEditorOpen, setMediaEditorOpen] = useState(false);
  const [draftImage1, setDraftImage1] = useState(piece.image || '');
  const [draftImage2, setDraftImage2] = useState(piece.image2 || '');
  const [draftImage3, setDraftImage3] = useState(piece.image3 || '');
  const [draftVideoUrl, setDraftVideoUrl] = useState(piece.videoUrl || '');
  const [draftCertUrl, setDraftCertUrl] = useState(piece.certUrl || '');
  const [draftCertNumber, setDraftCertNumber] = useState(piece.certNumber || '');
  const [draftHallmarkLab, setDraftHallmarkLab] = useState(piece.hallmarkLab || '');

  const p5 = Math.round(pieceTotalPrice * 0.95);
  const p10 = Math.round(pieceTotalPrice * 0.90);
  const p12 = Math.round(pieceTotalPrice * 0.88);
  const [offerAmount, setOfferAmount] = useState(String(p10));
  const [offerSubmitted, setOfferSubmitted] = useState(false);

  useEffect(() => {
    setOfferAmount(String(Math.round(pieceTotalPrice * 0.90)));
    setOfferSubmitted(false);
    setMediaTab('photo');
    setActivePhotoIndex(0);
    setAngleDeg(0);
    setIsPlaying360(true);
    setDraftImage1(piece.image || '');
    setDraftImage2(piece.image2 || '');
    setDraftImage3(piece.image3 || '');
    setDraftVideoUrl(piece.videoUrl || '');
    setDraftCertUrl(piece.certUrl || '');
    setDraftCertNumber(piece.certNumber || '');
    setDraftHallmarkLab(piece.hallmarkLab || '');
  }, [
    piece.id,
    pieceTotalPrice,
    piece.image,
    piece.image2,
    piece.image3,
    piece.videoUrl,
    piece.certUrl,
    piece.certNumber,
    piece.hallmarkLab,
  ]);

  useEffect(() => {
    if (mediaTab !== 'video' || piece.videoUrl || !isPlaying360) return;
    const timer = window.setInterval(() => {
      setAngleDeg((prev) => (prev + 2) % 360);
    }, 35);
    return () => window.clearInterval(timer);
  }, [mediaTab, piece.videoUrl, isPlaying360]);

  const photoSlots = [
    { index: 0 as const, label: 'Image 1', src: piece.image || '' },
    { index: 1 as const, label: 'Image 2', src: piece.image2 || '' },
    { index: 2 as const, label: 'Image 3', src: piece.image3 || '' },
  ];
  const uploadedPhotoCount = photoSlots.filter((p) => Boolean(p.src.trim())).length;
  const activePhotoSrc = photoSlots[activePhotoIndex]?.src || piece.image;

  const readFileAsDataUrl = (file: File, onDone: (dataUrl: string) => void) => {
    if (file.size > 4 * 1024 * 1024) {
      showToast('File exceeds 4 MB limit for PC local storage. Use a URL for larger videos.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onDone(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveMediaEditor = (e: React.FormEvent) => {
    e.preventDefault();
    updateJewelleryItemMedia(piece.id, {
      image: draftImage1,
      image2: draftImage2,
      image3: draftImage3,
      videoUrl: draftVideoUrl,
      certUrl: draftCertUrl,
      certNumber: draftCertNumber,
      hallmarkLab: draftHallmarkLab,
    });
    setMediaEditorOpen(false);
  };

  const isSaved = watchlistIds.includes(piece.id);
  const hold = activeHolds.find((h) => h.itemId === piece.id);
  const memo = memos.find((m) => m.itemId === piece.id);
  const inBag = bagIds.includes(piece.id);
  const labName = piece.hallmarkLab.split('·').pop()?.trim() || 'GIA';
  const directCertUrl = getDirectCertUrl(labName, piece.certNumber, piece.certUrl);
  const directCertPdfUrl = useMemo(
    () =>
      getDirectCertPdfUrl({
        lab: labName,
        certNumber: piece.certNumber,
        stockId: piece.stockId,
        title: piece.title,
        subtitle: `${piece.hallmarkLab} | ${piece.location} Vault`,
        certUrl: piece.certUrl,
        specs: [
          ['Metal / Purity', piece.metal],
          ['Gross Weight', piece.grossWeight],
          ['Center Stone', piece.centerStone],
          ['Side Stones', piece.sideStones],
          ['Sizing / Length', piece.sizing],
          ['Setting Style', piece.settingStyle],
          ['Hallmark / Lab', piece.hallmarkLab],
          ['Vault Location', piece.location],
        ],
      }),
    [labName, piece]
  );

  const handleOfferSubmit = () => {
    const num = Number(offerAmount);
    if (!Number.isFinite(num) || num <= 0) return;
    submitOffer({
      itemId: piece.id,
      category: 'jewellery',
      stockId: piece.stockId,
      title: piece.title,
      subtitle: `${piece.hallmarkLab} · ${piece.location}`,
      listPrice: pieceTotalPrice,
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
            onClick={() => goBack('jewellery-inventory')}
            aria-label="Back to jewellery inventory"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg">arrow_back</span>
          </button>
          <div className="flex flex-col">
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              {piece.stockId}
            </span>
            <span className="font-label text-label-sm text-light-primary">
              {piece.status} · {!isBuyer || perm.showLocation ? piece.location : 'Trade Vault'}
            </span>
            {isAdmin && (() => {
              const master = adminMasterStock.find(
                (m) => m.stockId.trim().toLowerCase() === piece.stockId.trim().toLowerCase()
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
              onClick={() => toggleBagItem(piece.id)}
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
            onClick={() => showToast(`Shared ${piece.stockId} specification`)}
            aria-label="Share jewellery specifications"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg">share</span>
          </button>
          <button
            type="button"
            onClick={() => toggleWatchlist(piece.id)}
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
              onClick={() => setConfirmRemovePiece((v) => !v)}
              aria-label={`Remove ${piece.stockId} from stock`}
              title="Remove Stock"
              className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors ${
                confirmRemovePiece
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

      {isAdmin && confirmRemovePiece && (
        <div
          role="alertdialog"
          aria-label="Confirm jewellery removal"
          className="mx-page-margin mt-3 rounded-md border border-light-error/40 bg-light-error-container/20 px-3 py-2.5 flex items-center justify-between gap-2"
        >
          <span className="font-body text-label-sm text-light-on-surface">
            Remove <strong className="font-mono">{piece.stockId}</strong> from live inventory?
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setConfirmRemovePiece(false);
                removeStockItem({
                  category: 'jewellery',
                  id: piece.id,
                  stockId: piece.stockId,
                });
                goBack('jewellery-inventory');
              }}
              className="px-2.5 py-1 rounded bg-light-error text-white font-label text-label-sm"
            >
              Confirm Remove
            </button>
            <button
              type="button"
              onClick={() => setConfirmRemovePiece(false)}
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
                  Lab Certificate Restricted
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
              isDirectImageUrl(piece.certUrl) ? (
                <div className="relative w-full h-full bg-white">
                  <a
                    href={directCertUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full h-full"
                  >
                    <img
                      src={piece.certUrl}
                      alt={`${labName} #${piece.certNumber} certificate`}
                      className="w-full h-full object-contain"
                    />
                  </a>
                  <a
                    href={directCertPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    <span>Open {labName} PDF</span>
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      open_in_new
                    </span>
                  </a>
                </div>
              ) : isDirectPdfUrl(piece.certUrl) ? (
                <div className="relative w-full h-full bg-white">
                  <iframe
                    src={directCertPdfUrl}
                    title={`${labName} #${piece.certNumber} certificate PDF`}
                    className="w-full h-full border-0 bg-white"
                  />
                  <a
                    href={directCertPdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm shadow-sm"
                  >
                    <span>Open {labName} PDF</span>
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
                        {labName} Jewellery Certificate
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                        #{piece.certNumber}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 font-mono text-mono-sm text-light-on-surface tabular-nums">
                      <div>Metal: {piece.metal}</div>
                      <div>Weight: {piece.grossWeight}</div>
                      <div>Center: {piece.centerStone}</div>
                      <div>Sizing: {piece.sizing}</div>
                      <div>Setting: {piece.settingStyle}</div>
                      <div>Vault: {!isBuyer || perm.showLocation ? piece.location : 'Trade Vault'}</div>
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
                      <span>Open {labName} Direct PDF</span>
                    </a>
                    <a
                      href={directCertUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-primary font-label text-label-sm hover:bg-light-surface-container"
                    >
                      <span>{labName} Verify</span>
                      <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                        open_in_new
                      </span>
                    </a>
                  </div>
                </div>
              )
            ) : mediaTab === 'video' && piece.videoUrl ? (
              <div className="relative w-full h-full bg-black">
                {isDirectVideoUrl(piece.videoUrl) ? (
                  <video
                    src={piece.videoUrl}
                    poster={piece.image}
                    autoPlay
                    loop
                    muted
                    controls
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <iframe
                    src={piece.videoUrl}
                    title={`${piece.title} 360 degree view`}
                    className="w-full h-full border-0 bg-white"
                    allow="autoplay; fullscreen"
                  />
                )}
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {labName} #{piece.certNumber}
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
                  <AssetImage src={piece.image} alt={`${piece.title} 360 view`} className="w-full h-full object-contain" />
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
                  {labName} #{piece.certNumber}
                </span>
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-sm bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                  360° HD
                </span>
              </div>
            ) : (
              <div className="relative w-full h-full bg-white flex items-center justify-center">
                {photoSlots[activePhotoIndex]?.src ? (
                  <AssetImage
                    src={photoSlots[activePhotoIndex].src}
                    alt={`${piece.title} — ${photoSlots[activePhotoIndex].label}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-light-surface-container-low flex flex-col items-center justify-center gap-2 p-4 text-center">
                    <span className="material-symbols-outlined text-4xl text-light-outline" aria-hidden="true">
                      add_photo_alternate
                    </span>
                    <p className="font-title text-label-lg text-light-on-surface">
                      {photoSlots[activePhotoIndex].label} Not Added Yet
                    </p>
                    {isAdmin ? (
                      <button
                        type="button"
                        onClick={() => setMediaEditorOpen(true)}
                        className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                      >
                        + Add {photoSlots[activePhotoIndex].label}
                      </button>
                    ) : (
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        Contact Admin for additional angles
                      </span>
                    )}
                  </div>
                )}
                <span className="absolute top-3 left-3 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {labName} #{piece.certNumber}
                </span>
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-sm bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                  Image {activePhotoIndex + 1} / 3
                </span>
                <button
                  type="button"
                  onClick={() => setActivePhotoIndex((prev) => ((prev + 2) % 3) as 0 | 1 | 2)}
                  aria-label="Previous image"
                  className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-light-surface/90 border border-light-outline-variant text-light-on-surface flex items-center justify-center shadow-sm"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActivePhotoIndex((prev) => ((prev + 1) % 3) as 0 | 1 | 2)}
                  aria-label="Next image"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-light-surface/90 border border-light-outline-variant text-light-on-surface flex items-center justify-center shadow-sm"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
              </div>
            )}
          </div>

          {/* 3-Image Selector Strip + 1 Video + 1 Certificate Quick Slots */}
          {(!isBuyer || perm.showMedia) && (
            <div className="grid grid-cols-5 gap-1.5 px-2 py-2 border-t border-light-surface-container bg-light-surface">
              {photoSlots.map((slot) => {
                const isActive = mediaTab === 'photo' && activePhotoIndex === slot.index;
                return (
                  <button
                    key={slot.index}
                    type="button"
                    onClick={() => {
                      setMediaTab('photo');
                      setActivePhotoIndex(slot.index);
                    }}
                    className={`relative h-12 rounded border overflow-hidden flex flex-col items-center justify-center bg-light-surface-container-low transition-colors ${
                      isActive
                        ? 'border-light-primary ring-1 ring-light-primary'
                        : 'border-light-outline-variant hover:border-light-primary/60'
                    }`}
                  >
                    {slot.src ? (
                      <AssetImage src={slot.src} alt={slot.label} className="w-full h-full object-cover" />
                    ) : (
                      <span className="material-symbols-outlined text-title-md text-light-outline" aria-hidden="true">
                        image
                      </span>
                    )}
                    <span className="absolute bottom-0 inset-x-0 bg-black/55 text-white font-mono text-[9px] py-0.5 text-center leading-none">
                      Img {slot.index + 1}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setMediaTab('video')}
                className={`h-12 rounded border flex flex-col items-center justify-center gap-0.5 bg-light-surface-container-low transition-colors ${
                  mediaTab === 'video'
                    ? 'border-light-primary ring-1 ring-light-primary text-light-primary'
                    : 'border-light-outline-variant text-light-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  videocam
                </span>
                <span className="font-mono text-[9px] leading-none">
                  {piece.videoUrl ? '1 Video' : '360°'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setMediaTab('cert')}
                className={`h-12 rounded border flex flex-col items-center justify-center gap-0.5 bg-light-surface-container-low transition-colors ${
                  mediaTab === 'cert'
                    ? 'border-light-primary ring-1 ring-light-primary text-light-primary'
                    : 'border-light-outline-variant text-light-on-surface-variant'
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  verified
                </span>
                <span className="font-mono text-[9px] leading-none">Cert</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-3 border-t border-light-surface-container bg-light-surface-container-low p-1 gap-1">
            {[
              { id: 'photo' as const, label: `Images (${uploadedPhotoCount}/3)` },
              { id: 'video' as const, label: piece.videoUrl ? 'Video (1)' : '360° Video' },
              { id: 'cert' as const, label: 'Certificate' },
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

        {/* Admin Media Manager (3 Images + 1 Video + Certificate + CSV Export) */}
        {isAdmin && (
          <section className="rounded-md border border-light-outline-variant bg-light-surface p-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setMediaEditorOpen((v) => !v)}
                className="flex items-center gap-2 text-left min-w-0"
              >
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  perm_media
                </span>
                <div className="flex flex-col min-w-0">
                  <span className="font-title text-label-lg text-light-on-surface truncate">
                    3 Images · 1 Video · Certificate
                  </span>
                  <span className="font-body text-[11px] text-light-on-surface-variant truncate">
                    {mediaEditorOpen ? 'Hide media & cert editor' : 'Edit URLs or upload files to PC space'}
                  </span>
                </div>
              </button>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => exportAdminStockCsv('jewellery')}
                  className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-[11px] text-light-primary hover:border-light-primary"
                >
                  Export CSV
                </button>
                <button
                  type="button"
                  onClick={() => setMediaEditorOpen((v) => !v)}
                  className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-[11px]"
                >
                  {mediaEditorOpen ? 'Close' : 'Edit Media'}
                </button>
              </div>
            </div>

            {mediaEditorOpen && (
              <form onSubmit={handleSaveMediaEditor} className="flex flex-col gap-2 pt-2 border-t border-light-surface-container">
                {[
                  { label: 'Image 1 (Primary)', value: draftImage1, setter: setDraftImage1 },
                  { label: 'Image 2', value: draftImage2, setter: setDraftImage2 },
                  { label: 'Image 3', value: draftImage3, setter: setDraftImage3 },
                ].map((imgField, idx) => (
                  <div key={imgField.label} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[11px] text-light-on-surface-variant">
                        {imgField.label}
                      </span>
                      <label className="font-label text-[11px] text-light-primary cursor-pointer hover:underline">
                        Upload Photo {idx + 1}
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) readFileAsDataUrl(f, (url) => imgField.setter(url));
                            e.target.value = '';
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      placeholder={`https://cdn.ddeal.com/media/${piece.stockId}-${idx + 1}.jpg`}
                      value={imgField.value}
                      onChange={(e) => imgField.setter(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-mono text-[11px] text-light-on-surface"
                    />
                  </div>
                ))}

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-[11px] text-light-on-surface-variant">
                      Video (1 Slot · MP4 / 360° URL)
                    </span>
                    <label className="font-label text-[11px] text-light-primary cursor-pointer hover:underline">
                      Upload Video
                      <input
                        type="file"
                        accept="video/*"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) readFileAsDataUrl(f, (url) => setDraftVideoUrl(url));
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder={`https://cdn.ddeal.com/360/${piece.stockId}.mp4`}
                    value={draftVideoUrl}
                    onChange={(e) => setDraftVideoUrl(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-mono text-[11px] text-light-on-surface"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Hallmark / Lab</span>
                    <input
                      type="text"
                      value={draftHallmarkLab}
                      onChange={(e) => setDraftHallmarkLab(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-[11px] text-light-on-surface"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Certificate #</span>
                    <input
                      type="text"
                      value={draftCertNumber}
                      onChange={(e) => setDraftCertNumber(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-[11px] text-light-on-surface"
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-[11px] text-light-on-surface-variant">
                      Certificate URL / PDF / Image
                    </span>
                    <label className="font-label text-[11px] text-light-primary cursor-pointer hover:underline">
                      Upload Cert PDF/Img
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        className="sr-only"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) readFileAsDataUrl(f, (url) => setDraftCertUrl(url));
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    placeholder="https://www.igi.org/verify.php?r=..."
                    value={draftCertUrl}
                    onChange={(e) => setDraftCertUrl(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-mono text-[11px] text-light-on-surface"
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setMediaEditorOpen(false)}
                    className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    Save Media &amp; Cert
                  </button>
                </div>
              </form>
            )}
          </section>
        )}

        {/* Title & Pricing */}
        <section className="flex flex-col gap-gutter-sm border-b border-light-surface-container pb-4">
          <div className="flex items-start justify-between gap-gutter-sm">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tabular-nums">
              {piece.title}
            </h1>
            <span className="shrink-0 px-2 py-0.5 rounded-sm bg-emerald-50 text-emerald-700 border border-emerald-200 font-label text-label-sm">
              {piece.status}
            </span>
          </div>
          {(!isBuyer || perm.showSpecs) && (
            <p className="font-body text-body-md text-light-on-surface-variant">
              {piece.centerStone} · {piece.sideStones} · {piece.grossWeight}
            </p>
          )}
          <div className="flex items-baseline justify-between pt-2">
            {!isBuyer || perm.showPrice ? (
              <>
                <div className="flex items-baseline gap-gutter-sm">
                  <span className="font-mono text-display-lg-mobile text-light-on-surface tabular-nums">
                    {formatMoney(pieceTotalPrice, currency)}
                  </span>
                  <span className="font-label text-label-md text-light-primary">
                    {!isBuyer || perm.showLocation ? piece.location : 'Trade'} Vault
                  </span>
                </div>
                <span className="font-mono text-mono-md text-light-on-surface-variant">
                  Net Wholesale
                </span>
              </>
            ) : (
              <>
                <span className="font-label text-label-lg text-light-primary">Price on Request</span>
                <span className="font-label text-label-md text-light-on-surface-variant">
                  {!isBuyer || perm.showLocation ? piece.location : 'Trade'} Vault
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
                { label: 'Metal / Purity', val: piece.metal },
                { label: 'Gross Weight', val: piece.grossWeight },
                { label: 'Center Stone', val: piece.centerStone },
                { label: 'Side Stones', val: piece.sideStones },
                { label: 'Sizing / Length', val: piece.sizing },
                { label: 'Hallmark / Lab', val: piece.hallmarkLab },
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
              Jewellery metal &amp; stone specifications restricted by Admin for your account.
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
                  List: {formatMoney(pieceTotalPrice, currency)}
                </span>
              )}
            </div>
            <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1">
              {[
                { label: `-5% ($${p5.toLocaleString()})`, val: p5 },
                { label: `-10% ($${p10.toLocaleString()})`, val: p10 },
                { label: `-12% ($${p12.toLocaleString()})`, val: p12 },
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
                  {labName} #{piece.certNumber}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Center Stone · Direct PDF Link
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
              {!isDirectPdfUrl(piece.certUrl) && (
                <a
                  href={directCertUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Verify ${labName} report #${piece.certNumber}`}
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

      <BottomNav variant="4-tab-inventory" searchTarget="jewellery-search-criteria" />
    </div>
  );
};
