import React, { useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { getAdminPortalUrl, getCustomerAppUrl } from '../config/portalConfig';
import { ASSETS, useApp } from '../context/AppContext';
import { CURRENCY_RATES, LANGUAGE_LABELS } from '../data/i18n';
import { CurrencyCode, LanguageCode } from '../types';
import { readSpreadsheetAsCsvText } from '../utils/excelParser';

type AdminModal =
  | null
  | 'personal'
  | 'desk'
  | 'vaults'
  | 'password'
  | 'security'
  | 'notifications'
  | 'email-alerts'
  | 'qc'
  | 'faqs'
  | 'add-admin';

type AdminProfileTab = 'admin' | 'supplier';
type AdminUploadMethod = 'csv' | 'ftp' | 'sftp' | 'api';
type MasterStockFilter = 'all' | 'own' | 'supplier' | 'memo';

const ADMIN_CSV_TEMPLATE =
  'StockID,Origin,Shape,Carat,Color,FancyColor,FancyIntensity,FancyOvertone,Clarity,Cut,Polish,Symmetry,Fluorescence,Shade,Milky,BGM,Lab,CertNumber,Location,PricePerCarat,TotalPrice,RapPct,CashPct,DepthPct,TablePct,Measurements,ImageLink,VideoLink,CertLink,MemoName,CustomerName\n' +
  'DDEAL-99401,Natural,Round,1.55,D,,,,VVS1,EX,EX,EX,None,None,None,No,GIA,2249182041,Mumbai,8400,13020,-24,-2,61.8,57,7.41x7.44x4.59,https://cdn.ddeal.trade/img/99401.jpg,https://cdn.ddeal.trade/vid/99401.mp4,https://gia.edu/report/2249182041,MEM-DEL-01,Kapadia Jewels\n' +
  'DDEAL-99402,Natural,Radiant,2.10,Fancy Intense Orangy Yellow,Yellow,Intense,Orangy,VS1,EX,EX,EX,Faint,None,None,No,GIA,2249182099,Mumbai,14500,30450,,-2,68.2,63,8.35x6.42x4.38,https://cdn.ddeal.trade/img/99402.jpg,https://cdn.ddeal.trade/vid/99402.mp4,https://gia.edu/report/2249182099,,';

export const AdminProfileScreen: React.FC = () => {
  const {
    memos,
    offers,
    activeHolds,
    kycApplicants,
    registeredUsers,
    activeAdminUser,
    addAdminAccount,
    updateAdminProfile,
    updateUserPassword,
    toggleBlockUser,
    removeUserAccount,
    currentUserId,
    markupClients,
    supplierMarkups,
    language,
    setLanguage,
    currency,
    setCurrency,
    navigateTo,
    setAdminConsoleTab,
    setAdminKycTab,
    setChatOpen,
    chatMessages,
    pcSavedAt,
    pcStorageStats,
    pcFolderSupported,
    linkedPcFolderName,
    linkPcFolder,
    loadFromPcFolder,
    unlinkPcFolder,
    exportPcBackup,
    importPcBackup,
    multiLinkSyncEnabled,
    cloudSyncActive,
    cloudSyncing,
    lastCloudSyncedAt,
    cloudSyncErrorMsg,
    firebaseUserEmail,
    toggleMultiLinkSync,
    forceCloudSyncNow,
    signOut,
    t,
    showToast,
    blindMode,
    setBlindMode,
    adminMediationOnly,
    setAdminMediationOnly,
    supplierUploadAccess,
    setSupplierUploadAccess,
    supplierFeeds,
    toggleSupplierFeed,
    supplierInvoices,
    approveSupplierPayout,
    adminMasterStock,
    toggleAdminMasterMemo,
    updateAdminMasterMemo,
    addAllAdminMasterMemo,
    exportAdminStockCsv,
    removeAdminMasterStockRow,
    publishCsvBatch,
    rapaportRoundSheet,
    rapaportPearSheet,
    allSupplierAccounts,
    getSupplierUploadPermission,
    updateSupplierUploadPermission,
    resetSupplierUploadPermission,
    supplierUploadRequests,
    approveSupplierUploadRequest,
    rejectSupplierUploadRequest,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminProfileTab>('admin');
  const [selectedPermSupplierKey, setSelectedPermSupplierKey] = useState<string>(
    () => allSupplierAccounts[0]?.supplierKey || ''
  );
  const [uploadMethod, setUploadMethod] = useState<AdminUploadMethod>('csv');
  const [masterFilter, setMasterFilter] = useState<MasterStockFilter>('all');
  const [masterSearchQuery, setMasterSearchQuery] = useState('');
  const [bulkMemoName, setBulkMemoName] = useState('');
  const [bulkCustomerName, setBulkCustomerName] = useState('');
  const [editingMemoRowId, setEditingMemoRowId] = useState<string | null>(null);
  const [draftRowMemoName, setDraftRowMemoName] = useState('');
  const [draftRowCustomerName, setDraftRowCustomerName] = useState('');
  const [confirmRemoveMasterId, setConfirmRemoveMasterId] = useState<string | null>(null);
  const [confirmRemoveAdminId, setConfirmRemoveAdminId] = useState<string | null>(null);
  const [modal, setModal] = useState<AdminModal>(null);
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);
  const [defaultQc, setDefaultQc] = useState('GIA / IGI / SSEF · Mandatory');
  const [twoFaEnabled, setTwoFaEnabled] = useState(true);
  const [pushAlerts, setPushAlerts] = useState(true);
  const [emailAlerts, setEmailAlerts] = useState(true);

  const [draftName, setDraftName] = useState(activeAdminUser.fullName);
  const [draftAdminTitle, setDraftAdminTitle] = useState(activeAdminUser.adminTitle || 'Super Admin');
  const [draftEmail, setDraftEmail] = useState(activeAdminUser.email);
  const [draftPhone, setDraftPhone] = useState(activeAdminUser.phone);
  const [draftCountry, setDraftCountry] = useState(activeAdminUser.country);
  const [draftHubs, setDraftHubs] = useState(activeAdminUser.hubs || 'Mumbai · Surat · Antwerp');
  const [draftAddress, setDraftAddress] = useState(activeAdminUser.address || '');
  const [draftTradeLicenseNo, setDraftTradeLicenseNo] = useState(activeAdminUser.tradeLicenseNo || '');
  const [draftDeskCode, setDraftDeskCode] = useState(activeAdminUser.deskCode || 'MUM-BKC-DESK-01');
  const [draftApprovalLimit, setDraftApprovalLimit] = useState(
    activeAdminUser.approvalLimit || '$1,000,000 / Memo'
  );
  const [draftQc, setDraftQc] = useState(defaultQc);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [pwdError, setPwdError] = useState<string | null>(null);

  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminPwd, setNewAdminPwd] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminPhone, setNewAdminPhone] = useState('');
  const [newAdminTitle, setNewAdminTitle] = useState('Trade Desk Admin');
  const [newAdminCountry, setNewAdminCountry] = useState('India · UAE');
  const [newAdminHubs, setNewAdminHubs] = useState('Mumbai · Dubai · Antwerp');
  const [newAdminDeskCode, setNewAdminDeskCode] = useState('');
  const [newAdminLimit, setNewAdminLimit] = useState('$500,000 / Memo');
  const [newAdminAddress, setNewAdminAddress] = useState('Diamond Deal LLC Trade Desk');
  const [newAdminIdNo, setNewAdminIdNo] = useState('DXB-DMCC-99104');
  const [addAdminError, setAddAdminError] = useState<string | null>(null);

  const adminTeamUsers = registeredUsers.filter((u) => u.role === 'admin');
  const isProtectedAdmin = (u: { userId: string; role: string }) => {
    const uid = u.userId.trim().toLowerCase();
    const cur = (currentUserId || '').trim().toLowerCase();
    return uid === 'admin' || (u.role === 'admin' && Boolean(cur) && uid === cur);
  };

  const pendingKycCount = kycApplicants.filter((k) => k.status === 'Pending').length;
  const blockedUsersCount = registeredUsers.filter((u) => Boolean(u.blocked)).length;
  const pendingPayoutCount = supplierInvoices.filter((i) => i.status !== 'Approved & Paid').length;
  const activeFeedsCount = supplierFeeds.filter((f) => f.active).length;

  const selectedSupplier =
    allSupplierAccounts.find((s) => s.supplierKey === selectedPermSupplierKey) ||
    allSupplierAccounts[0] ||
    null;
  const selectedSupplierPerm = selectedSupplier
    ? getSupplierUploadPermission(selectedSupplier.supplierCode, selectedSupplier.name)
    : null;
  const restrictedControlsCount = selectedSupplierPerm
    ? [
        selectedSupplierPerm.allowNaturalDiamonds,
        selectedSupplierPerm.allowLabGrownDiamonds,
        selectedSupplierPerm.allowGems,
        selectedSupplierPerm.allowJewellery,
        selectedSupplierPerm.allowCsvUpload,
        selectedSupplierPerm.allowSingleLot,
        selectedSupplierPerm.allowApiFtpSync,
        selectedSupplierPerm.allowPriceEdit,
        selectedSupplierPerm.allowMediaAndCerts,
      ].filter((v) => !v).length
    : 0;
  const pendingSupplierUploadRequests = supplierUploadRequests.filter(
    (r) => r.status === 'Pending'
  );

  const masterQ = masterSearchQuery.trim().toLowerCase();
  const filteredMasterStock = adminMasterStock.filter((row) => {
    if (masterFilter === 'own' && row.source !== 'own') return false;
    if (masterFilter === 'supplier' && row.source !== 'supplier') return false;
    if (masterFilter === 'memo' && !row.onMemo) return false;
    if (!masterQ) return true;
    return `${row.stockId} ${row.memoName || ''} ${row.customerName || ''} ${row.memoLabel || ''} ${row.title} ${row.lab} ${row.supplierName}`
      .toLowerCase()
      .includes(masterQ);
  });

  const initials = activeAdminUser.fullName
    .split(' ')
    .filter(Boolean)
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const openModal = (which: AdminModal, targetAdminId?: string) => {
    const target =
      (targetAdminId && registeredUsers.find((u) => u.id === targetAdminId)) || activeAdminUser;
    setEditingAdminId(target.id);
    setDraftName(target.fullName);
    setDraftAdminTitle(target.adminTitle || 'Trade Desk Admin');
    setDraftEmail(target.email);
    setDraftPhone(target.phone);
    setDraftCountry(target.country);
    setDraftHubs(target.hubs || 'Mumbai · Surat · Antwerp');
    setDraftAddress(target.address || '');
    setDraftTradeLicenseNo(target.tradeLicenseNo || '');
    setDraftDeskCode(target.deskCode || 'MUM-BKC-DESK-01');
    setDraftApprovalLimit(target.approvalLimit || '$1,000,000 / Memo');
    setDraftQc(defaultQc);
    setCurrentPwd('');
    setNewPwd('');
    setPwdError(null);
    setAddAdminError(null);
    setModal(which);
  };

  const openConsole = (tab: 'stock' | 'rapaport' | 'markup' | 'kyc') => {
    setAdminConsoleTab(tab);
    navigateTo('admin-console');
  };

  const downloadCsvTemplate = () => {
    const blob = new Blob([ADMIN_CSV_TEMPLATE], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ddeal_admin_stock_template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Downloaded admin CSV template');
  };

  const handleAdminCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await readSpreadsheetAsCsvText(file);
      const firstLine = (text.split(/\r?\n/)[0] || '').toLowerCase();
      const fileLower = file.name.toLowerCase();
      const detectedCat =
        /variety|colortone|cutshape/.test(firstLine) || fileLower.includes('gem')
          ? 'Gems'
          : /hallmark|settingstyle|metal/.test(firstLine) || fileLower.includes('jewel')
            ? 'Jewellery'
            : 'Diamonds';
      const res = publishCsvBatch(detectedCat, file.name, text);
      if (res.ok) {
        showToast(`Published ${res.addedCount} ${detectedCat} lot(s) live from ${file.name}`);
      }
    } catch {
      showToast('Could not read the selected Excel or CSV file.');
    }
    e.target.value = '';
  };

  const rapaportStatusBadge =
    rapaportRoundSheet && rapaportPearSheet
      ? 'Round & Pear Active'
      : rapaportRoundSheet
        ? 'Round PDF'
        : rapaportPearSheet
          ? 'Pear PDF'
          : 'Open Console';

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin pt-3 pb-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => navigateTo('diamond-search-criteria')}
            className="flex items-center gap-2 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            <AssetImage src={ASSETS.logo} alt="DDEAL logo" className="w-8 h-8 object-contain shrink-0" />
            <div className="flex flex-col min-w-0">
              <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight truncate">
                DDEAL
              </h1>
              <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                Admin Profile
              </span>
            </div>
          </button>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            aria-label="Live Buyer Chats"
            title="Live Buyer Chats"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              support_agent
            </span>
            <span
              className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-light-surface"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => openConsole('stock')}
            aria-label="Admin Operations Console"
            title="Admin Operations Console"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              settings
            </span>
          </button>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {/* Admin Account Overview Card */}
        <section
          aria-label="Admin account overview"
          className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-md"
        >
          <div className="flex items-start justify-between gap-gutter-sm">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary font-title text-title-md flex items-center justify-center shrink-0">
                {initials || 'RS'}
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="font-title text-title-md text-light-on-surface truncate">
                    {activeAdminUser.fullName}
                  </h2>
                  <span
                    className="material-symbols-outlined text-body-md text-light-primary shrink-0"
                    aria-label="Verified trade admin"
                  >
                    verified
                  </span>
                </div>
                <span className="font-body text-label-sm text-light-on-surface-variant truncate">
                  {activeAdminUser.companyName || 'DDEAL Trade Desk'} · {activeAdminUser.country}
                </span>
                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                  ID: {activeAdminUser.userId}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1.5 shrink-0">
              <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                {activeAdminUser.adminTitle || 'Super Admin'}
              </span>
              <button
                type="button"
                onClick={() => openModal('personal', activeAdminUser.id)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-[11px] text-light-primary hover:border-light-primary"
              >
                <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                  edit
                </span>
                <span>Edit Personal</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm pt-2 border-t border-light-surface-container">
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-light-on-surface-variant">Desk &amp; Access</span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums truncate">
                {activeAdminUser.deskCode}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-light-on-surface-variant">Assigned Hubs</span>
              <span className="font-label text-label-md text-light-on-surface truncate">
                {activeAdminUser.hubs || 'Mumbai · Surat · Antwerp'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-gutter-xs pt-2 border-t border-light-surface-container text-center">
            <button
              type="button"
              onClick={() => {
                setAdminKycTab('kyc');
                navigateTo('admin-kyc');
              }}
              className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container transition-colors"
            >
              <div className="font-mono text-mono-md text-light-tertiary tabular-nums">
                {pendingKycCount}
              </div>
              <div className="font-label text-label-sm text-light-on-surface-variant">KYC</div>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('memos')}
              className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container transition-colors"
            >
              <div className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {memos.length}
              </div>
              <div className="font-label text-label-sm text-light-on-surface-variant">{t('Memos')}</div>
            </button>
            <button
              type="button"
              onClick={() => navigateTo('memos')}
              className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container transition-colors"
            >
              <div className="font-mono text-mono-md text-light-primary tabular-nums">
                {offers.length}
              </div>
              <div className="font-label text-label-sm text-light-on-surface-variant">Offers</div>
            </button>
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container transition-colors"
            >
              <div className="font-mono text-mono-md text-light-primary tabular-nums">{chatMessages.length}</div>
              <div className="font-label text-label-sm text-light-on-surface-variant">Chats</div>
            </button>
          </div>
        </section>

        {/* PC Local Space Storage, Live PC Sync & Backup */}
        <section
          aria-label="PC local space storage and backup"
          className="rounded-md border border-emerald-200 bg-emerald-50 p-3 flex flex-col gap-2.5"
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="material-symbols-outlined text-title-md shrink-0 text-emerald-700"
                aria-hidden="true"
              >
                hard_drive
              </span>
              <div className="min-w-0">
                <p className="font-label text-label-md text-emerald-900 truncate">
                  PC Local Space Only · Live Across PC Tabs
                </p>
                <p className="font-body text-label-sm text-emerald-800">
                  Stored on this PC ({pcStorageStats.usedMB} MB used · {pcStorageStats.quotaMB} MB space{pcSavedAt ? ` · Saved ${pcSavedAt}` : ''})
                  {linkedPcFolderName ? ` · Folder: ${linkedPcFolderName}` : ''}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-black/10">
            <button
              type="button"
              onClick={exportPcBackup}
              className="inline-flex items-center gap-1 rounded bg-light-primary px-2.5 py-1.5 font-label text-label-sm text-light-on-primary hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                download
              </span>
              <span>Save PC Backup</span>
            </button>
            <label className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-label text-label-sm text-light-on-surface hover:border-light-primary cursor-pointer">
              <span className="material-symbols-outlined text-[15px] text-light-primary" aria-hidden="true">
                upload_file
              </span>
              <span>Restore Backup</span>
              <input
                type="file"
                accept=".json,application/json"
                className="sr-only"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  await importPcBackup(file);
                }}
              />
            </label>
            {pcFolderSupported && (
              <>
                <button
                  type="button"
                  onClick={() => void linkPcFolder()}
                  className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-label text-label-sm text-light-on-surface hover:border-light-primary"
                >
                  <span className="material-symbols-outlined text-[15px] text-light-primary" aria-hidden="true">
                    folder_open
                  </span>
                  <span>{linkedPcFolderName ? 'Change PC Folder' : 'Link PC Folder'}</span>
                </button>
                {linkedPcFolderName && (
                  <>
                    <button
                      type="button"
                      onClick={() => void loadFromPcFolder()}
                      className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-label text-label-sm text-light-on-surface hover:border-light-primary"
                    >
                      <span className="material-symbols-outlined text-[15px] text-light-primary" aria-hidden="true">
                        sync
                      </span>
                      <span>Load Folder</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void unlinkPcFolder()}
                      className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1.5 font-label text-label-sm text-light-on-surface-variant hover:border-light-error hover:text-light-error"
                    >
                      <span>Unlink</span>
                    </button>
                  </>
                )}
              </>
            )}
            <PWAInstallButton compact allowDesktopGuide label="Install on PC" />
          </div>

          {/* Optional Live Sync to Phone & Shared Links */}
          <div className="pt-2 border-t border-black/10 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-label text-label-sm text-emerald-950">
                  Live Sync to Phone &amp; Every Shared Link
                </p>
                <p className="font-body text-[11px] text-emerald-800">
                  {multiLinkSyncEnabled && cloudSyncActive
                    ? `Active (${firebaseUserEmail || 'Google'})${cloudSyncing ? ' · Syncing...' : lastCloudSyncedAt ? ` · ${lastCloudSyncedAt}` : ''}`
                    : 'Off (PC Local Space Only). Turn on if you want your phone & shared links updated live too.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void toggleMultiLinkSync()}
                className={`shrink-0 px-3 py-1.5 rounded font-label text-label-sm border transition-colors ${
                  multiLinkSyncEnabled && cloudSyncActive
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-light-surface text-light-on-surface border-light-outline-variant hover:border-light-primary'
                }`}
              >
                {multiLinkSyncEnabled && cloudSyncActive ? 'Live Sync ON' : 'Turn On Live Link'}
              </button>
            </div>
            {cloudSyncErrorMsg && (
              <p className="font-body text-[11px] text-amber-900 bg-amber-100 rounded px-2 py-1">
                Live link notice: {cloudSyncErrorMsg}
              </p>
            )}
            {multiLinkSyncEnabled && cloudSyncActive && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    const ok = await forceCloudSyncNow();
                    showToast(ok ? 'Synced across all links' : 'Unable to sync links');
                  }}
                  className="inline-flex items-center gap-1 rounded border border-emerald-300 bg-white px-2.5 py-1 font-label text-label-sm text-emerald-900 hover:bg-emerald-100"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    sync
                  </span>
                  <span>Sync All Links Now</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const liveUrl = getCustomerAppUrl();
                    try {
                      await navigator.clipboard.writeText(liveUrl);
                      showToast('Buyer app link copied');
                    } catch {
                      showToast(liveUrl);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1 font-label text-label-sm text-light-on-surface hover:border-light-primary"
                >
                  <span className="material-symbols-outlined text-[15px] text-light-primary" aria-hidden="true">
                    content_copy
                  </span>
                  <span>Copy Buyer App Link</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const portalUrl = getAdminPortalUrl();
                    try {
                      await navigator.clipboard.writeText(portalUrl);
                      showToast('Admin & Supplier Portal link copied');
                    } catch {
                      showToast(portalUrl);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1 font-label text-label-sm text-light-on-surface hover:border-light-primary"
                >
                  <span className="material-symbols-outlined text-[15px] text-light-primary" aria-hidden="true">
                    admin_panel_settings
                  </span>
                  <span>Copy Portal Link</span>
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Admin / Supplier Section Switcher */}
        <div
          role="tablist"
          aria-label="Admin workspace sections"
          className="grid grid-cols-2 gap-1 p-1 rounded-md border border-light-outline-variant bg-light-surface"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'admin'}
            onClick={() => setActiveTab('admin')}
            className={`py-2 px-3 rounded font-label text-label-md transition-colors ${
              activeTab === 'admin'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            Admin Desk
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'supplier'}
            onClick={() => setActiveTab('supplier')}
            className={`py-2 px-3 rounded font-label text-label-md transition-colors flex items-center justify-center gap-1.5 ${
              activeTab === 'supplier'
                ? 'bg-light-primary text-light-on-primary'
                : 'text-light-on-surface-variant hover:bg-light-surface-container-low'
            }`}
          >
            <span>Supplier &amp; Feeds</span>
            {pendingPayoutCount > 0 && (
              <span
                className={`px-1.5 py-0.2 rounded-sm font-mono text-[10px] tabular-nums ${
                  activeTab === 'supplier'
                    ? 'bg-light-on-primary text-light-primary'
                    : 'bg-light-tertiary-container text-light-on-tertiary-container'
                }`}
              >
                {pendingPayoutCount}
              </span>
            )}
          </button>
        </div>

        {activeTab === 'admin' ? (
          <>
            {/* Admin Operations Quick Tools */}
            <section aria-label="Admin operations workspace" className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">Admin Operations</h2>
                <button
                  type="button"
                  onClick={() => openConsole('stock')}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  Open Console
                </button>
              </div>
              <div className="grid grid-cols-2 gap-gutter-xs">
                <button
                  type="button"
                  onClick={() => openConsole('stock')}
                  className="rounded-md border border-light-outline-variant bg-light-surface p-2.5 flex flex-col items-start gap-1 text-left hover:border-light-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                    upload_file
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface">Upload Stock</span>
                  <span className="font-body text-[11px] text-light-on-surface-variant">CSV &amp; Single Lot</span>
                </button>
                <button
                  type="button"
                  onClick={() => openConsole('rapaport')}
                  className="rounded-md border border-light-outline-variant bg-light-surface p-2.5 flex flex-col items-start gap-1 text-left hover:border-light-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                    picture_as_pdf
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface">Rapaport PDF</span>
                  <span className="font-mono text-[11px] text-light-primary truncate">
                    {rapaportStatusBadge}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminKycTab('kyc');
                    navigateTo('admin-kyc');
                  }}
                  className="rounded-md border border-light-outline-variant bg-light-surface p-2.5 flex flex-col items-start gap-1 text-left hover:border-light-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-title-lg text-light-tertiary" aria-hidden="true">
                    verified_user
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface">KYC Queue</span>
                  <span className="font-mono text-[11px] text-light-tertiary tabular-nums">
                    {pendingKycCount} Pending
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('admin-markup')}
                  className="rounded-md border border-light-outline-variant bg-light-surface p-2.5 flex flex-col items-start gap-1 text-left hover:border-light-primary transition-colors"
                >
                  <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                    percent
                  </span>
                  <span className="font-label text-label-sm text-light-on-surface">Price Markup</span>
                  <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums truncate max-w-full">
                    {markupClients.length} Cust · {supplierMarkups.length} Sup
                  </span>
                </button>
              </div>
            </section>

            {/* User IDs & Access Control Shortcut */}
            <section aria-label="User IDs and access control">
              <button
                type="button"
                onClick={() => {
                  setAdminKycTab('users');
                  navigateTo('admin-kyc');
                }}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex items-center justify-between gap-gutter-sm hover:border-light-primary transition-colors text-left"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      manage_accounts
                    </span>
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      User IDs &amp; Access Control
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {registeredUsers.length} User IDs · {blockedUsersCount} Blocked · Block or Remove
                    </span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-title-lg text-light-primary shrink-0" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </section>

            {/* Admin Operations Shortcut */}
            <section aria-label="Memo and approval queue">
              <button
                type="button"
                onClick={() => navigateTo('memos')}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex items-center justify-between gap-gutter-sm hover:border-light-primary transition-colors text-left"
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded bg-light-secondary-container text-light-on-secondary-container shrink-0">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      assignment_turned_in
                    </span>
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md text-light-on-surface truncate">
                      Memo &amp; Approval Queue
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                      {memos.length} Memos · {offers.length} Offers · {activeHolds.length} Holds · {pendingKycCount} KYC
                    </span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-title-lg text-light-primary shrink-0" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </section>

            {/* Holds, Memos & Approvals (Supplier Visible) */}
            <section aria-label="Customer and company holds, memos, and approvals" className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">Holds, Memos &amp; Approvals</h2>
                <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {activeHolds.length + memos.length + offers.length} Active
                </span>
              </div>
              {activeHolds.length === 0 && memos.length === 0 && offers.length === 0 ? (
                <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface p-4 text-center">
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    No active holds, memos, or approvals yet.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  {activeHolds.map((h) => (
                    <article
                      key={`hold-${h.itemId}`}
                      className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-mono-sm text-light-primary font-semibold">
                          {h.stockId} · {h.location}
                        </span>
                        <span className="px-2 py-0.5 rounded-sm bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm">
                          Hold · {h.status}
                        </span>
                      </div>
                      <span className="font-body text-label-sm text-light-on-surface">
                        {h.title} · ${h.totalPrice.toLocaleString()}
                      </span>
                      <div className="pt-1.5 border-t border-light-surface-container flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm text-light-on-surface-variant truncate">{h.subtitle}</span>
                        <span className="font-label text-label-sm text-light-primary shrink-0">{h.expiresLabel}</span>
                      </div>
                    </article>
                  ))}
                  {memos.map((m) => (
                    <article
                      key={m.id}
                      className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-mono-sm text-light-primary font-semibold">
                          {m.stockId} · {m.location}
                        </span>
                        <span className="px-2 py-0.5 rounded-sm bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm">
                          Memo · {m.id}
                        </span>
                      </div>
                      <span className="font-body text-label-sm text-light-on-surface">
                        {m.title} · ${m.totalPrice.toLocaleString()}
                      </span>
                      <div className="pt-1.5 border-t border-light-surface-container flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm text-light-on-surface-variant truncate">{m.status}</span>
                        <span className="font-label text-label-sm text-light-primary shrink-0">{m.dueLabel}</span>
                      </div>
                    </article>
                  ))}
                  {offers.map((o) => (
                    <article
                      key={o.id}
                      className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-mono-sm text-light-primary font-semibold">
                          {o.stockId} · {o.id}
                        </span>
                        <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                          {o.status}
                        </span>
                      </div>
                      <span className="font-body text-label-sm text-light-on-surface">
                        {o.title} · Offer ${o.offerPrice.toLocaleString()}
                      </span>
                      <div className="pt-1.5 border-t border-light-surface-container flex items-center justify-between gap-2">
                        <span className="font-label text-label-sm text-light-on-surface-variant truncate">{o.subtitle}</span>
                        <span className="font-label text-label-sm text-light-primary shrink-0">{o.timestampLabel}</span>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            {/* Admin & Desk Details */}
            <section aria-label="Admin details" className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface">Admin &amp; Desk Details</h2>
                <button
                  type="button"
                  onClick={() => openModal('personal', activeAdminUser.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-primary hover:border-light-primary"
                >
                  <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                    edit
                  </span>
                  <span>Edit All Details</span>
                </button>
              </div>
              <dl className="rounded-md border border-light-outline-variant bg-light-surface divide-y divide-light-surface-container">
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-gutter-sm">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Full Name</dt>
                  <dd className="font-body text-label-md text-light-on-surface text-right">
                    {activeAdminUser.fullName}
                  </dd>
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-gutter-sm">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Admin Title</dt>
                  <dd className="font-body text-label-md text-light-on-surface text-right">
                    {activeAdminUser.adminTitle || 'Super Admin'}
                  </dd>
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-gutter-sm">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Email</dt>
                  <dd className="font-body text-label-md text-light-on-surface text-right">
                    {activeAdminUser.email}
                  </dd>
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-gutter-sm">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Phone</dt>
                  <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums text-right">
                    {activeAdminUser.phone}
                  </dd>
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-gutter-sm">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Country</dt>
                  <dd className="font-body text-label-md text-light-on-surface text-right">
                    {activeAdminUser.country}
                  </dd>
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-gutter-sm">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Assigned Hubs</dt>
                  <dd className="font-body text-label-md text-light-on-surface text-right">
                    {activeAdminUser.hubs || 'Mumbai · Surat · Antwerp'}
                  </dd>
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-gutter-sm">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Desk Code</dt>
                  <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums text-right">
                    {activeAdminUser.deskCode}
                  </dd>
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-gutter-sm">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Approval Limit</dt>
                  <dd className="font-mono text-mono-sm text-light-primary tabular-nums text-right">
                    {activeAdminUser.approvalLimit}
                  </dd>
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-gutter-sm">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Trade / ID No</dt>
                  <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums text-right">
                    {activeAdminUser.tradeLicenseNo || '—'}
                  </dd>
                </div>
                <div className="px-3.5 py-2.5 flex items-center justify-between gap-gutter-sm">
                  <dt className="font-label text-label-sm text-light-on-surface-variant">Desk Address</dt>
                  <dd className="font-body text-label-sm text-light-on-surface text-right">
                    {activeAdminUser.address || '—'}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Admin Team & Add More Admins */}
            <section aria-label="Admin team management" className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-col">
                  <h2 className="font-title text-title-md text-light-on-surface">
                    Admin Team ({adminTeamUsers.length})
                  </h2>
                  <span className="font-body text-[11px] text-light-on-surface-variant">
                    Add more Admin IDs or edit any Admin&apos;s personal details
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => openModal('add-admin')}
                  className="shrink-0 inline-flex items-center gap-1 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                >
                  <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                    person_add
                  </span>
                  <span>+ Add Admin</span>
                </button>
              </div>

              <div className="flex flex-col gap-2">
                {adminTeamUsers.map((adm) => {
                  const protectedSelfOrPrimary = isProtectedAdmin(adm);
                  const isActiveSession =
                    adm.id === activeAdminUser.id ||
                    adm.userId.trim().toLowerCase() === (currentUserId || '').trim().toLowerCase();

                  return (
                    <article
                      key={adm.id}
                      className={`rounded-md border bg-light-surface p-3 flex flex-col gap-2 ${
                        adm.blocked
                          ? 'border-light-error/50 bg-light-error-container/10'
                          : isActiveSession
                            ? 'border-light-primary/60'
                            : 'border-light-outline-variant'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-title text-title-md text-light-on-surface truncate">
                              {adm.fullName}
                            </span>
                            <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[11px]">
                              {adm.adminTitle || 'Admin'}
                            </span>
                            {isActiveSession && (
                              <span className="px-1.5 py-0.5 rounded-sm bg-light-primary text-light-on-primary font-label text-[10px]">
                                Current
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-mono-sm text-light-primary mt-0.5">
                            User ID: {adm.userId} {adm.deskCode ? `· ${adm.deskCode}` : ''}
                          </p>
                          <p className="font-body text-[11px] text-light-on-surface-variant truncate">
                            {adm.email} · {adm.phone}
                          </p>
                          <p className="font-body text-[11px] text-light-on-surface-variant truncate">
                            {adm.hubs || adm.country}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-[11px] ${
                            adm.blocked
                              ? 'bg-red-50 text-red-700 border border-red-200'
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {adm.blocked ? 'Blocked' : 'Active'}
                        </span>
                      </div>

                      {confirmRemoveAdminId === adm.id ? (
                        <div className="pt-2 border-t border-light-surface-container flex items-center justify-between gap-2">
                          <span className="font-label text-label-sm text-light-error">
                            Remove Admin {adm.userId}?
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                removeUserAccount(adm.id);
                                setConfirmRemoveAdminId(null);
                              }}
                              className="px-2.5 py-1 rounded bg-light-error text-white font-label text-[11px]"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveAdminId(null)}
                              className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-[11px] text-light-on-surface"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="pt-2 border-t border-light-surface-container flex items-center justify-between gap-1.5 flex-wrap">
                          <button
                            type="button"
                            onClick={() => openModal('personal', adm.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-[11px] text-light-primary hover:border-light-primary"
                          >
                            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                              edit
                            </span>
                            <span>Edit Details</span>
                          </button>

                          {protectedSelfOrPrimary ? (
                            <span className="font-label text-[11px] text-light-on-surface-variant">
                              {adm.userId.trim().toLowerCase() === 'admin'
                                ? 'Primary Admin Protected'
                                : 'Active Session'}
                            </span>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => toggleBlockUser(adm.id)}
                                className={`px-2.5 py-1 rounded border font-label text-[11px] ${
                                  adm.blocked
                                    ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                    : 'border-amber-300 bg-amber-50 text-amber-900'
                                }`}
                              >
                                {adm.blocked ? 'Unblock' : 'Block'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveAdminId(adm.id)}
                                className="px-2.5 py-1 rounded border border-light-error/40 bg-light-surface text-light-error font-label text-[11px]"
                              >
                                Remove
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>

            {/* Admin Stock Upload (CSV, FTP, SFTP, API) */}
            <section aria-label="Admin stock upload methods" className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">Admin Stock Upload</h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  CSV · FTP · SFTP · API
                </span>
              </div>
              <div className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-3">
                <div className="grid grid-cols-4 gap-1 p-1 rounded bg-light-surface-container-low">
                  {(['csv', 'ftp', 'sftp', 'api'] as AdminUploadMethod[]).map((method) => (
                    <button
                      key={method}
                      type="button"
                      onClick={() => setUploadMethod(method)}
                      className={`py-1.5 rounded font-label text-label-sm uppercase transition-colors ${
                        uploadMethod === method
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>

                {uploadMethod === 'csv' && (
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="material-symbols-outlined text-title-md text-light-primary" aria-hidden="true">
                          upload_file
                        </span>
                        <div className="min-w-0">
                          <p className="font-label text-label-md text-light-on-surface truncate">
                            Bulk CSV / Excel Upload
                          </p>
                          <p className="font-body text-[11px] text-light-on-surface-variant truncate">
                            .csv, .xlsx · Own Inventory Ready (Image/Video/Cert links)
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={downloadCsvTemplate}
                        className="py-2 px-3 rounded border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:border-light-primary transition-colors"
                      >
                        Template CSV
                      </button>
                      <label className="py-2 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-sm text-center cursor-pointer hover:opacity-95 transition-opacity">
                        Upload CSV
                        <input
                          type="file"
                          accept=".csv,.xlsx,.xls,.txt"
                          onChange={handleAdminCsvUpload}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                )}

                {uploadMethod === 'ftp' && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md text-light-on-surface">DDEAL Own Inventory FTP</span>
                      <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[11px]">
                        Connected
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-light-on-surface-variant">
                      ftp://ftp.ddeal.trade:21 · User: admin_own_stock · /admin/own_stock.csv
                    </p>
                    <button
                      type="button"
                      onClick={() => publishCsvBatch('Diamonds', 'admin_ftp_own_stock.csv')}
                      className="py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                    >
                      Test &amp; Pull FTP
                    </button>
                  </div>
                )}

                {uploadMethod === 'sftp' && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md text-light-on-surface">DDEAL Own Inventory SFTP</span>
                      <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[11px]">
                        SSH Key
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-light-on-surface-variant">
                      sftp://ftp.ddeal.trade:22 · User: admin_own_sftp · /sftp/own_stock.csv
                    </p>
                    <button
                      type="button"
                      onClick={() => publishCsvBatch('Diamonds', 'admin_sftp_own_stock.csv')}
                      className="py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                    >
                      Test &amp; Pull SFTP
                    </button>
                  </div>
                )}

                {uploadMethod === 'api' && (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md text-light-on-surface">DDEAL Stock Sync REST API</span>
                      <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[11px]">
                        Live · 5m
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-light-on-surface-variant">
                      POST /v2/admin/stock/sync · Bearer Token · {adminMasterStock.length} active lots
                    </p>
                    <button
                      type="button"
                      onClick={() => publishCsvBatch('Diamonds', 'api_stock_sync.csv')}
                      className="py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                    >
                      Sync API Now
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => navigateTo('diamond-inventory')}
                  className="pt-2 border-t border-light-surface-container flex items-center justify-center gap-1.5 font-label text-label-sm text-light-primary hover:underline"
                >
                  <span>View Live Stock in Search</span>
                  <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                    arrow_forward
                  </span>
                </button>
              </div>
            </section>
          </>
        ) : (
          <>
            {/* Supplier Invoice & Payout Approvals */}
            <section aria-label="Supplier invoice and payout approvals" className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">Supplier Invoice &amp; Payout</h2>
                <span className="px-2 py-0.5 rounded-sm bg-light-tertiary-container text-light-on-tertiary-container font-label text-[11px] tabular-nums">
                  {pendingPayoutCount} Pending
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {supplierInvoices.length === 0 ? (
                  <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface p-4 text-center">
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      No supplier invoices or payout requests yet.
                    </p>
                  </div>
                ) : (
                  supplierInvoices.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-title text-label-md text-light-on-surface truncate">
                            {inv.id} · {inv.supplierName}
                          </p>
                          <p className="font-mono text-[11px] text-light-on-surface-variant truncate">
                            {inv.saleRef} · {inv.stockId} · {inv.currency} · {inv.taxLabel}
                          </p>
                        </div>
                        <span className="font-mono text-mono-md text-light-primary font-semibold tabular-nums shrink-0">
                          ${inv.amountUsd.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-surface-container">
                        <span className="font-body text-[11px] text-light-on-surface-variant truncate">
                          {inv.status === 'Approved & Paid'
                            ? `Paid · ${inv.utrRef || 'UTR Settled'}`
                            : `${inv.fileName} · Awaiting Admin release`}
                        </span>
                        {inv.status !== 'Approved & Paid' ? (
                          <button
                            type="button"
                            onClick={() => approveSupplierPayout(inv.id)}
                            className="shrink-0 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:opacity-95 transition-opacity"
                          >
                            Approve &amp; Release Payout
                          </button>
                        ) : (
                          <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[11px]">
                            Settled
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Supplier Feeds (Nivoda Style) */}
            <section aria-label="Supplier feeds and blind marketplace controls" className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">Supplier Feeds (Nivoda Style)</h2>
                <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[11px] tabular-nums">
                  {activeFeedsCount} Active
                </span>
              </div>

              <div className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-3">
                {/* Blind Marketplace Mode */}
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="material-symbols-outlined text-title-md text-light-primary shrink-0 mt-0.5" aria-hidden="true">
                      visibility_off
                    </span>
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-light-on-surface">Blind Marketplace Mode</p>
                      <p className="font-body text-[11px] text-light-on-surface-variant">
                        Hide supplier name &amp; country from all customer views
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={blindMode}
                    onClick={() => {
                      const next = !blindMode;
                      setBlindMode(next);
                      showToast(next ? 'Blind Marketplace Mode enabled' : 'Blind Marketplace Mode disabled');
                    }}
                    className={`shrink-0 w-11 h-6 rounded-full p-0.5 transition-colors ${
                      blindMode ? 'bg-light-primary' : 'bg-light-outline-variant'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-light-surface transition-transform ${
                        blindMode ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Admin-Only Hold, Memo & Offer */}
                <div className="pt-2.5 border-t border-light-surface-container flex items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="material-symbols-outlined text-title-md text-light-primary shrink-0 mt-0.5" aria-hidden="true">
                      admin_panel_settings
                    </span>
                    <div className="min-w-0">
                      <p className="font-label text-label-md text-light-on-surface">Admin-Only Hold, Memo &amp; Offer</p>
                      <p className="font-body text-[11px] text-light-on-surface-variant">
                        Customer holds, memos &amp; offers stay in Admin; suppliers see Admin-issued only
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={adminMediationOnly}
                    onClick={() => {
                      const next = !adminMediationOnly;
                      setAdminMediationOnly(next);
                      showToast(
                        next ? 'Supplier actions routed strictly through Admin' : 'Direct supplier visibility unlocked'
                      );
                    }}
                    className={`shrink-0 w-11 h-6 rounded-full p-0.5 transition-colors ${
                      adminMediationOnly ? 'bg-light-primary' : 'bg-light-outline-variant'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-light-surface transition-transform ${
                        adminMediationOnly ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* Supplier Upload Access */}
                <div className="pt-2.5 border-t border-light-surface-container flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="font-label text-label-md text-light-on-surface">Supplier Upload Access</p>
                      <p className="font-body text-[11px] text-light-on-surface-variant">
                        Set what suppliers can upload &amp; view in stock
                      </p>
                    </div>
                    <span className="px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface font-label text-[11px] shrink-0">
                      {supplierUploadAccess === 'diamonds' ? 'Only Diamonds' : 'All Items'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded bg-light-surface-container-low">
                    <button
                      type="button"
                      onClick={() => {
                        setSupplierUploadAccess('diamonds');
                        showToast('Supplier stock upload restricted to Diamonds only');
                      }}
                      className={`py-1.5 rounded font-label text-label-sm transition-colors ${
                        supplierUploadAccess === 'diamonds'
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      Only Diamonds
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSupplierUploadAccess('all');
                        showToast('Supplier stock upload enabled for All Categories');
                      }}
                      className={`py-1.5 rounded font-label text-label-sm transition-colors ${
                        supplierUploadAccess === 'all'
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      All Items
                    </button>
                  </div>
                </div>
              </div>

              {/* Feeds list */}
              <div className="flex flex-col gap-2">
                {supplierFeeds.length === 0 ? (
                  <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface p-4 text-center">
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      No supplier feeds connected yet.
                    </p>
                  </div>
                ) : (
                  supplierFeeds.map((feed) => (
                    <div
                      key={feed.id}
                      className="rounded-md border border-light-outline-variant bg-light-surface p-3 flex flex-col gap-1.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-title text-label-md text-light-on-surface">{feed.name}</span>
                            <span className="px-1.5 py-0.5 rounded-sm bg-light-surface-container font-mono text-[10px] text-light-on-surface-variant">
                              {feed.protocol}
                            </span>
                          </div>
                          <p className="font-mono text-[11px] text-light-on-surface-variant mt-0.5">
                            {feed.code} · {feed.region} · {feed.markupLabel} · {feed.countLabel}
                          </p>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={feed.active}
                          onClick={() => {
                            toggleSupplierFeed(feed.id);
                            showToast(`${feed.name} ${feed.active ? 'paused' : 'activated'}`);
                          }}
                          className={`shrink-0 w-10 h-5 rounded-full p-0.5 transition-colors ${
                            feed.active ? 'bg-light-primary' : 'bg-light-outline-variant'
                          }`}
                        >
                          <span
                            className={`block w-4 h-4 rounded-full bg-light-surface transition-transform ${
                              feed.active ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </div>
                      <div className="pt-1.5 border-t border-light-surface-container flex flex-col gap-0.5 font-mono text-[10px] text-light-on-surface-variant">
                        <span className="truncate">FTP: {feed.ftpUrl}</span>
                        <span className="truncate">SFTP: {feed.sftpUrl}</span>
                        <span className="truncate">API: {feed.apiUrl} · Key: {feed.apiKey}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Per-Supplier Data & Upload Permission Form */}
              <div
                id="supplier-data-permission-form"
                className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-title text-title-sm text-light-on-surface">
                      Supplier Data Permissions (Per Supplier)
                    </h3>
                    <p className="font-body text-[11px] text-light-on-surface-variant">
                      Buyers see all items; control what each supplier is approved to upload
                    </p>
                  </div>
                  <span
                    className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-[11px] tabular-nums ${
                      restrictedControlsCount === 0
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {restrictedControlsCount === 0
                      ? 'All Allowed'
                      : `${restrictedControlsCount} Restricted`}
                  </span>
                </div>

                {/* Supplier Requests Asking Admin What Items They Can Upload */}
                {pendingSupplierUploadRequests.length > 0 && (
                  <div className="rounded border border-amber-300 bg-amber-50/70 p-2.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-label-md text-amber-950">
                        Supplier Upload Item Requests ({pendingSupplierUploadRequests.length})
                      </span>
                      <span className="px-1.5 py-0.5 rounded-sm bg-amber-200 text-amber-950 font-label text-[10px]">
                        Action Needed
                      </span>
                    </div>
                    {pendingSupplierUploadRequests.map((req) => {
                      const reqLabels = [
                        req.requestedNaturalDiamonds ? 'Natural Diamonds' : null,
                        req.requestedLabGrownDiamonds ? 'Lab-Grown' : null,
                        req.requestedGems ? 'Gemstones' : null,
                        req.requestedJewellery ? 'Jewellery' : null,
                      ]
                        .filter(Boolean)
                        .join(' · ');
                      return (
                        <div
                          key={req.id}
                          className="rounded border border-amber-200 bg-light-surface p-2 flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-title text-label-sm text-light-on-surface truncate">
                              {req.supplierName} ({req.supplierCode})
                            </span>
                            <span className="font-mono text-[10px] text-light-on-surface-variant shrink-0">
                              {req.createdAtLabel}
                            </span>
                          </div>
                          <span className="font-label text-[11px] text-light-primary">
                            Requested Items: {reqLabels}
                          </span>
                          {req.note && (
                            <p className="font-body text-[11px] text-light-on-surface-variant">
                              “{req.note}”
                            </p>
                          )}
                          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                            <button
                              type="button"
                              onClick={() => approveSupplierUploadRequest(req.id)}
                              className="py-1.5 px-2 rounded bg-light-primary text-light-on-primary font-label text-[11px]"
                            >
                              Approve &amp; Unlock
                            </button>
                            <button
                              type="button"
                              onClick={() => rejectSupplierUploadRequest(req.id)}
                              className="py-1.5 px-2 rounded border border-light-error/40 text-light-error bg-light-surface font-label text-[11px]"
                            >
                              Decline
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Supplier Selector */}
                {!selectedSupplier || !selectedSupplierPerm ? (
                  <p className="font-body text-label-sm text-light-on-surface-variant py-2">
                    No suppliers registered yet. Approved supplier accounts or feeds will appear here.
                  </p>
                ) : (
                  <>
                    <div className="flex flex-col gap-1.5">
                      <label
                        htmlFor="admin-perm-supplier-select"
                        className="font-label text-label-sm text-light-on-surface-variant"
                      >
                        Select Supplier Account ({allSupplierAccounts.length})
                      </label>
                      <select
                        id="admin-perm-supplier-select"
                        value={selectedSupplier.supplierKey}
                        onChange={(e) => setSelectedPermSupplierKey(e.target.value)}
                        className="w-full h-10 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      >
                        {allSupplierAccounts.map((sup) => (
                          <option key={sup.supplierKey} value={sup.supplierKey}>
                            {sup.name} ({sup.supplierCode}) · {sup.region}
                          </option>
                        ))}
                      </select>

                      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                        {allSupplierAccounts.map((sup) => {
                          const active = sup.supplierKey === selectedSupplier.supplierKey;
                          return (
                            <button
                              key={sup.supplierKey}
                              type="button"
                              onClick={() => setSelectedPermSupplierKey(sup.supplierKey)}
                              className={`shrink-0 px-2.5 py-1 rounded-full border font-label text-[11px] transition-colors ${
                                active
                                  ? 'border-light-primary bg-light-primary text-light-on-primary'
                                  : 'border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:border-light-primary'
                              }`}
                            >
                              {sup.name.split(' ')[0]} · {sup.supplierCode}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Quick Presets */}
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          resetSupplierUploadPermission(
                            selectedSupplier.supplierCode,
                            selectedSupplier.name,
                            'all'
                          )
                        }
                        className="py-1.5 px-2.5 rounded border border-light-primary bg-light-surface text-light-primary font-label text-[11px] hover:bg-light-surface-container-low"
                      >
                        Allow All Items
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          resetSupplierUploadPermission(
                            selectedSupplier.supplierCode,
                            selectedSupplier.name,
                            'diamonds'
                          )
                        }
                        className="py-1.5 px-2.5 rounded border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-[11px] hover:border-light-primary"
                      >
                        Diamonds Only
                      </button>
                    </div>

                    {/* Allowed Upload Categories */}
                    <div className="pt-2 border-t border-light-surface-container flex flex-col gap-2">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        1. Allowed Upload Item Categories
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { key: 'allowNaturalDiamonds' as const, label: 'Natural Diamonds' },
                          { key: 'allowLabGrownDiamonds' as const, label: 'Lab-Grown' },
                          { key: 'allowGems' as const, label: 'Gemstones' },
                          { key: 'allowJewellery' as const, label: 'Jewellery' },
                        ].map((cat) => {
                          const enabled = selectedSupplierPerm[cat.key];
                          return (
                            <button
                              key={cat.key}
                              type="button"
                              role="switch"
                              aria-checked={enabled}
                              onClick={() => {
                                const next = !enabled;
                                updateSupplierUploadPermission(
                                  selectedSupplier.supplierCode,
                                  selectedSupplier.name,
                                  { [cat.key]: next }
                                );
                                showToast(
                                  `${cat.label} upload ${next ? 'approved' : 'locked'} for ${selectedSupplier.name}`
                                );
                              }}
                              className={`px-2.5 py-2 rounded border flex items-center justify-between gap-2 text-left transition-colors ${
                                enabled
                                  ? 'border-light-primary bg-light-secondary-container/40 text-light-on-surface'
                                  : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                              }`}
                            >
                              <span className="font-label text-[11px] truncate">{cat.label}</span>
                              <span
                                className={`px-1.5 py-0.5 rounded-sm font-mono text-[10px] ${
                                  enabled
                                    ? 'bg-light-primary text-light-on-primary'
                                    : 'bg-light-outline-variant text-light-on-surface-variant'
                                }`}
                              >
                                {enabled ? 'ON' : 'OFF'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Allowed Upload Methods & Data Capabilities */}
                    <div className="pt-2 border-t border-light-surface-container flex flex-col gap-2">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        2. Upload Methods &amp; Data Permissions
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { key: 'allowCsvUpload' as const, label: 'Bulk CSV Upload' },
                          { key: 'allowSingleLot' as const, label: 'Single Lot Entry' },
                          { key: 'allowApiFtpSync' as const, label: 'FTP / SFTP / API Sync' },
                          { key: 'allowPriceEdit' as const, label: 'Edit Price & Rap %' },
                          { key: 'allowMediaAndCerts' as const, label: 'Cert & Media Links' },
                        ].map((field) => {
                          const enabled = selectedSupplierPerm[field.key];
                          return (
                            <button
                              key={field.key}
                              type="button"
                              role="switch"
                              aria-checked={enabled}
                              onClick={() => {
                                const next = !enabled;
                                updateSupplierUploadPermission(
                                  selectedSupplier.supplierCode,
                                  selectedSupplier.name,
                                  { [field.key]: next }
                                );
                                showToast(
                                  `${field.label} ${next ? 'enabled' : 'disabled'} for ${selectedSupplier.name}`
                                );
                              }}
                              className={`px-2.5 py-2 rounded border flex items-center justify-between gap-2 text-left transition-colors ${
                                enabled
                                  ? 'border-light-primary bg-light-secondary-container/40 text-light-on-surface'
                                  : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                              }`}
                            >
                              <span className="font-label text-[11px] truncate">{field.label}</span>
                              <span
                                className={`px-1.5 py-0.5 rounded-sm font-mono text-[10px] ${
                                  enabled
                                    ? 'bg-light-primary text-light-on-primary'
                                    : 'bg-light-outline-variant text-light-on-surface-variant'
                                }`}
                              >
                                {enabled ? 'ON' : 'OFF'}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </section>

            {/* All Stock (Supplier & Memo) */}
            <section aria-label="All stock supplier and memo overview" className="flex flex-col gap-gutter-sm">
              <datalist id="admin-memo-customers">
                {Array.from(
                  new Set([
                    ...registeredUsers
                      .filter((u) => u.role === 'buyer')
                      .map((u) => u.companyName || u.fullName),
                    ...markupClients.map((c) => c.name),
                  ])
                )
                  .filter(Boolean)
                  .map((name) => (
                    <option key={name} value={name} />
                  ))}
              </datalist>

              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h2 className="font-title text-title-md text-light-on-surface">All Stock (Supplier &amp; Memo)</h2>
                  <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                    {filteredMasterStock.length} Stones
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                  <button
                    type="button"
                    disabled={adminMasterStock.length === 0}
                    onClick={() => exportAdminStockCsv(masterFilter)}
                    className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface text-light-primary font-label text-[11px] hover:border-light-primary disabled:opacity-40"
                  >
                    Export CSV
                  </button>
                  <button
                    type="button"
                    disabled={adminMasterStock.length === 0}
                    onClick={() =>
                      addAllAdminMasterMemo({
                        memoName: bulkMemoName,
                        customerName: bulkCustomerName,
                      })
                    }
                    className="px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-[11px] disabled:opacity-40"
                  >
                    {adminMasterStock.length > 0 && adminMasterStock.every((r) => r.onMemo)
                      ? `All ${adminMasterStock.length} On Memo`
                      : '+ Add All to Memo'}
                  </button>
                </div>
              </div>

              <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-2.5 grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-0.5">
                  <span className="font-label text-[10px] text-light-on-surface-variant">
                    Default Memo Name (for Add All)
                  </span>
                  <input
                    type="text"
                    placeholder="MEM-2026-01"
                    value={bulkMemoName}
                    onChange={(e) => setBulkMemoName(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-[11px] text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-0.5">
                  <span className="font-label text-[10px] text-light-on-surface-variant">
                    Customer Name (for Add All)
                  </span>
                  <input
                    type="text"
                    list="admin-memo-customers"
                    placeholder="Kapadia Jewels"
                    value={bulkCustomerName}
                    onChange={(e) => setBulkCustomerName(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-body text-[11px] text-light-on-surface"
                  />
                </label>
              </div>

              <div className="flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface px-3 py-2 focus-within:border-light-primary">
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                  search
                </span>
                <input
                  type="search"
                  value={masterSearchQuery}
                  onChange={(e) => setMasterSearchQuery(e.target.value)}
                  placeholder="Search by Stock ID, Memo Name, or Customer..."
                  aria-label="Search supplier feed and stock by Stock ID, Memo Name, or Customer Name"
                  className="flex-1 bg-transparent border-0 p-0 font-body text-label-md text-light-on-surface placeholder:text-light-outline focus:outline-none"
                />
                {masterSearchQuery && (
                  <button
                    type="button"
                    onClick={() => setMasterSearchQuery('')}
                    aria-label="Clear stock search"
                    className="inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                      close
                    </span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    { id: 'all', label: `All (${adminMasterStock.length})` },
                    { id: 'own', label: 'Own Stock' },
                    { id: 'supplier', label: 'Supplier' },
                    { id: 'memo', label: 'On Memo' },
                  ] as Array<{ id: MasterStockFilter; label: string }>
                ).map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setMasterFilter(chip.id)}
                    className={`px-2.5 py-1 rounded-full border font-label text-label-sm transition-colors ${
                      masterFilter === chip.id
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                {filteredMasterStock.length === 0 ? (
                  <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface p-4 text-center flex flex-col items-center gap-2">
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      {masterQ
                        ? `No lots matched "${masterSearchQuery.trim()}".`
                        : 'No stock uploaded yet. Upload diamonds, gemstones, or jewellery from Admin Console.'}
                    </p>
                    {masterQ && (
                      <button
                        type="button"
                        onClick={() => setMasterSearchQuery('')}
                        className="px-3 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-primary"
                      >
                        Clear Search
                      </button>
                    )}
                  </div>
                ) : (
                  filteredMasterStock.map((row) => {
                    const isEditingMemo = editingMemoRowId === row.id;
                    return (
                      <div
                        key={row.id}
                        className="rounded-md border border-light-outline-variant bg-light-surface p-3 flex flex-col gap-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-mono-sm text-light-primary font-semibold">
                            {row.stockId} · {row.lab}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-sm font-label text-[11px] ${
                              row.onMemo
                                ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                                : 'bg-light-secondary-container text-light-on-secondary-container'
                            }`}
                          >
                            {row.statusBadge}
                          </span>
                        </div>
                        <p className="font-body text-label-sm text-light-on-surface">{row.title}</p>
                        <div className="rounded bg-light-surface-container-low px-2.5 py-1.5 grid grid-cols-2 gap-2 text-[11px]">
                          <div className="min-w-0 flex flex-col">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Memo Name</span>
                            <span className="font-mono text-light-on-surface truncate">
                              {row.memoName || (row.onMemo ? row.memoLabel : 'None')}
                            </span>
                          </div>
                          <div className="min-w-0 flex flex-col">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Customer Name</span>
                            <span className="font-body text-light-on-surface truncate">
                              {row.customerName || 'Unassigned'}
                            </span>
                          </div>
                        </div>

                        {isEditingMemo && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              updateAdminMasterMemo(row.id, {
                                onMemo: true,
                                memoName: draftRowMemoName,
                                customerName: draftRowCustomerName,
                              });
                              setEditingMemoRowId(null);
                              showToast(`Updated Memo & Customer for ${row.stockId}`);
                            }}
                            className="rounded border border-light-primary/40 bg-light-surface-container-low p-2.5 flex flex-col gap-2"
                          >
                            <div className="grid grid-cols-2 gap-2">
                              <label className="flex flex-col gap-0.5">
                                <span className="font-label text-[10px] text-light-on-surface-variant">
                                  Memo Name / Ref
                                </span>
                                <input
                                  type="text"
                                  placeholder="MEM-9051"
                                  value={draftRowMemoName}
                                  onChange={(e) => setDraftRowMemoName(e.target.value)}
                                  className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-[11px] text-light-on-surface"
                                />
                              </label>
                              <label className="flex flex-col gap-0.5">
                                <span className="font-label text-[10px] text-light-on-surface-variant">
                                  Customer Name
                                </span>
                                <input
                                  type="text"
                                  list="admin-memo-customers"
                                  placeholder="Buyer / Company"
                                  value={draftRowCustomerName}
                                  onChange={(e) => setDraftRowCustomerName(e.target.value)}
                                  className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-body text-[11px] text-light-on-surface"
                                />
                              </label>
                            </div>
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => setEditingMemoRowId(null)}
                                className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-[11px] text-light-on-surface"
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-[11px]"
                              >
                                Save Memo
                              </button>
                            </div>
                          </form>
                        )}

                        <div className="pt-1.5 border-t border-light-surface-container flex items-center justify-between gap-2 flex-wrap">
                          <div className="min-w-0 flex flex-col">
                            <span className="font-label text-[11px] text-light-on-surface-variant truncate">
                              Supplier: {row.supplierName}
                            </span>
                            <span className="font-mono text-[10px] text-light-on-surface-variant truncate">
                              Memo Status: {row.memoLabel}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                if (isEditingMemo) {
                                  setEditingMemoRowId(null);
                                } else {
                                  setEditingMemoRowId(row.id);
                                  setDraftRowMemoName(
                                    row.memoName ||
                                      (row.onMemo && !row.memoLabel.startsWith('None')
                                        ? row.memoLabel.split(' · ')[0]
                                        : '')
                                  );
                                  setDraftRowCustomerName(row.customerName || '');
                                }
                              }}
                              className="shrink-0 px-2 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-[11px] text-light-primary hover:border-light-primary"
                            >
                              {isEditingMemo ? 'Close' : 'Memo / Customer'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                toggleAdminMasterMemo(row.id, {
                                  memoName: row.memoName || bulkMemoName || undefined,
                                  customerName: row.customerName || bulkCustomerName || undefined,
                                });
                                showToast(
                                  row.onMemo
                                    ? `Released ${row.stockId} from memo`
                                    : `Added ${row.stockId} to Admin Memo`
                                );
                              }}
                              className={`shrink-0 px-2.5 py-1 rounded font-label text-[11px] border transition-colors ${
                                row.onMemo
                                  ? 'border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                                  : 'border-light-primary bg-light-primary text-light-on-primary'
                              }`}
                            >
                              {row.onMemo ? 'Release Memo' : '+ Add Memo'}
                            </button>
                            {confirmRemoveMasterId === row.id ? (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    removeAdminMasterStockRow(row.id);
                                    setConfirmRemoveMasterId(null);
                                  }}
                                  className="px-2 py-1 rounded bg-light-error text-white font-label text-[11px]"
                                >
                                  Confirm
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveMasterId(null)}
                                  className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-[11px] text-light-on-surface"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                aria-label={`Remove ${row.stockId}`}
                                onClick={() => setConfirmRemoveMasterId(row.id)}
                                className="shrink-0 px-2 py-1 rounded border border-light-error/40 text-light-error font-label text-[11px] hover:bg-light-error-container/20"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </>
        )}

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
              onClick={() => openModal('desk')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  account_balance
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">Desk &amp; Branch Settings</span>
              </span>
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                chevron_right
              </span>
            </button>

            <button
              type="button"
              onClick={() => openModal('vaults')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  location_on
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">Vault &amp; Courier Hubs</span>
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
                <span className="font-body text-label-md text-light-on-surface truncate">Security &amp; 2FA</span>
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
                <span className="font-body text-label-md text-light-on-surface truncate">Notifications</span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {pushAlerts ? 'All Alerts' : 'Muted'}
                </span>
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                  chevron_right
                </span>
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
                <span className="font-body text-label-md text-light-on-surface truncate">Email notifications</span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {emailAlerts ? 'Enabled' : 'Paused'}
                </span>
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                  chevron_right
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setAdminKycTab('users');
                navigateTo('admin-kyc');
              }}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  group
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">
                  User IDs &amp; KYC Management
                </span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="font-label text-label-sm text-light-tertiary tabular-nums">
                  {blockedUsersCount > 0 ? `${blockedUsersCount} Blocked` : `${pendingKycCount} Pending`}
                </span>
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                  chevron_right
                </span>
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
              <span className="flex items-center gap-2 shrink-0">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {defaultQc.split('·')[0].trim()}
                </span>
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                  chevron_right
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => openConsole('rapaport')}
              className="w-full px-3.5 py-3 flex items-center justify-between gap-gutter-sm text-left hover:bg-light-surface-container-low transition-colors"
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  picture_as_pdf
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">
                  Rapaport Price List (PDF)
                </span>
              </span>
              <span className="flex items-center gap-2 shrink-0">
                <span className="font-label text-label-sm text-light-primary">
                  {rapaportStatusBadge}
                </span>
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                  chevron_right
                </span>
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
                  support_agent
                </span>
                <span className="font-body text-label-md text-light-on-surface truncate">Live chat</span>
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
        <section className="flex flex-col gap-gutter-sm pb-4">
          <button
            type="button"
            onClick={signOut}
            className="w-full rounded-md border border-light-error/40 bg-light-surface py-3 px-4 font-label text-label-lg text-light-error hover:bg-light-error-container/30 transition-colors"
          >
            {t('Sign Out')}
          </button>
        </section>
      </main>

      {/* Modals for Admin Profile Settings */}
      {modal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-4"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setModal(null);
          }}
        >
          <div className="w-full max-w-sm max-h-[85vh] overflow-y-auto rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-md text-light-on-surface">
                {modal === 'personal' && 'Edit Admin Personal Details'}
                {modal === 'add-admin' && 'Add New Admin ID'}
                {modal === 'desk' && 'Desk & Branch Settings'}
                {modal === 'vaults' && 'Vault & Courier Hubs'}
                {modal === 'password' && 'Password Settings'}
                {modal === 'security' && 'Security & 2FA'}
                {modal === 'notifications' && 'Push Notifications'}
                {modal === 'email-alerts' && 'Email Notifications'}
                {modal === 'qc' && 'Default QC Requirements'}
                {modal === 'faqs' && 'Trade Desk FAQs'}
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="w-8 h-8 rounded-full border border-light-outline-variant inline-flex items-center justify-center text-light-on-surface"
                aria-label="Close settings modal"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>

            {modal === 'personal' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = updateAdminProfile(
                    {
                      fullName: draftName.trim() || activeAdminUser.fullName,
                      adminTitle: draftAdminTitle.trim() || 'Trade Desk Admin',
                      email: draftEmail.trim() || activeAdminUser.email,
                      phone: draftPhone.trim(),
                      country: draftCountry.trim(),
                      hubs: draftHubs.trim(),
                      deskCode: draftDeskCode.trim(),
                      approvalLimit: draftApprovalLimit.trim(),
                      tradeLicenseNo: draftTradeLicenseNo.trim(),
                      address: draftAddress.trim(),
                    },
                    editingAdminId || activeAdminUser.id
                  );
                  if (res.ok) {
                    setModal(null);
                  }
                }}
                className="flex flex-col gap-2.5"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Full Name</span>
                  <input
                    type="text"
                    required
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Admin Title / Role</span>
                  <input
                    type="text"
                    value={draftAdminTitle}
                    onChange={(e) => setDraftAdminTitle(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Email</span>
                  <input
                    type="email"
                    required
                    value={draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Phone / Desk Direct</span>
                  <input
                    type="text"
                    value={draftPhone}
                    onChange={(e) => setDraftPhone(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-label-md"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Country</span>
                    <input
                      type="text"
                      value={draftCountry}
                      onChange={(e) => setDraftCountry(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Trade / ID No</span>
                    <input
                      type="text"
                      value={draftTradeLicenseNo}
                      onChange={(e) => setDraftTradeLicenseNo(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Assigned Hubs</span>
                  <input
                    type="text"
                    value={draftHubs}
                    onChange={(e) => setDraftHubs(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Desk Code</span>
                    <input
                      type="text"
                      value={draftDeskCode}
                      onChange={(e) => setDraftDeskCode(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Approval Limit</span>
                    <input
                      type="text"
                      value={draftApprovalLimit}
                      onChange={(e) => setDraftApprovalLimit(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Desk Address</span>
                  <textarea
                    rows={2}
                    value={draftAddress}
                    onChange={(e) => setDraftAddress(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <button
                  type="submit"
                  className="mt-1 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Save All Changes
                </button>
              </form>
            )}

            {modal === 'add-admin' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = addAdminAccount({
                    userId: newAdminUid,
                    password: newAdminPwd,
                    fullName: newAdminName,
                    email: newAdminEmail,
                    phone: newAdminPhone,
                    adminTitle: newAdminTitle,
                    country: newAdminCountry,
                    hubs: newAdminHubs,
                    deskCode: newAdminDeskCode,
                    approvalLimit: newAdminLimit,
                    address: newAdminAddress,
                    tradeLicenseNo: newAdminIdNo,
                  });
                  if (!res.ok) {
                    setAddAdminError(res.error || 'Unable to add admin account');
                    return;
                  }
                  setAddAdminError(null);
                  setNewAdminUid('');
                  setNewAdminPwd('');
                  setNewAdminName('');
                  setNewAdminEmail('');
                  setNewAdminPhone('');
                  setNewAdminDeskCode('');
                  setModal(null);
                }}
                className="flex flex-col gap-2.5"
              >
                {addAdminError && (
                  <p className="rounded border border-light-error/30 bg-light-error-container/30 px-2.5 py-1.5 font-body text-label-sm text-light-error">
                    {addAdminError}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Admin User ID *</span>
                    <input
                      type="text"
                      required
                      placeholder="e.g. admin2"
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-mono-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Password *</span>
                    <input
                      type="password"
                      required
                      placeholder="Min 4 chars"
                      value={newAdminPwd}
                      onChange={(e) => setNewAdminPwd(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-light-on-surface-variant">Full Name *</span>
                  <input
                    type="text"
                    required
                    placeholder="Priya Mehta"
                    value={newAdminName}
                    onChange={(e) => setNewAdminName(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-light-on-surface-variant">Admin Title / Role</span>
                  <input
                    type="text"
                    value={newAdminTitle}
                    onChange={(e) => setNewAdminTitle(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Email *</span>
                    <input
                      type="email"
                      required
                      placeholder="admin2@ddeal.trade"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Phone</span>
                    <input
                      type="text"
                      placeholder="+971 50 123 4567"
                      value={newAdminPhone}
                      onChange={(e) => setNewAdminPhone(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-mono-sm"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Country</span>
                    <input
                      type="text"
                      value={newAdminCountry}
                      onChange={(e) => setNewAdminCountry(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Trade / ID No</span>
                    <input
                      type="text"
                      value={newAdminIdNo}
                      onChange={(e) => setNewAdminIdNo(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-mono-sm"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-light-on-surface-variant">Assigned Hubs</span>
                  <input
                    type="text"
                    value={newAdminHubs}
                    onChange={(e) => setNewAdminHubs(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Desk Code</span>
                    <input
                      type="text"
                      placeholder="DXB-DESK-02"
                      value={newAdminDeskCode}
                      onChange={(e) => setNewAdminDeskCode(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-mono-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Approval Limit</span>
                    <input
                      type="text"
                      value={newAdminLimit}
                      onChange={(e) => setNewAdminLimit(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-mono-sm"
                    />
                  </label>
                </div>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[11px] text-light-on-surface-variant">Desk Address</span>
                  <input
                    type="text"
                    value={newAdminAddress}
                    onChange={(e) => setNewAdminAddress(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <button
                  type="submit"
                  className="mt-1 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Create Admin Account
                </button>
              </form>
            )}

            {modal === 'desk' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = updateAdminProfile(
                    {
                      deskCode: draftDeskCode.trim() || activeAdminUser.deskCode,
                      approvalLimit: draftApprovalLimit.trim() || activeAdminUser.approvalLimit,
                      hubs: draftHubs.trim() || activeAdminUser.hubs,
                      address: draftAddress.trim() || activeAdminUser.address,
                    },
                    activeAdminUser.id
                  );
                  if (res.ok) {
                    setModal(null);
                  }
                }}
                className="flex flex-col gap-2.5"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Admin Desk Code</span>
                  <input
                    type="text"
                    value={draftDeskCode}
                    onChange={(e) => setDraftDeskCode(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Approval Limit</span>
                  <input
                    type="text"
                    value={draftApprovalLimit}
                    onChange={(e) => setDraftApprovalLimit(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Assigned Hubs</span>
                  <input
                    type="text"
                    value={draftHubs}
                    onChange={(e) => setDraftHubs(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Desk Address</span>
                  <input
                    type="text"
                    value={draftAddress}
                    onChange={(e) => setDraftAddress(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setModal(null);
                    openConsole('stock');
                  }}
                  className="py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-sm"
                >
                  Open Operations Console
                </button>
                <button
                  type="submit"
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Save Desk Settings
                </button>
              </form>
            )}

            {modal === 'vaults' && (
              <div className="flex flex-col gap-2">
                <div className="p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low">
                  <p className="font-title text-label-md text-light-on-surface">Mumbai · BDB Tower B, BKC</p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">Primary Dispatch · Malca-Amit &amp; Brink&apos;s</p>
                </div>
                <div className="p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low">
                  <p className="font-title text-label-md text-light-on-surface">Dubai DMCC · Almas Tower</p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">MENA Escrow &amp; Customs Vault</p>
                </div>
                <div className="p-2.5 rounded border border-light-outline-variant bg-light-surface-container-low">
                  <p className="font-title text-label-md text-light-on-surface">Antwerp · Hoveniersstraat</p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">European Bourse Transit Hub</p>
                </div>
              </div>
            )}

            {modal === 'password' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const res = updateUserPassword(currentPwd, newPwd);
                  if (!res.ok) {
                    setPwdError(res.error || 'Could not update password');
                    return;
                  }
                  setPwdError(null);
                  setCurrentPwd('');
                  setNewPwd('');
                  setModal(null);
                }}
                className="flex flex-col gap-2.5"
              >
                {pwdError && (
                  <p className="rounded border border-light-error/30 bg-light-error-container/30 px-2.5 py-1.5 font-body text-label-sm text-light-error">
                    {pwdError}
                  </p>
                )}
                <input
                  type="password"
                  placeholder="Current password"
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                />
                <input
                  type="password"
                  placeholder="New password (min 6 chars)"
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                />
                <button
                  type="submit"
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Update Password
                </button>
              </form>
            )}

            {modal === 'security' && (
              <div className="flex flex-col gap-3">
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Hardware authenticator &amp; SMS OTP verification for high-value memo approvals.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTwoFaEnabled((v) => !v);
                    showToast(`2FA ${!twoFaEnabled ? 'enabled' : 'disabled'}`);
                  }}
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  {twoFaEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                </button>
              </div>
            )}

            {modal === 'notifications' && (
              <div className="flex flex-col gap-3">
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Receive real-time alerts for new KYC submissions, hold expirations, and counter-offers.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setPushAlerts((v) => !v);
                    showToast(`Push notifications ${!pushAlerts ? 'enabled' : 'muted'}`);
                  }}
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  {pushAlerts ? 'Mute Desk Alerts' : 'Enable All Alerts'}
                </button>
              </div>
            )}

            {modal === 'email-alerts' && (
              <div className="flex flex-col gap-3">
                <p className="font-body text-label-sm text-light-on-surface-variant">
                  Daily batch inventory reports and KYC summary digests sent to {activeAdminUser.email}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setEmailAlerts((v) => !v);
                    showToast(`Email digest ${!emailAlerts ? 'enabled' : 'paused'}`);
                  }}
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  {emailAlerts ? 'Pause Email Digest' : 'Enable Email Digest'}
                </button>
              </div>
            )}

            {modal === 'qc' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setDefaultQc(draftQc.trim() || defaultQc);
                  showToast('Default QC policy updated');
                  setModal(null);
                }}
                className="flex flex-col gap-2.5"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Mandatory Lab Standard</span>
                  <input
                    type="text"
                    value={draftQc}
                    onChange={(e) => setDraftQc(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
                <button
                  type="submit"
                  className="py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Save QC Standard
                </button>
              </form>
            )}

            {modal === 'faqs' && (
              <div className="flex flex-col gap-2 text-label-sm">
                <div>
                  <p className="font-title text-light-on-surface">How do client markups apply?</p>
                  <p className="font-body text-light-on-surface-variant">
                    Client-specific % markups override global list prices across Diamonds, Gems, and Jewellery after KYC approval.
                  </p>
                </div>
                <div>
                  <p className="font-title text-light-on-surface">CSV Upload Formatting</p>
                  <p className="font-body text-light-on-surface-variant">
                    Download sample CSV templates inside the Admin Console Upload Stock tab before bulk publishing.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <BottomNav variant="4-tab-admin" />
    </div>
  );
};
