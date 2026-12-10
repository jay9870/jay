import React, { useState } from 'react';
import { AppHeader } from '../components/AppHeader';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';
import { CURRENCY_RATES, LANGUAGE_LABELS } from '../data/i18n';
import { CurrencyCode, LanguageCode } from '../types';

type ActiveSettingModal =
  | null
  | 'personal'
  | 'addresses'
  | 'password'
  | 'security'
  | 'notifications'
  | 'email-alerts'
  | 'users'
  | 'qc'
  | 'faqs';

export const CustomerProfileScreen: React.FC = () => {
  const {
    profile,
    updateProfile,
    kycDocs,
    renewKycDoc,
    memos,
    offers,
    activeHolds,
    orders,
    language,
    setLanguage,
    currency,
    setCurrency,
    userRole,
    navigateTo,
    setChatOpen,
    signOut,
    activeBuyerMarkup,
    activeBuyerFeedPermission,
    supplierFeeds,
    t,
    showToast,
  } = useApp();

  const formatMarkupPct = (val: number) =>
    `${val > 0 ? '+' : ''}${Number.isInteger(val) ? val : val.toFixed(1)}%`;

  const previewDiamondUsd = Math.round(10000 * (1 + activeBuyerMarkup.diamonds / 100));

  const [modal, setModal] = useState<ActiveSettingModal>(null);
  const [twoFaEnabled, setTwoFaEnabled] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const [draftName, setDraftName] = useState(profile.name);
  const [draftPhone, setDraftPhone] = useState(profile.phone);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftAddress, setDraftAddress] = useState(profile.bourseAddress);
  const [draftQc, setDraftQc] = useState(profile.defaultQc);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');

  const expiredDoc = kycDocs.find((d) => d.expiryStatus === 'Expired');
  const expiredCount = kycDocs.filter((d) => d.expiryStatus === 'Expired').length;

  const handleRenewKycUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const targetDocId = expiredDoc?.id || kycDocs[0]?.id;
    if (targetDocId) {
      renewKycDoc(targetDocId, file.name);
    }
    e.target.value = '';
  };

  const openModal = (which: ActiveSettingModal) => {
    setDraftName(profile.name);
    setDraftPhone(profile.phone);
    setDraftEmail(profile.email);
    setDraftAddress(profile.bourseAddress);
    setDraftQc(profile.defaultQc);
    setModal(which);
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      <AppHeader
        subtitle={`Buyer Profile · ${profile.accountType || 'Customer'}`}
        showProfileButton={false}
        showSettingsButton={true}
      />

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {/* Customer Identity & Trade Account Card */}
        <section
          aria-label="Customer account overview"
          className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-md"
        >
          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary font-title text-title-md flex items-center justify-center shrink-0">
                {profile.initials}
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-title text-title-md text-light-on-surface truncate">
                    {profile.name}
                  </h2>
                  <span
                    className="material-symbols-outlined text-body-md text-light-primary shrink-0"
                    aria-label="Verified trade buyer"
                  >
                    verified
                  </span>
                </div>
                <span className="font-body text-label-sm text-light-on-surface-variant truncate">
                  {profile.companyName}
                </span>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  ID: {profile.tradeId} · Buyer ({profile.accountType || 'Company'})
                </span>
              </div>
            </div>
            <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              KYC Verified
            </span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm pt-2 border-t border-light-surface-container">
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-light-on-surface-variant">Credit Line</span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {profile.creditLine}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-light-on-surface-variant">Primary Hub</span>
              <span className="font-label text-label-md text-light-on-surface">{profile.hubs}</span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-gutter-xs pt-2 border-t border-light-surface-container text-center">
            <button
              type="button"
              onClick={() => navigateTo('memos')}
              className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container"
            >
              <div className="font-mono text-mono-md text-light-on-surface tabular-nums">{orders.length}</div>
              <div className="font-label text-label-sm text-light-on-surface-variant">Orders</div>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('memos')}
              className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container"
            >
              <div className="font-mono text-mono-md text-light-tertiary tabular-nums">
                {activeHolds.length}
              </div>
              <div className="font-label text-label-sm text-light-on-surface-variant">Holds</div>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('memos')}
              className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container"
            >
              <div className="font-mono text-mono-md text-light-primary tabular-nums">{offers.length}</div>
              <div className="font-label text-label-sm text-light-on-surface-variant">Offers</div>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('memos')}
              className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container"
            >
              <div className="font-mono text-mono-md text-light-primary tabular-nums">{memos.length}</div>
              <div className="font-label text-label-sm text-light-on-surface-variant">{t('Memos')}</div>
            </button>
          </div>
        </section>

        {/* Trade Price Markup (Admin-Configured Customer Pricing) */}
        <section
          aria-label="Customer price markup"
          className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                percent
              </span>
              <h2 className="font-title text-title-md text-light-on-surface truncate">
                Trade Price Markup
              </h2>
            </div>
            <span
              className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-label-sm ${
                activeBuyerMarkup.matched && activeBuyerMarkup.approved
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  : activeBuyerMarkup.matched
                    ? 'bg-amber-50 text-amber-800 border border-amber-200'
                    : 'bg-light-surface-container-low text-light-on-surface-variant border border-light-outline-variant'
              }`}
            >
              {activeBuyerMarkup.matched && activeBuyerMarkup.approved
                ? 'Active Rule'
                : activeBuyerMarkup.matched
                  ? 'Pending Admin'
                  : 'Standard (0%)'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="rounded bg-light-surface-container-low border border-light-surface-container px-2.5 py-2 flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">Diamonds</span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {formatMarkupPct(activeBuyerMarkup.diamonds)}
              </span>
            </div>
            <div className="rounded bg-light-surface-container-low border border-light-surface-container px-2.5 py-2 flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">Gems</span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {formatMarkupPct(activeBuyerMarkup.gems)}
              </span>
            </div>
            <div className="rounded bg-light-surface-container-low border border-light-surface-container px-2.5 py-2 flex flex-col gap-0.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">Jewellery</span>
              <span className="font-mono text-mono-md text-light-primary tabular-nums">
                {formatMarkupPct(activeBuyerMarkup.jewellery)}
              </span>
            </div>
          </div>

          <div className="rounded bg-light-surface-container-low px-3 py-2 flex items-center justify-between text-label-sm">
            <span className="font-body text-light-on-surface-variant">
              $10,000 Base Diamond
            </span>
            <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
              ${previewDiamondUsd.toLocaleString()}
            </span>
          </div>
          <p className="font-body text-[11px] text-light-on-surface-variant">
            {activeBuyerMarkup.matched && activeBuyerMarkup.approved
              ? `Applied automatically across all catalog, detail, bag & memo prices for ${activeBuyerMarkup.clientName || profile.companyName}.`
              : 'Set by Trade Admin in Price Markup. Base wholesale pricing is shown until an active rule is assigned.'}
          </p>
        </section>

        {/* Allowed Feed & Data Access (Admin-Configured Per Customer) */}
        <section
          aria-label="Allowed feed and data access"
          className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                tune
              </span>
              <h2 className="font-title text-title-md text-light-on-surface truncate">
                Allowed Feed &amp; Data Access
              </h2>
            </div>
            <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
              {activeBuyerFeedPermission.allowSupplierStock
                ? `${activeBuyerFeedPermission.allowedFeedIds.length}/${supplierFeeds.length} Feeds`
                : 'Supplier Feeds Off'}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: 'Own Stock', ok: activeBuyerFeedPermission.allowOwnStock },
              { label: 'Supplier Feeds', ok: activeBuyerFeedPermission.allowSupplierStock },
              { label: 'Natural', ok: activeBuyerFeedPermission.allowNaturalDiamonds },
              { label: 'Lab-Grown', ok: activeBuyerFeedPermission.allowLabGrownDiamonds },
              { label: 'Gemstones', ok: activeBuyerFeedPermission.allowGems },
              { label: 'Jewellery', ok: activeBuyerFeedPermission.allowJewellery },
              { label: 'Prices', ok: activeBuyerFeedPermission.showPrice },
              { label: 'Rap/Cash %', ok: activeBuyerFeedPermission.showRapAndCash },
              { label: 'Lab Certs', ok: activeBuyerFeedPermission.showCertificates },
              { label: 'Photos/360°', ok: activeBuyerFeedPermission.showMedia },
              { label: 'Specs', ok: activeBuyerFeedPermission.showSpecs },
              { label: 'Location', ok: activeBuyerFeedPermission.showLocation },
              { label: 'Hold/Memo/Offer', ok: activeBuyerFeedPermission.allowTradeActions },
            ].map((permItem) => (
              <span
                key={permItem.label}
                className={`px-2 py-0.5 rounded-sm border font-label text-[11px] ${
                  permItem.ok
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant line-through'
                }`}
              >
                {permItem.label}
              </span>
            ))}
          </div>
          <p className="font-body text-[11px] text-light-on-surface-variant">
            Configured by Admin in Supplier Feeds for {activeBuyerFeedPermission.customerName || profile.companyName}.
          </p>
        </section>

        {/* KYC Expiry & Admin Reminder */}
        <section
          aria-label="KYC expiry and admin reminder"
          className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-title-md text-light-tertiary shrink-0" aria-hidden="true">
                notification_important
              </span>
              <h2 className="font-title text-title-md text-light-on-surface truncate">
                KYC Expiry &amp; Admin Reminder
              </h2>
            </div>
            <span
              className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-label-sm tabular-nums ${
                expiredCount > 0
                  ? 'bg-light-error-container text-light-error'
                  : 'bg-light-secondary-container text-light-on-secondary-container'
              }`}
            >
              {expiredCount > 0 ? `${expiredCount} Expired` : 'All Valid'}
            </span>
          </div>

          <p className="font-body text-label-sm text-light-on-surface-variant">
            {expiredDoc
              ? `Admin Reminder: ${expiredDoc.title} expired on ${expiredDoc.expiryDate || '15 Nov 2026'}. Upload renewed document or send reminder.`
              : 'All buyer KYC documents are active and verified.'}
          </p>

          <div className="flex flex-col divide-y divide-light-surface-container">
            {kycDocs.slice(0, 3).map((doc) => (
              <div key={doc.id} className="py-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-body text-label-sm text-light-on-surface truncate">{doc.title}</p>
                  <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                    Exp: {doc.expiryDate || '30 Jun 2027'}
                  </p>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-[11px] ${
                    doc.expiryStatus === 'Expired'
                      ? 'bg-light-error-container text-light-error'
                      : doc.expiryStatus === 'Expiring Soon'
                        ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                        : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  {doc.expiryStatus || 'Valid'}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <label className="py-2 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-sm text-center cursor-pointer hover:opacity-95 transition-opacity">
              Upload Renewed Doc
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleRenewKycUpload}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() => showToast('KYC renewal reminder sent to Trade Desk Admin')}
              className="py-2 px-3 rounded border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary transition-colors"
            >
              Remind Admin
            </button>
          </div>
        </section>

        {/* Trade Activity Shortcut */}
        <section aria-label="Trade activity shortcut">
          <button
            type="button"
            onClick={() => navigateTo('memos')}
            className="w-full rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex items-center justify-between gap-gutter-sm hover:border-light-primary transition-colors duration-state-change ease-state-change text-left"
          >
            <div className="flex items-center gap-gutter-md min-w-0">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container shrink-0">
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  assignment
                </span>
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-title text-title-md text-light-on-surface truncate">
                  {t('Memos & Consignments')}
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  {memos.length} Memos · {offers.length} Offers · {activeHolds.length} Holds · {orders.length} Orders
                </span>
              </div>
            </div>
            <span className="material-symbols-outlined text-title-lg text-light-primary shrink-0" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </section>

        {/* Customer Contact & Trade Details */}
        <section
          aria-label="Customer details"
          className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
        >
          <h2 className="font-title text-title-md text-light-on-surface">Trade &amp; Contact Details</h2>
          <dl className="grid grid-cols-1 gap-2 text-label-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Email</dt>
              <dd className="font-body text-label-sm text-light-on-surface">{profile.email}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Phone</dt>
              <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">{profile.phone}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Trade / GST</dt>
              <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">{profile.gst}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Delivery Vault</dt>
              <dd className="font-body text-label-sm text-light-on-surface text-right">{profile.bourseAddress}</dd>
            </div>
          </dl>
        </section>

        {/* Regional Settings */}
        <section aria-label="Regional settings" className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">{t('Regional settings')}</h2>
          <div className="rounded-md border border-light-outline-variant bg-light-surface divide-y divide-light-surface-container overflow-hidden">
            <label className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors cursor-pointer">
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  translate
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">
                  {t('App language')}
                </span>
              </span>
              <select
                value={language}
                onChange={(e) => {
                  const next = e.target.value as LanguageCode;
                  setLanguage(next);
                  showToast(`Language updated to ${LANGUAGE_LABELS[next]}`);
                }}
                aria-label="App language"
                className="border-0 bg-transparent p-0 pr-1 font-label text-label-md text-light-on-surface-variant focus:outline-none cursor-pointer text-right"
              >
                {(Object.keys(LANGUAGE_LABELS) as LanguageCode[]).map((code) => (
                  <option key={code} value={code}>
                    {LANGUAGE_LABELS[code]}
                  </option>
                ))}
              </select>
            </label>

            <label className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors cursor-pointer">
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  attach_money
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">
                  {t('Display currency')}
                </span>
              </span>
              <select
                value={currency}
                onChange={(e) => {
                  const next = e.target.value as CurrencyCode;
                  setCurrency(next);
                  showToast(`Display currency switched to ${next}`);
                }}
                aria-label="Display currency"
                className="border-0 bg-transparent p-0 pr-1 font-label text-label-md text-light-on-surface-variant focus:outline-none cursor-pointer text-right tabular-nums"
              >
                {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((code) => (
                  <option key={code} value={code}>
                    {code} ({CURRENCY_RATES[code].symbol})
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        {/* Other Settings */}
        <section aria-label="Other settings" className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">{t('Other settings')}</h2>
          <div className="rounded-md border border-light-outline-variant bg-light-surface divide-y divide-light-surface-container overflow-hidden">
            <button
              type="button"
              onClick={() => openModal('personal')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  person
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">Personal Settings</span>
              </span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('company-settings')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  account_balance
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">
                  {t('Company Settings')}
                </span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  KYC Docs
                </span>
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                  chevron_right
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => openModal('addresses')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  location_on
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">Delivery addresses</span>
              </span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={() => openModal('password')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  lock
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">Password Settings</span>
              </span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={() => openModal('security')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  shield
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">{t('Security')}</span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="font-label text-label-sm text-light-primary">
                  {twoFaEnabled ? '2FA On' : '2FA Off'}
                </span>
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                  chevron_right
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => openModal('notifications')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  notifications
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">{t('Notifications')}</span>
              </span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={() => openModal('email-alerts')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  mail
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">
                  {t('Email notifications')}
                </span>
              </span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={() => (userRole === 'admin' ? navigateTo('admin-profile') : openModal('users'))}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  group
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">
                  {t('User Management')}
                </span>
              </span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={() => openModal('qc')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  workspace_premium
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">
                  Default QC Requirements
                </span>
              </span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </section>

        {/* Help & Support */}
        <section aria-label="Help and support" className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">{t('Help & Support')}</h2>
          <div className="rounded-md border border-light-outline-variant bg-light-surface divide-y divide-light-surface-container overflow-hidden">
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  headset_mic
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">{t('Live chat')}</span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  ONLINE
                </span>
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                  chevron_right
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigateTo('contact-us')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  call
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">Contact Trade Desk</span>
              </span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={() => openModal('faqs')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  help
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">FAQs</span>
              </span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>
          </div>
        </section>

        {/* Sign Out */}
        <button
          type="button"
          onClick={signOut}
          className="w-full py-3 rounded-md border border-light-error/40 bg-light-surface text-light-error font-label text-label-lg hover:bg-light-error-container/40 transition-colors"
        >
          {t('Sign Out')}
        </button>
      </main>

      <BottomNav variant="5-tab-trade" />

      {/* Interactive Settings Modal */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-light-on-surface/40 p-3"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between pb-2 border-b border-light-surface-container">
              <h3 className="font-title text-title-md text-light-on-surface">
                {modal === 'personal' && 'Personal Settings'}
                {modal === 'addresses' && 'Delivery Vault Address'}
                {modal === 'password' && 'Password Settings'}
                {modal === 'security' && 'Account Security'}
                {modal === 'notifications' && 'Trade Notifications'}
                {modal === 'email-alerts' && 'Email Preferences'}
                {modal === 'users' && 'Authorized Signatories'}
                {modal === 'qc' && 'Default QC Requirements'}
                {modal === 'faqs' && 'Trade FAQs'}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Close settings modal"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>

            {modal === 'personal' && (
              <div className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Full Name</span>
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Email</span>
                  <input
                    type="email"
                    value={draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Phone</span>
                  <input
                    type="text"
                    value={draftPhone}
                    onChange={(e) => setDraftPhone(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    updateProfile({ name: draftName, email: draftEmail, phone: draftPhone });
                    showToast('Personal contact details updated');
                    setModal(null);
                  }}
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Save Changes
                </button>
              </div>
            )}

            {modal === 'addresses' && (
              <div className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Primary Vault Delivery</span>
                  <textarea
                    rows={3}
                    value={draftAddress}
                    onChange={(e) => setDraftAddress(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    updateProfile({ bourseAddress: draftAddress });
                    showToast('Delivery vault address saved');
                    setModal(null);
                  }}
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Update Vault Address
                </button>
              </div>
            )}

            {modal === 'password' && (
              <div className="flex flex-col gap-3">
                <input
                  type="password"
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  placeholder="Current password"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                />
                <input
                  type="password"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (newPwd.trim().length < 6) {
                      showToast('Password must be at least 6 characters');
                      return;
                    }
                    setCurrentPwd('');
                    setNewPwd('');
                    showToast('Trade account password updated');
                    setModal(null);
                  }}
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Update Password
                </button>
              </div>
            )}

            {modal === 'security' && (
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between rounded border border-light-outline-variant p-3">
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">Two-Factor Auth (2FA)</p>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      Require OTP for wire &amp; memo approvals
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTwoFaEnabled((v) => !v);
                      showToast(`2FA ${!twoFaEnabled ? 'enabled' : 'disabled'}`);
                    }}
                    className={`px-3 py-1.5 rounded font-label text-label-sm ${
                      twoFaEnabled
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant text-light-on-surface'
                    }`}
                  >
                    {twoFaEnabled ? 'Enabled' : 'Disabled'}
                  </button>
                </div>
              </div>
            )}

            {modal === 'notifications' && (
              <div className="flex items-center justify-between rounded border border-light-outline-variant p-3">
                <div>
                  <p className="font-label text-label-md text-light-on-surface">Hold &amp; Counter Push Alerts</p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    Instant alerts 2h before hold expiry
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPushAlerts((v) => !v);
                    showToast(`Push notifications ${!pushAlerts ? 'on' : 'off'}`);
                  }}
                  className={`px-3 py-1.5 rounded font-label text-label-sm ${
                    pushAlerts
                      ? 'bg-light-primary text-light-on-primary'
                      : 'border border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  {pushAlerts ? 'Active' : 'Muted'}
                </button>
              </div>
            )}

            {modal === 'email-alerts' && (
              <div className="flex items-center justify-between rounded border border-light-outline-variant p-3">
                <div>
                  <p className="font-label text-label-md text-light-on-surface">Daily Stock &amp; Invoice PDFs</p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    Sent to {profile.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEmailAlerts((v) => !v);
                    showToast(`Email alerts ${!emailAlerts ? 'enabled' : 'paused'}`);
                  }}
                  className={`px-3 py-1.5 rounded font-label text-label-sm ${
                    emailAlerts
                      ? 'bg-light-primary text-light-on-primary'
                      : 'border border-light-outline-variant text-light-on-surface'
                  }`}
                >
                  {emailAlerts ? 'Subscribed' : 'Paused'}
                </button>
              </div>
            )}

            {modal === 'users' && (
              <div className="flex flex-col gap-2">
                <div className="rounded border border-light-outline-variant p-3 flex items-center justify-between">
                  <div>
                    <p className="font-label text-label-md text-light-on-surface">{profile.name}</p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant">Primary Buyer · Full Memo</p>
                  </div>
                  <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                    Active
                  </span>
                </div>
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Need additional sub-buyers for {profile.companyName}? Contact Trade Admin via Live Chat.
                </p>
              </div>
            )}

            {modal === 'qc' && (
              <div className="flex flex-col gap-3">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Mandatory Stone Inspection Preset
                  </span>
                  <input
                    type="text"
                    value={draftQc}
                    onChange={(e) => setDraftQc(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    updateProfile({ defaultQc: draftQc });
                    showToast('Default QC requirements saved');
                    setModal(null);
                  }}
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Save QC Preset
                </button>
              </div>
            )}

            {modal === 'faqs' && (
              <div className="flex flex-col gap-2.5 font-body text-label-md text-light-on-surface-variant">
                <div className="rounded border border-light-outline-variant p-3">
                  <p className="font-label text-light-on-surface">How long do holds stay active?</p>
                  <p className="text-label-sm mt-1">Select 1 hr, 5 hr, 12 hr, or 1 day holds directly from inventory or stone detail.</p>
                </div>
                <div className="rounded border border-light-outline-variant p-3">
                  <p className="font-label text-light-on-surface">How do 7-day consignment memos ship?</p>
                  <p className="text-label-sm mt-1">All memos ship via insured armored courier (Malca-Amit / Brinks) to verified vault offices.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
