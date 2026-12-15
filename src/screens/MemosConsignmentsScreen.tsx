import React, { useState } from 'react';
import { AppHeader } from '../components/AppHeader';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../data/i18n';
import { ItemCategory } from '../types';

type ActivityTab = 'all' | 'memos' | 'offers' | 'holds' | 'orders' | 'messages';

export const MemosConsignmentsScreen: React.FC = () => {
  const {
    memos,
    updateMemoStatus,
    convertMemoToOrder,
    offers,
    updateOfferStatus,
    acceptCounterOffer,
    activeHolds,
    releaseHold,
    approveHold,
    declineHold,
    orders,
    currency,
    t,
    navigateTo,
    setSelectedDiamondId,
    setSelectedGemId,
    setSelectedJewelleryId,
    setChatOpen,
    bagIds,
    toggleBagItem,
    showToast,
    userRole,
    chatMessages,
  } = useApp();
  const isAdmin = userRole === 'admin';

  const [activeTab, setActiveTab] = useState<ActivityTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [revisingOfferId, setRevisingOfferId] = useState<string | null>(null);
  const [revisePriceInput, setRevisePriceInput] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const openItemDetail = (category: ItemCategory, itemId: string) => {
    if (category === 'diamond') {
      setSelectedDiamondId(itemId);
      navigateTo('diamond-detail');
    } else if (category === 'gem') {
      setSelectedGemId(itemId);
      navigateTo('gemstone-detail');
    } else {
      setSelectedJewelleryId(itemId);
      navigateTo('jewellery-detail');
    }
  };

  const filteredMemos = memos.filter(
    (m) =>
      !q ||
      `${m.id} ${m.stockId} ${m.title} ${m.subtitle} ${m.location} ${m.status} ${m.memoName || ''} ${m.customerName || ''}`
        .toLowerCase()
        .includes(q)
  );
  const filteredOffers = offers.filter(
    (o) => !q || `${o.id} ${o.stockId} ${o.title} ${o.subtitle} ${o.status}`.toLowerCase().includes(q)
  );
  const filteredHolds = activeHolds.filter(
    (h) => !q || `${h.stockId} ${h.title} ${h.subtitle} ${h.location}`.toLowerCase().includes(q)
  );
  const filteredOrders = orders.filter(
    (o) => !q || `${o.id} ${o.itemsSummary} ${o.status}`.toLowerCase().includes(q)
  );

  const staticMessages = chatMessages
    .map((m) => ({
      id: m.id,
      sender: m.senderLabel,
      time: m.timestamp,
      unread: false,
      body: m.text,
    }))
    .filter((m) => !q || `${m.sender} ${m.body}`.toLowerCase().includes(q));

  const totalMemoValue = memos.reduce((acc, m) => acc + m.totalPrice, 0);

  const tabs: Array<{ id: ActivityTab; label: string }> = [
    { id: 'all', label: 'All Activity' },
    { id: 'memos', label: `${t('Memos')} (${memos.length})` },
    { id: 'offers', label: `Offers (${offers.length})` },
    { id: 'holds', label: `Holds (${activeHolds.length})` },
    { id: 'orders', label: `Orders (${orders.length})` },
    { id: 'messages', label: `Messages (${staticMessages.length})` },
  ];

  const showSection = (section: Exclude<ActivityTab, 'all'>, count: number) => {
    if (activeTab !== 'all' && activeTab !== section) return false;
    if (q && count === 0) return false;
    return true;
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      <AppHeader subtitle={t('Memos & Consignments')} />

      {/* Searchbar bar pinned under header */}
      <div className="bg-light-surface border-b border-light-outline-variant px-page-margin pb-3">
        <form
          onSubmit={(e) => e.preventDefault()}
          role="search"
          className="w-full flex items-center gap-gutter-sm px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low focus-within:border-light-primary focus-within:bg-light-surface transition-colors duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-title-lg text-light-outline" aria-hidden="true">
            search
          </span>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search memos by memo ID, stock ID, or stone"
            placeholder="Search Memo#, Stock ID, or Stone..."
            className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          )}
        </form>
      </div>

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {/* Activity Summary Strip */}
        <section aria-label="Trade activity summary" className="grid grid-cols-4 gap-gutter-xs text-center">
          <button
            type="button"
            onClick={() => setActiveTab('memos')}
            className="rounded bg-light-surface-container-low border border-light-outline-variant py-2 px-1 hover:border-light-primary transition-colors"
          >
            <div className="font-mono text-mono-md text-light-on-surface tabular-nums">{memos.length}</div>
            <div className="font-label text-label-sm text-light-on-surface-variant">{t('Memos')}</div>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('holds')}
            className="rounded bg-light-surface-container-low border border-light-outline-variant py-2 px-1 hover:border-light-primary transition-colors"
          >
            <div className="font-mono text-mono-md text-light-tertiary tabular-nums">{activeHolds.length}</div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Holds</div>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('offers')}
            className="rounded bg-light-surface-container-low border border-light-outline-variant py-2 px-1 hover:border-light-primary transition-colors"
          >
            <div className="font-mono text-mono-md text-light-primary tabular-nums">{offers.length}</div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Offers</div>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className="rounded bg-light-surface-container-low border border-light-outline-variant py-2 px-1 hover:border-light-primary transition-colors"
          >
            <div className="font-mono text-mono-md text-light-on-surface tabular-nums">{orders.length}</div>
            <div className="font-label text-label-sm text-light-on-surface-variant">Orders</div>
          </button>
        </section>

        {/* Activity Filter Tabs */}
        <section aria-label="Activity filter">
          <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1 no-scrollbar" role="tablist">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`shrink-0 px-3 py-1.5 rounded-full border font-label text-label-md transition-colors duration-state-change ${
                    active
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Memos */}
        {showSection('memos', filteredMemos.length) && (
          <section aria-label="Memo list" className="flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">{t('Memos')}</h2>
              <span className="font-label text-label-sm text-light-primary tabular-nums">
                {filteredMemos.length} Active · {formatMoney(totalMemoValue, currency)}
              </span>
            </div>

            {filteredMemos.length === 0 ? (
              <div className="rounded-md border border-light-outline-variant bg-light-surface p-4 text-center">
                <p className="font-body text-label-md text-light-on-surface-variant">
                  No active memos. Request consignment from any Diamond, Gemstone, or Jewellery detail page.
                </p>
              </div>
            ) : (
              filteredMemos.map((memo) => (
                <article
                  key={memo.id}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-md"
                >
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-light-surface-container">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {memo.id} · {memo.stockId}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                        memo.status === 'Declined'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : memo.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : memo.status === 'Active · Day 3 of 7'
                              ? 'bg-light-tertiary text-light-on-tertiary'
                              : memo.status === 'Requested'
                                ? 'bg-light-surface-container-low border border-light-outline-variant text-light-primary'
                                : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      {memo.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openItemDetail(memo.category, memo.itemId)}
                    className="flex items-start gap-gutter-md text-left"
                  >
                    <div className="w-16 h-16 shrink-0 rounded bg-light-surface-container-low border border-light-surface-container overflow-hidden flex items-center justify-center">
                      <AssetImage src={memo.image} alt={memo.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                      <h3 className="font-title text-title-md text-light-on-surface truncate">
                        {memo.title}
                      </h3>
                      <p className="font-label text-label-md text-light-on-surface-variant truncate">
                        {memo.subtitle}
                      </p>
                      {(memo.memoName || memo.customerName) && (
                        <p className="font-mono text-[11px] text-light-on-surface-variant truncate">
                          {memo.memoName ? `Memo: ${memo.memoName}` : ''}
                          {memo.memoName && memo.customerName ? ' · ' : ''}
                          {memo.customerName ? `Customer: ${memo.customerName}` : ''}
                        </p>
                      )}
                      <p
                        className={`font-label text-label-sm ${
                          memo.status === 'Active · Day 3 of 7'
                            ? 'text-light-tertiary'
                            : 'text-light-primary'
                        }`}
                      >
                        {memo.dueLabel}
                      </p>
                    </div>
                  </button>

                  <footer className="pt-2.5 border-t border-light-surface-container flex flex-col gap-gutter-sm">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                        {formatMoney(memo.totalPrice, currency)}
                      </span>
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {memo.courierLabel}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-gutter-sm">
                      {isAdmin ? (
                        memo.status === 'Requested' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                updateMemoStatus(memo.id, 'Declined', {
                                  dueLabel: 'Declined by Admin',
                                  courierLabel: 'Dispatch Cancelled',
                                });
                                showToast(`Declined memo request ${memo.id}`);
                              }}
                              className="px-3 py-2 rounded border border-light-error/40 bg-light-surface text-light-error font-label text-label-md hover:bg-light-error-container/20"
                            >
                              Decline Request
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updateMemoStatus(memo.id, 'Approved', {
                                  dueLabel: 'Approved · 7-Day Consignment',
                                  courierLabel: 'Malca-Amit · Scheduled',
                                });
                                showToast(`Approved memo request ${memo.id}`);
                              }}
                              className="px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                            >
                              Approved
                            </button>
                          </>
                        ) : memo.status === 'Declined' || memo.status === 'Returned' ? (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                updateMemoStatus(memo.id, 'Approved', {
                                  dueLabel: 'Approved · 7-Day Consignment',
                                  courierLabel: 'Malca-Amit · Scheduled',
                                });
                                showToast(`Approved memo ${memo.id}`);
                              }}
                              className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                            >
                              Approved
                            </button>
                            <button
                              type="button"
                              onClick={() => openItemDetail(memo.category, memo.itemId)}
                              className="px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                            >
                              View Stock
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                updateMemoStatus(memo.id, 'Declined', {
                                  dueLabel: 'Declined / Recalled by Admin',
                                  courierLabel: 'Recall Scheduled',
                                });
                                showToast(`Declined memo ${memo.id}`);
                              }}
                              className="px-3 py-2 rounded border border-light-error/40 bg-light-surface text-light-error font-label text-label-md hover:bg-light-error-container/20"
                            >
                              Decline
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                updateMemoStatus(memo.id, 'Approved', {
                                  dueLabel: 'Approved · 7-Day Consignment',
                                  courierLabel: 'Malca-Amit · Scheduled',
                                });
                                showToast(`Approved memo ${memo.id}`);
                              }}
                              className={`px-3 py-2 rounded font-label text-label-md ${
                                memo.status === 'Approved'
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                              }`}
                            >
                              Approved
                            </button>
                          </>
                        )
                      ) : memo.status === 'Requested' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              updateMemoStatus(memo.id, 'Returned', { dueLabel: 'Request Cancelled' });
                              showToast(`Cancelled memo request ${memo.id}`);
                            }}
                            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                          >
                            Cancel Request
                          </button>
                          <button
                            type="button"
                            onClick={() => showToast(`Armored courier dispatched · ${memo.courierLabel}`)}
                            className="px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                          >
                            Track Courier
                          </button>
                        </>
                      ) : memo.status === 'Returned' || memo.status === 'Declined' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              updateMemoStatus(memo.id, 'Requested', { dueLabel: '7-Day Consignment' });
                              showToast(`Re-requested memo ${memo.id}`);
                            }}
                            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                          >
                            Re-request
                          </button>
                          <button
                            type="button"
                            onClick={() => openItemDetail(memo.category, memo.itemId)}
                            className="px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                          >
                            View Stone
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              const nextDue = memo.dueLabel.includes('Extended')
                                ? 'Return Scheduled · 6:00 PM'
                                : 'Extended +48h';
                              updateMemoStatus(memo.id, memo.status, { dueLabel: nextDue });
                              showToast(`${memo.id}: ${nextDue}`);
                            }}
                            className="px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                          >
                            {memo.category === 'gem' ? 'Schedule Return' : 'Extend 48h'}
                          </button>
                          <button
                            type="button"
                            onClick={() => convertMemoToOrder(memo.id)}
                            className="px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                          >
                            Confirm Purchase
                          </button>
                        </>
                      )}
                    </div>
                  </footer>
                </article>
              ))
            )}
          </section>
        )}

        {/* Offers */}
        {showSection('offers', filteredOffers.length) && (
          <section aria-label="Active stone offers" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Offers</h2>
              <span className="font-label text-label-sm text-light-primary tabular-nums">
                {filteredOffers.length} Active Offers
              </span>
            </div>

            {filteredOffers.length === 0 ? (
              <div className="rounded-md border border-light-outline-variant bg-light-surface p-4 text-center">
                <p className="font-body text-label-md text-light-on-surface-variant">
                  No open offers. Submit an offer from any Diamond, Gemstone, or Jewellery detail view.
                </p>
              </div>
            ) : (
              filteredOffers.map((offer) => (
                <article
                  key={offer.id}
                  className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {offer.stockId}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        {offer.id}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
                        offer.status === 'Counter Offer'
                          ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                          : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface-variant'
                      }`}
                    >
                      {offer.status}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openItemDetail(offer.category, offer.itemId)}
                    className="flex items-baseline justify-between gap-2 text-left"
                  >
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {offer.title}
                    </span>
                    <span className="font-mono text-mono-md text-light-primary tabular-nums shrink-0">
                      {formatMoney(offer.counterPrice || offer.offerPrice, currency)}
                    </span>
                  </button>

                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    List: {formatMoney(offer.listPrice, currency)} · Your Offer:{' '}
                    {formatMoney(offer.offerPrice, currency)}
                    {offer.counterPrice ? ` · Countered: ${formatMoney(offer.counterPrice, currency)}` : ''}
                  </span>

                  {revisingOfferId === offer.id && (
                    <div className="flex items-center gap-2 pt-1">
                      <input
                        type="number"
                        value={revisePriceInput}
                        onChange={(e) => setRevisePriceInput(e.target.value)}
                        placeholder={String(offer.offerPrice)}
                        aria-label="Revised offer price in USD"
                        className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-1.5 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const parsed = Number(revisePriceInput);
                          if (parsed > 0) {
                            updateOfferStatus(offer.id, 'Pending Review', parsed);
                            showToast(`Revised offer for ${offer.stockId} to $${parsed.toLocaleString()}`);
                            setRevisingOfferId(null);
                            setRevisePriceInput('');
                          }
                        }}
                        className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setRevisingOfferId(null)}
                        className="px-2.5 py-1.5 rounded border border-light-outline-variant font-label text-label-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  )}

                  {offer.status !== 'Withdrawn' && offer.status !== 'Declined' && offer.status !== 'Accepted' && (
                    <div className="grid grid-cols-2 gap-gutter-sm pt-1">
                      {isAdmin ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              updateOfferStatus(offer.id, 'Declined');
                              showToast(`Declined offer for ${offer.stockId}`);
                            }}
                            className="py-2 px-3 rounded border border-light-error/40 bg-light-surface text-light-error font-label text-label-md hover:bg-light-error-container/20"
                          >
                            Decline Offer
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateOfferStatus(offer.id, 'Accepted');
                              showToast(`Accepted offer for ${offer.stockId}`);
                            }}
                            className="py-2 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                          >
                            Approve Offer
                          </button>
                        </>
                      ) : offer.status === 'Counter Offer' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              updateOfferStatus(offer.id, 'Declined');
                              showToast(`Declined counter for ${offer.stockId}`);
                            }}
                            className="py-2 px-3 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                          >
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => acceptCounterOffer(offer.id)}
                            className="py-2 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                          >
                            Accept {formatMoney(offer.counterPrice || offer.offerPrice, currency)}
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              updateOfferStatus(offer.id, 'Withdrawn');
                              showToast(`Withdrew offer ${offer.id}`);
                            }}
                            className="py-2 px-3 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                          >
                            Withdraw
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRevisingOfferId(offer.id);
                              setRevisePriceInput(String(offer.offerPrice));
                            }}
                            className="py-2 px-3 rounded border border-light-primary bg-light-surface text-light-primary font-label text-label-md hover:bg-light-surface-container-low"
                          >
                            Revise Offer
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </article>
              ))
            )}
          </section>
        )}

        {/* Active Holds */}
        {showSection('holds', filteredHolds.length) && (
          <section aria-label="Active stone holds" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Active Holds</h2>
              <span className="font-label text-label-sm text-light-tertiary tabular-nums">
                {filteredHolds.length} Reserved
              </span>
            </div>

            {filteredHolds.length === 0 ? (
              <div className="rounded-md border border-light-outline-variant bg-light-surface p-4 text-center">
                <p className="font-body text-label-md text-light-on-surface-variant">
                  No stones currently on hold.
                </p>
              </div>
            ) : (
              filteredHolds.map((hold) => (
                <article
                  key={hold.itemId}
                  className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                        {hold.stockId}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                        {hold.duration}
                      </span>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-sm font-label text-label-sm tabular-nums ${
                        hold.status === 'Declined'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : hold.status === 'Approved'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-light-tertiary-container text-light-on-tertiary-container'
                      }`}
                    >
                      {hold.status === 'Declined'
                        ? 'Declined'
                        : hold.status === 'Approved'
                          ? `Approved · ${hold.expiresLabel}`
                          : hold.expiresLabel}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => openItemDetail(hold.category, hold.itemId)}
                    className="flex items-baseline justify-between gap-2 text-left"
                  >
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      {hold.title}
                    </span>
                    <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                      {formatMoney(hold.totalPrice, currency)}
                    </span>
                  </button>

                  {isAdmin ? (
                    <div className="grid grid-cols-2 gap-gutter-sm pt-1">
                      {hold.status === 'Declined' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => releaseHold(hold.itemId)}
                            className="py-2 px-3 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                          >
                            Remove Hold
                          </button>
                          <button
                            type="button"
                            onClick={() => approveHold(hold.itemId)}
                            className="py-2 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                          >
                            Approve Hold
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => declineHold(hold.itemId)}
                            className="py-2 px-3 rounded border border-light-error/40 bg-light-surface text-light-error font-label text-label-md hover:bg-light-error-container/20"
                          >
                            Decline Hold
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              hold.status === 'Approved'
                                ? releaseHold(hold.itemId)
                                : approveHold(hold.itemId)
                            }
                            className="py-2 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                          >
                            {hold.status === 'Approved' ? 'Release Hold' : 'Approve Hold'}
                          </button>
                        </>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-gutter-sm pt-1">
                      <button
                        type="button"
                        onClick={() => releaseHold(hold.itemId)}
                        className="py-2 px-3 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                      >
                        Release Hold
                      </button>
                      {hold.status !== 'Declined' && (
                        <button
                          type="button"
                          onClick={() => {
                            if (!bagIds.includes(hold.itemId)) {
                              toggleBagItem(hold.itemId);
                            }
                            navigateTo('bag');
                          }}
                          className="py-2 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                        >
                          Confirm Order
                        </button>
                      )}
                    </div>
                  )}
                </article>
              ))
            )}
          </section>
        )}

        {/* Orders */}
        {showSection('orders', filteredOrders.length) && (
          <section aria-label="Recent orders" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Orders</h2>
              <span className="font-label text-label-sm text-light-primary tabular-nums">
                {filteredOrders.length} Total
              </span>
            </div>

            {filteredOrders.map((order) => (
              <article
                key={order.id}
                className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                    #{order.id} · {order.date}
                  </span>
                  <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    {order.status}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-label text-label-lg text-light-on-surface">{order.itemsSummary}</span>
                  <span className="font-mono text-mono-md text-light-on-surface tabular-nums shrink-0">
                    {formatMoney(order.totalPrice, currency)}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="font-body text-label-sm text-light-on-surface-variant">{order.paymentTerm}</span>
                  <button
                    type="button"
                    onClick={() => showToast(`Invoice #${order.id} saved to dossier`)}
                    className="font-label text-label-sm text-light-primary hover:underline"
                  >
                    Download Invoice
                  </button>
                </div>
              </article>
            ))}
          </section>
        )}

        {/* Messages */}
        {showSection('messages', staticMessages.length) && (
          <section aria-label="Trade messages" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface">Messages</h2>
              <button
                type="button"
                onClick={() => setChatOpen(true)}
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                Open Trade Desk
              </button>
            </div>
            <div className="rounded-md border border-light-outline-variant bg-light-surface divide-y divide-light-outline-variant overflow-hidden">
              {staticMessages.map((msg) => (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => setChatOpen(true)}
                  className="w-full p-card-padding flex flex-col gap-1 text-left hover:bg-light-surface-container-low transition-colors"
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="flex items-center gap-1.5">
                      {msg.unread && (
                        <span className="w-2 h-2 rounded-full bg-light-primary shrink-0" aria-hidden="true" />
                      )}
                      <span className="font-label text-label-md text-light-on-surface">{msg.sender}</span>
                    </div>
                    <span className="font-label text-label-sm text-light-on-surface-variant">{msg.time}</span>
                  </div>
                  <p className="font-body text-label-sm text-light-on-surface-variant">{msg.body}</p>
                </button>
              ))}
            </div>
          </section>
        )}
      </main>

      <BottomNav variant="5-tab-trade" />
    </div>
  );
};
