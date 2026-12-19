import React, { createContext, useContext, useEffect, useState } from 'react';
import { isAdminOnlyScreen, isAdminPortalMode } from '../config/portalConfig';
import {
  ActiveHold,
  AdminMasterStockRow,
  AdminStockCategory,
  ChatMessage,
  ClientMarkupRule,
  CurrencyCode,
  CustomerFeedPermission,
  DiamondItem,
  DiamondSearchCriteria,
  GemSearchCriteria,
  GemstoneItem,
  ItemCategory,
  JewelleryCustomFilterOptions,
  JewelleryItem,
  JewellerySearchCriteria,
  KycApplicantRecord,
  KycDocument,
  LanguageCode,
  MemoRecord,
  OfferRecord,
  OrderRecord,
  PayoutCurrencyCode,
  RapaportSheetMeta,
  RapaportSheetType,
  RegisteredUser,
  ScreenId,
  StockBatchRecord,
  SupplierFeedRecord,
  SupplierInvoiceRecord,
  SupplierMarkupRule,
  SupplierStockItem,
  SupplierTransactionRecord,
  SupplierUploadPermission,
  SupplierUploadRequest,
  UserProfile,
} from '../types';
import {
  ASSETS,
  DEFAULT_REGISTERED_USERS,
  INITIAL_ADMIN_MASTER_STOCK,
  INITIAL_DIAMONDS,
  INITIAL_GEMSTONES,
  INITIAL_INDIVIDUAL_KYC_DOCS,
  INITIAL_INDIVIDUAL_PROFILE,
  INITIAL_JEWELLERY,
  INITIAL_KYC_DOCS,
  INITIAL_MEMOS,
  INITIAL_OFFERS,
  INITIAL_ORDERS,
  INITIAL_PROFILE,
  INITIAL_SUPPLIER_FEEDS,
  INITIAL_SUPPLIER_INVOICES,
  INITIAL_SUPPLIER_KYC_DOCS,
  INITIAL_SUPPLIER_STOCK,
  INITIAL_SUPPLIER_TRANSACTIONS,
} from '../data/inventory';
import { I18N_DICTIONARY } from '../data/i18n';
import {
  DEFAULT_PEAR_RAPAPORT_SHEET,
  DEFAULT_ROUND_RAPAPORT_SHEET,
} from '../data/rapaportDefaults';
import {
  applyRapaportPriceToDiamond,
  isRoundShape,
  lookupRapaportUsdPerCarat,
  parseRapaportFile,
} from '../utils/rapaportParser';
import { extractFancyParts, resolveFancyDiamondColor } from '../utils/fancyColor';
import { resolveDiamondShadeMilkyBgm } from '../utils/bgm';
import {
  broadcastPcSpaceUpdate,
  buildPcBackupBlob,
  getPcStorageStats,
  getSavedPcFolderHandle,
  isPcFolderPickerSupported,
  loadAllPcKeys,
  loadPcKeys,
  parsePcBackupFile,
  PC_DATA_KEYS,
  PcDirectoryHandle,
  PcStorageStats,
  pickPcFolderHandle,
  readPcFolderSnapshot,
  readSyncFallback,
  requestPersistentPcStorage,
  savePcFolderHandle,
  savePcKey,
  subscribePcSpaceUpdates,
  writePcFolderSnapshot,
} from '../services/pcSpaceStorage';
import { useFirestoreCloudSync } from '../hooks/useFirestoreCloudSync';

export const DEFAULT_DIAMOND_CRITERIA: DiamondSearchCriteria = {
  origin: 'Natural',
  query: '',
  shapes: [],
  caratFrom: '',
  caratTo: '',
  colorMode: 'white',
  whiteColors: [],
  fancyColors: [],
  fancyIntensity: [],
  fancyOvertone: [],
  clarity: [],
  finishPreset: [],
  cut: [],
  polish: [],
  symmetry: [],
  fluorescenceIntensity: [],
  fluorescenceColor: [],
  milky: [],
  noBgm: false,
  shadeContains: [],
  locations: [],
  excludeLocations: false,
  certifiedOnly: false,
  labs: [],
  treatment: 'none',
  eyeClean: null,
};

export const DEFAULT_GEM_CRITERIA: GemSearchCriteria = {
  query: '',
  varieties: [],
  cuts: [],
  caratFrom: '',
  caratTo: '',
  colors: [],
  origins: [],
  treatments: [],
  labs: [],
  certifiedOnly: false,
  statuses: [],
};

export const DEFAULT_JEWELLERY_CRITERIA: JewellerySearchCriteria = {
  query: '',
  origin: 'All',
  categories: [],
  metals: [],
  styles: [],
  caratFrom: '',
  caratTo: '',
  labs: [],
  certifiedOnly: false,
  statuses: [],
  locations: [],
  priceFrom: '',
  priceTo: '',
};

export const DEFAULT_CUSTOMER_FEED_PERMISSION_FIELDS: Omit<
  CustomerFeedPermission,
  'customerKey' | 'customerName' | 'userId'
> = {
  allowOwnStock: true,
  allowSupplierStock: true,
  allowedFeedIds: [],
  allowNaturalDiamonds: true,
  allowLabGrownDiamonds: true,
  allowGems: true,
  allowJewellery: true,
  showPrice: true,
  showRapAndCash: true,
  showCertificates: true,
  showMedia: true,
  showSpecs: true,
  showLocation: true,
  allowTradeActions: true,
};

export const DEFAULT_SUPPLIER_UPLOAD_PERMISSION_FIELDS: Omit<
  SupplierUploadPermission,
  'supplierKey' | 'supplierName' | 'supplierCode'
> = {
  allowNaturalDiamonds: true,
  allowLabGrownDiamonds: true,
  allowGems: false,
  allowJewellery: false,
  allowCsvUpload: true,
  allowSingleLot: true,
  allowApiFtpSync: true,
  allowPriceEdit: true,
  allowMediaAndCerts: true,
};

export interface SupplierAccountSummary {
  supplierKey: string;
  supplierCode: string;
  name: string;
  region: string;
  active: boolean;
}

export interface CustomerAccountSummary {
  customerKey: string;
  userId: string;
  name: string;
  city: string;
  approved: boolean;
}

export type HoldTarget = {
  itemId: string;
  category: ItemCategory;
  stockId: string;
  title: string;
  subtitle: string;
  location: string;
  totalPrice: number;
};

export type CertPreviewTarget = {
  lab: string;
  certNumber: string;
  stockId: string;
  title: string;
  details: string;
  certUrl?: string;
};

export interface SingleStockLotInput {
  stockId: string;
  cert: string;
  spec: string;
  basePrice: number;
  imageLink?: string;
  imageLink2?: string;
  imageLink3?: string;
  videoLink?: string;
  certLink?: string;
  location?: string;
  status?: 'Available' | 'Memo';
  memoName?: string;
  customerName?: string;
  lab?: string;
  measurements?: string;
  badgeTag?: string;
  // Diamond specifics
  origin?: 'Natural' | 'Lab-Grown';
  shape?: string;
  carat?: number;
  color?: string;
  fancyColor?: string;
  fancyIntensity?: string;
  fancyOvertone?: string;
  clarity?: string;
  cut?: string;
  polish?: string;
  symmetry?: string;
  fluorescence?: string;
  shade?: string;
  milky?: string;
  bgm?: boolean;
  depthPct?: number;
  tablePct?: number;
  crownAngle?: number;
  crownHeight?: number;
  pavilionAngle?: number;
  pavilionDepth?: number;
  girdle?: string;
  culet?: string;
  blackInclusion?: string;
  whiteInclusion?: string;
  openInclusion?: string;
  eyeClean?: boolean;
  rapPct?: number;
  cashPct?: number;
  pricePerCarat?: number;
  // Gemstone specifics
  variety?: GemstoneItem['variety'];
  colorTone?: string;
  gemOrigin?: string;
  treatment?: string;
  cutShape?: string;
  transparency?: string;
  // Jewellery specifics
  jewelleryCategory?: JewelleryItem['category'];
  title?: string;
  metal?: string;
  settingStyle?: string;
  totalCarat?: number;
  centerStone?: string;
  sideStones?: string;
  grossWeight?: string;
  sizing?: string;
  hallmarkLab?: string;
  availabilityLabel?: string;
  source?: 'own' | 'supplier';
}

interface AppContextValue {
  screen: ScreenId;
  navigateTo: (screen: ScreenId) => void;
  goBack: (fallback?: ScreenId) => void;
  userRole: 'buyer' | 'admin' | 'supplier' | null;
  currentUserId: string | null;
  pcSavedAt: string | null;
  pcStorageStats: PcStorageStats;
  pcFolderSupported: boolean;
  linkedPcFolderName: string | null;
  linkPcFolder: () => Promise<{ ok: boolean; error?: string }>;
  loadFromPcFolder: () => Promise<{ ok: boolean; error?: string }>;
  unlinkPcFolder: () => Promise<void>;
  exportPcBackup: () => void;
  importPcBackup: (file: File) => Promise<{ ok: boolean; error?: string; restoredCount?: number }>;
  refreshPcStorageStats: () => Promise<void>;
  multiLinkSyncEnabled: boolean;
  cloudSyncActive: boolean;
  cloudSyncing: boolean;
  lastCloudSyncedAt: string | null;
  cloudSyncErrorMsg: string | null;
  firebaseUserEmail: string | null;
  toggleMultiLinkSync: (enable?: boolean) => Promise<{ ok: boolean; error?: string }>;
  forceCloudSyncNow: () => Promise<boolean>;
  signIn: (
    userId: string,
    password: string
  ) => { ok: boolean; error?: string; role?: 'buyer' | 'admin' | 'supplier' };
  signOut: () => void;
  registerKycUser: (user: Omit<RegisteredUser, 'id' | 'createdAt' | 'approved' | 'role'>) => { ok: boolean; error?: string };
  registeredUsers: RegisteredUser[];
  activeAdminUser: RegisteredUser;
  blockedUserIds: string[];
  removedUserIds: string[];
  approveRegisteredUser: (id: string, approve: boolean) => void;
  toggleBlockUser: (idOrUserId: string) => void;
  removeUserAccount: (idOrUserId: string) => void;
  addAdminAccount: (input: {
    userId: string;
    password: string;
    fullName: string;
    email: string;
    phone: string;
    adminTitle?: string;
    country?: string;
    hubs?: string;
    deskCode?: string;
    approvalLimit?: string;
    address?: string;
    tradeLicenseNo?: string;
  }) => { ok: boolean; error?: string; user?: RegisteredUser };
  updateAdminProfile: (patch: Partial<RegisteredUser>, targetId?: string) => { ok: boolean; error?: string };
  updateUserPassword: (currentPwd: string, newPwd: string) => { ok: boolean; error?: string };
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (text: string) => string;
  currency: CurrencyCode;
  setCurrency: (cur: CurrencyCode) => void;
  diamonds: DiamondItem[];
  gemstones: GemstoneItem[];
  jewellery: JewelleryItem[];
  selectedDiamondId: string;
  setSelectedDiamondId: (id: string) => void;
  selectedGemId: string;
  setSelectedGemId: (id: string) => void;
  selectedJewelleryId: string;
  setSelectedJewelleryId: (id: string) => void;
  diamondCriteria: DiamondSearchCriteria;
  setDiamondCriteria: React.Dispatch<React.SetStateAction<DiamondSearchCriteria>>;
  resetDiamondCriteria: () => void;
  gemCriteria: GemSearchCriteria;
  setGemCriteria: React.Dispatch<React.SetStateAction<GemSearchCriteria>>;
  resetGemCriteria: () => void;
  jewelleryCriteria: JewellerySearchCriteria;
  setJewelleryCriteria: React.Dispatch<React.SetStateAction<JewellerySearchCriteria>>;
  resetJewelleryCriteria: () => void;
  jewelleryCustomFilters: JewelleryCustomFilterOptions;
  addJewelleryFilterOption: (group: keyof JewelleryCustomFilterOptions, value: string) => void;
  removeJewelleryFilterOption: (group: keyof JewelleryCustomFilterOptions, value: string) => void;
  importJewelleryFilterOptions: (incoming: Partial<JewelleryCustomFilterOptions>) => number;
  watchlistIds: string[];
  toggleWatchlist: (id: string) => void;
  activeHolds: ActiveHold[];
  holdTarget: HoldTarget | null;
  openHoldModal: (target: HoldTarget) => void;
  closeHoldModal: () => void;
  confirmHold: (duration: string) => void;
  releaseHold: (itemId: string) => void;
  approveHold: (itemId: string) => void;
  declineHold: (itemId: string) => void;
  memos: MemoRecord[];
  toggleMemoRequest: (target: HoldTarget & { image: string }) => void;
  updateMemoStatus: (memoId: string, status: MemoRecord['status'], extra?: Partial<MemoRecord>) => void;
  convertMemoToOrder: (memoId: string) => void;
  offers: OfferRecord[];
  submitOffer: (offer: Omit<OfferRecord, 'id' | 'status' | 'timestampLabel'>) => void;
  updateOfferStatus: (offerId: string, status: OfferRecord['status'], revisedPrice?: number) => void;
  acceptCounterOffer: (offerId: string) => void;
  orders: OrderRecord[];
  bagIds: string[];
  toggleBagItem: (id: string) => void;
  checkoutBag: (mode: 'order' | 'memo') => void;
  profile: UserProfile;
  updateProfile: (patch: Partial<UserProfile>) => void;
  kycDocs: KycDocument[];
  addKycDoc: (doc: Omit<KycDocument, 'id' | 'uploadedAt' | 'status'>) => void;
  renewKycDoc: (docId: string, fileName: string) => void;
  supplierKycDocs: KycDocument[];
  renewSupplierKycDoc: (docId: string, fileName: string) => void;
  blindMode: boolean;
  setBlindMode: (val: boolean) => void;
  adminMediationOnly: boolean;
  setAdminMediationOnly: (val: boolean) => void;
  supplierUploadAccess: 'diamonds' | 'all';
  setSupplierUploadAccess: (scope: 'diamonds' | 'all') => void;
  supplierFeeds: SupplierFeedRecord[];
  toggleSupplierFeed: (feedId: string) => void;
  supplierStock: SupplierStockItem[];
  toggleSupplierStockLive: (stockItemId: string) => void;
  removeSupplierStockItem: (stockItemId: string) => boolean;
  updateSupplierStockPrice: (
    stockItemId: string,
    update:
      | number
      | {
          totalPrice: number;
          pricePerCarat?: number;
          rapPct?: number;
          cashPct?: number;
        }
  ) => void;
  uploadSupplierCsv: (
    fileName: string,
    csvText?: string,
    category?: AdminStockCategory,
    options?: {
      diamondPriceMode?: 'auto' | 'rap' | 'perct';
      defaultDiamondOrigin?: 'Natural' | 'Lab-Grown';
    }
  ) => { addedCount: number; batchId?: string; category?: AdminStockCategory; error?: string };
  supplierTransactions: SupplierTransactionRecord[];
  supplierInvoices: SupplierInvoiceRecord[];
  submitSupplierInvoice: (
    invoiceId: string,
    fileName: string,
    currency: PayoutCurrencyCode
  ) => void;
  approveSupplierPayout: (invoiceId: string) => void;
  adminMasterStock: AdminMasterStockRow[];
  toggleAdminMasterMemo: (
    rowId: string,
    opts?: { memoName?: string; customerName?: string }
  ) => void;
  updateAdminMasterMemo: (
    rowId: string,
    update: { onMemo: boolean; memoName?: string; customerName?: string }
  ) => void;
  addAllAdminMasterMemo: (opts?: { memoName?: string; customerName?: string }) => void;
  exportAdminStockCsv: (
    filter?: 'all' | 'diamonds' | 'gems' | 'jewellery' | 'own' | 'supplier' | 'memo'
  ) => void;
  updateJewelleryItemMedia: (
    jewelleryId: string,
    patch: {
      image?: string;
      image2?: string;
      image3?: string;
      videoUrl?: string;
      certUrl?: string;
      certNumber?: string;
      hallmarkLab?: string;
    }
  ) => boolean;
  removeAdminMasterStockRow: (rowId: string) => boolean;
  removeStockItem: (params: {
    category?: 'diamonds' | 'gems' | 'jewellery';
    id?: string;
    stockId?: string;
    silent?: boolean;
  }) => boolean;
  removeStockItems: (
    targets: Array<{
      category?: 'diamonds' | 'gems' | 'jewellery';
      id?: string;
      stockId?: string;
    }>,
    options?: { silent?: boolean }
  ) => number;
  removeStockBatch: (batchId: string) => boolean;
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  chatMessages: ChatMessage[];
  sendChatMessage: (text: string) => void;
  certPreview: CertPreviewTarget | null;
  setCertPreview: (cert: CertPreviewTarget | null) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  adminConsoleTab: 'stock' | 'rapaport' | 'markup' | 'kyc';
  setAdminConsoleTab: (tab: 'stock' | 'rapaport' | 'markup' | 'kyc') => void;
  adminKycTab: 'users' | 'kyc';
  setAdminKycTab: (tab: 'users' | 'kyc') => void;
  adminMarkupTab: 'customer' | 'supplier';
  setAdminMarkupTab: (tab: 'customer' | 'supplier') => void;
  kycApplicants: KycApplicantRecord[];
  promoteKycApplicantToMarkup: (applicantId: string) => void;
  rejectKycApplicant: (applicantId: string) => void;
  removeKycApplicant: (applicantId: string) => void;
  markupClients: ClientMarkupRule[];
  selectedMarkupClientId: string | null;
  setSelectedMarkupClientId: (id: string | null) => void;
  addClientMarkupRule: (input: {
    userId: string;
    name: string;
    accountType?: 'Customer' | 'Company';
    city?: string;
    diamonds: number;
    gems: number;
    jewellery: number;
  }) => { ok: boolean; error?: string };
  saveClientMarkup: (
    clientId: string,
    rules: { diamonds: number; gems: number; jewellery: number }
  ) => void;
  removeClientMarkupRule: (clientId: string) => void;
  supplierMarkups: SupplierMarkupRule[];
  selectedSupplierMarkupId: string | null;
  setSelectedSupplierMarkupId: (id: string | null) => void;
  addSupplierMarkupRule: (input: {
    supplierCode: string;
    name: string;
    region?: string;
    diamonds: number;
    gems: number;
    jewellery: number;
  }) => { ok: boolean; error?: string };
  saveSupplierMarkup: (
    ruleId: string,
    rules: { diamonds: number; gems: number; jewellery: number; active?: boolean }
  ) => void;
  toggleSupplierMarkupActive: (ruleId: string) => void;
  removeSupplierMarkupRule: (ruleId: string) => void;
  activeBuyerMarkup: {
    matched: boolean;
    approved: boolean;
    clientId?: string;
    userId?: string;
    clientName?: string;
    diamonds: number;
    gems: number;
    jewellery: number;
  };
  applyBuyerPrice: (
    baseUsd: number,
    category: ItemCategory,
    itemMeta?: { stockId?: string; location?: string; badgeTag?: string }
  ) => number;
  getBuyerDiamondPricing: (stone: DiamondItem) => {
    totalPrice: number;
    pricePerCarat: number;
    rapPct?: number;
    rapListPrice: number;
    baseTotalPrice: number;
    basePricePerCarat: number;
    markupPct: number;
    supplierMarkupPct: number;
    customerMarkupPct: number;
  };
  stockBatches: StockBatchRecord[];
  addSingleStockLot: (
    category: AdminStockCategory,
    input: SingleStockLotInput
  ) => { ok: boolean; error?: string };
  publishCsvBatch: (
    category: AdminStockCategory,
    fileName: string,
    csvText?: string,
    options?: {
      diamondPriceMode?: 'auto' | 'rap' | 'perct';
      defaultDiamondOrigin?: 'Natural' | 'Lab-Grown';
      source?: 'own' | 'supplier';
    }
  ) => {
    ok: boolean;
    addedCount: number;
    batchId: string;
    addedDiamonds?: DiamondItem[];
    addedGems?: GemstoneItem[];
    addedJewellery?: JewelleryItem[];
  };
  rapaportRoundSheet: RapaportSheetMeta | null;
  rapaportPearSheet: RapaportSheetMeta | null;
  uploadRapaportPdf: (
    sheetType: RapaportSheetType,
    file: File
  ) => Promise<{ ok: boolean; updatedCount: number; parsedCells: number; error?: string }>;
  reapplyRapaportPricing: () => number;
  applyWhiteOriginRapPct: (origin: 'Natural' | 'Lab-Grown', rapPct: number) => number;
  updateDiamondRapPct: (diamondId: string, rapPct: number) => boolean;
  clearRapaportSheet: (sheetType: RapaportSheetType) => void;
  resetRapaportDefaults: () => void;
  allCustomerAccounts: CustomerAccountSummary[];
  customerFeedPermissions: Record<string, CustomerFeedPermission>;
  getCustomerFeedPermission: (userId: string, name: string) => CustomerFeedPermission;
  updateCustomerFeedPermission: (
    userId: string,
    name: string,
    patch: Partial<Omit<CustomerFeedPermission, 'customerKey' | 'userId'>>
  ) => void;
  resetCustomerFeedPermission: (userId: string, name: string) => void;
  activeBuyerFeedPermission: CustomerFeedPermission;
  getItemFeedSource: (
    stockId: string,
    location?: string,
    badgeTag?: string
  ) => { source: 'own' | 'supplier'; feedId?: string };
  isItemAllowedForBuyer: (params: {
    category: ItemCategory;
    stockId: string;
    origin?: 'Natural' | 'Lab-Grown';
    location?: string;
    badgeTag?: string;
  }) => boolean;
  allSupplierAccounts: SupplierAccountSummary[];
  supplierUploadPermissions: Record<string, SupplierUploadPermission>;
  getSupplierUploadPermission: (supplierCode: string, name: string) => SupplierUploadPermission;
  updateSupplierUploadPermission: (
    supplierCode: string,
    name: string,
    patch: Partial<Omit<SupplierUploadPermission, 'supplierKey' | 'supplierCode'>>
  ) => void;
  resetSupplierUploadPermission: (
    supplierCode: string,
    name: string,
    preset?: 'all' | 'diamonds'
  ) => void;
  activeSupplierUploadPermission: SupplierUploadPermission;
  supplierUploadRequests: SupplierUploadRequest[];
  requestSupplierUploadAccess: (req: {
    requestedNaturalDiamonds: boolean;
    requestedLabGrownDiamonds: boolean;
    requestedGems: boolean;
    requestedJewellery: boolean;
    note: string;
  }) => { ok: boolean; error?: string };
  approveSupplierUploadRequest: (requestId: string) => void;
  rejectSupplierUploadRequest: (requestId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const INITIAL_HOLDS: ActiveHold[] = [];

const INITIAL_CHAT: ChatMessage[] = [];

const INITIAL_KYC_APPLICANTS: KycApplicantRecord[] = [];

const INITIAL_MARKUP_CLIENTS: ClientMarkupRule[] = [];

const INITIAL_SUPPLIER_MARKUPS: SupplierMarkupRule[] = [];

const INITIAL_SUPPLIER_UPLOAD_REQUESTS: SupplierUploadRequest[] = [];

const INITIAL_STOCK_BATCHES: StockBatchRecord[] = [];

function ensureCleanAdminOnlyStorage() {
  try {
    if (localStorage.getItem('ddeal_clean_admin_only_v2')) return;
    let keptAdmins = DEFAULT_REGISTERED_USERS;
    const savedUsers = localStorage.getItem('ddeal_registered_users');
    if (savedUsers) {
      const parsed = JSON.parse(savedUsers);
      if (Array.isArray(parsed)) {
        const adminOnly = parsed.filter(
          (u: RegisteredUser) =>
            u.role === 'admin' || String(u.userId || '').trim().toLowerCase() === 'admin'
        );
        if (adminOnly.length > 0) keptAdmins = adminOnly;
      }
    }
    localStorage.setItem('ddeal_registered_users', JSON.stringify(keptAdmins));
    localStorage.setItem('ddeal_diamonds_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_gemstones_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_jewellery_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_kyc_applicants', JSON.stringify([]));
    localStorage.setItem('ddeal_markup_clients', JSON.stringify([]));
    localStorage.setItem('ddeal_supplier_markups_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_stock_batches_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_supplier_feeds_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_supplier_upload_requests_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_supplier_stock_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_admin_master_stock_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_customer_feed_permissions_v1', JSON.stringify({}));
    localStorage.setItem('ddeal_supplier_upload_permissions_v1', JSON.stringify({}));
    localStorage.setItem('ddeal_blocked_user_ids_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_removed_user_ids_v1', JSON.stringify([]));
    localStorage.setItem('ddeal_only_admin_userid_v1', '1');
    localStorage.setItem('ddeal_clean_admin_only_v2', '1');
  } catch {
    // ignore storage errors
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  ensureCleanAdminOnlyStorage();
  const [screen, setScreen] = useState<ScreenId>('sign-in');
  const [history, setHistory] = useState<ScreenId[]>(['sign-in']);
  const [userRole, setUserRole] = useState<'buyer' | 'admin' | 'supplier' | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const [removedUserIds, setRemovedUserIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_removed_user_ids_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_removed_user_ids_v1', JSON.stringify(removedUserIds));
    } catch {
      // ignore
    }
  }, [removedUserIds]);

  const [blockedUserIds, setBlockedUserIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_blocked_user_ids_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_blocked_user_ids_v1', JSON.stringify(blockedUserIds));
    } catch {
      // ignore
    }
  }, [blockedUserIds]);

  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>(() => {
    try {
      const migrated = localStorage.getItem('ddeal_only_admin_userid_v1');
      const saved = localStorage.getItem('ddeal_registered_users');
      if (!migrated) {
        let keptAdmin = DEFAULT_REGISTERED_USERS;
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const adminOnly = parsed.filter(
              (u: RegisteredUser) => String(u.userId || '').trim().toLowerCase() === 'admin'
            );
            if (adminOnly.length > 0) keptAdmin = adminOnly;
          }
        }
        localStorage.setItem('ddeal_registered_users', JSON.stringify(keptAdmin));
        localStorage.setItem('ddeal_kyc_applicants', JSON.stringify([]));
        localStorage.setItem('ddeal_markup_clients', JSON.stringify([]));
        localStorage.setItem('ddeal_only_admin_userid_v1', '1');
        return keptAdmin;
      }
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_REGISTERED_USERS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_registered_users', JSON.stringify(registeredUsers));
    } catch {
      // ignore
    }
  }, [registeredUsers]);

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    try {
      const saved = localStorage.getItem('ddeal_lang') as LanguageCode | null;
      if (saved && ['en', 'ar', 'hi', 'zh'].includes(saved)) return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const setLanguage = (lang: LanguageCode) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('ddeal_lang', lang);
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr');
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  const t = (text: string) => {
    if (language === 'en') return text;
    return I18N_DICTIONARY[language]?.[text] || text;
  };

  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    readSyncFallback<CurrencyCode>('ddeal_currency_v1', 'USD')
  );

  const [diamonds, setDiamonds] = useState<DiamondItem[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_diamonds_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_DIAMONDS.map((d) =>
      applyRapaportPriceToDiamond(d, DEFAULT_ROUND_RAPAPORT_SHEET, DEFAULT_PEAR_RAPAPORT_SHEET)
    );
  });
  const [gemstones, setGemstones] = useState<GemstoneItem[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_gemstones_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_GEMSTONES;
  });
  const [jewellery, setJewellery] = useState<JewelleryItem[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_jewellery_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_JEWELLERY;
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_diamonds_v1', JSON.stringify(diamonds));
    } catch {
      // ignore
    }
  }, [diamonds]);

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_gemstones_v1', JSON.stringify(gemstones));
    } catch {
      // ignore
    }
  }, [gemstones]);

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_jewellery_v1', JSON.stringify(jewellery));
    } catch {
      // ignore
    }
  }, [jewellery]);

  const [adminConsoleTab, setAdminConsoleTab] = useState<'stock' | 'rapaport' | 'markup' | 'kyc'>('stock');
  const [adminKycTab, setAdminKycTab] = useState<'users' | 'kyc'>('users');
  const [kycApplicants, setKycApplicants] = useState<KycApplicantRecord[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_kyc_applicants');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_KYC_APPLICANTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_kyc_applicants', JSON.stringify(kycApplicants));
    } catch {
      // ignore
    }
  }, [kycApplicants]);

  const [markupClients, setMarkupClients] = useState<ClientMarkupRule[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_markup_clients');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.map((c: ClientMarkupRule) => ({
            ...c,
            accountType:
              c.accountType ||
              (String(c.userId || '').trim().toLowerCase() === 'customer' ? 'Customer' : 'Company'),
          }));
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_MARKUP_CLIENTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_markup_clients', JSON.stringify(markupClients));
    } catch {
      // ignore
    }
  }, [markupClients]);

  const [selectedMarkupClientId, setSelectedMarkupClientId] = useState<string | null>(null);
  const [adminMarkupTab, setAdminMarkupTab] = useState<'customer' | 'supplier'>('customer');
  const [supplierMarkups, setSupplierMarkups] = useState<SupplierMarkupRule[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_supplier_markups_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SUPPLIER_MARKUPS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_supplier_markups_v1', JSON.stringify(supplierMarkups));
    } catch {
      // ignore
    }
  }, [supplierMarkups]);

  const [selectedSupplierMarkupId, setSelectedSupplierMarkupId] = useState<string | null>(null);
  const [stockBatches, setStockBatches] = useState<StockBatchRecord[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_stock_batches_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_STOCK_BATCHES;
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_stock_batches_v1', JSON.stringify(stockBatches));
    } catch {
      // ignore
    }
  }, [stockBatches]);

  const [selectedDiamondId, setSelectedDiamondId] = useState<string>('');
  const [selectedGemId, setSelectedGemId] = useState<string>('');
  const [selectedJewelleryId, setSelectedJewelleryId] = useState<string>('');

  const [diamondCriteria, setDiamondCriteria] = useState<DiamondSearchCriteria>(DEFAULT_DIAMOND_CRITERIA);
  const [gemCriteria, setGemCriteria] = useState<GemSearchCriteria>(DEFAULT_GEM_CRITERIA);
  const [jewelleryCriteria, setJewelleryCriteria] = useState<JewellerySearchCriteria>(DEFAULT_JEWELLERY_CRITERIA);

  const [watchlistIds, setWatchlistIds] = useState<string[]>(() =>
    readSyncFallback<string[]>('ddeal_watchlist_ids_v1', [])
  );
  const [activeHolds, setActiveHolds] = useState<ActiveHold[]>(() =>
    readSyncFallback<ActiveHold[]>('ddeal_active_holds_v1', INITIAL_HOLDS)
  );
  const [holdTarget, setHoldTarget] = useState<HoldTarget | null>(null);
  const [memos, setMemos] = useState<MemoRecord[]>(() =>
    readSyncFallback<MemoRecord[]>('ddeal_memos_v1', INITIAL_MEMOS)
  );
  const [offers, setOffers] = useState<OfferRecord[]>(() =>
    readSyncFallback<OfferRecord[]>('ddeal_offers_v1', INITIAL_OFFERS)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readSyncFallback<OrderRecord[]>('ddeal_orders_v1', INITIAL_ORDERS)
  );
  const [bagIds, setBagIds] = useState<string[]>(() =>
    readSyncFallback<string[]>('ddeal_bag_ids_v1', [])
  );
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [kycDocs, setKycDocs] = useState<KycDocument[]>(() =>
    readSyncFallback<KycDocument[]>('ddeal_kyc_docs_v1', INITIAL_KYC_DOCS)
  );
  const [supplierKycDocs, setSupplierKycDocs] = useState<KycDocument[]>(() =>
    readSyncFallback<KycDocument[]>('ddeal_supplier_kyc_docs_v1', INITIAL_SUPPLIER_KYC_DOCS)
  );
  const [blindMode, setBlindMode] = useState<boolean>(() =>
    readSyncFallback<boolean>('ddeal_blind_mode_v1', true)
  );
  const [adminMediationOnly, setAdminMediationOnly] = useState<boolean>(() =>
    readSyncFallback<boolean>('ddeal_admin_mediation_only_v1', true)
  );
  const [supplierUploadAccess, setSupplierUploadAccessState] = useState<'diamonds' | 'all'>(() =>
    readSyncFallback<'diamonds' | 'all'>('ddeal_supplier_upload_access_v1', 'diamonds')
  );
  const [supplierFeeds, setSupplierFeeds] = useState<SupplierFeedRecord[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_supplier_feeds_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SUPPLIER_FEEDS;
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_supplier_feeds_v1', JSON.stringify(supplierFeeds));
    } catch {
      // ignore
    }
  }, [supplierFeeds]);

  const [jewelleryCustomFilters, setJewelleryCustomFilters] = useState<JewelleryCustomFilterOptions>(() => {
    try {
      const saved = localStorage.getItem('ddeal_jewellery_custom_filters_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          return {
            categories: Array.isArray(parsed.categories) ? parsed.categories : [],
            metals: Array.isArray(parsed.metals) ? parsed.metals : [],
            styles: Array.isArray(parsed.styles) ? parsed.styles : [],
            labs: Array.isArray(parsed.labs) ? parsed.labs : [],
            locations: Array.isArray(parsed.locations) ? parsed.locations : [],
          };
        }
      }
    } catch {
      // ignore
    }
    return { categories: [], metals: [], styles: [], labs: [], locations: [] };
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_jewellery_custom_filters_v1', JSON.stringify(jewelleryCustomFilters));
    } catch {
      // ignore
    }
  }, [jewelleryCustomFilters]);
  const [customerFeedPermissions, setCustomerFeedPermissions] = useState<
    Record<string, CustomerFeedPermission>
  >(() => {
    try {
      const saved = localStorage.getItem('ddeal_customer_feed_permissions_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'ddeal_customer_feed_permissions_v1',
        JSON.stringify(customerFeedPermissions)
      );
    } catch {
      // ignore
    }
  }, [customerFeedPermissions]);

  const [supplierUploadPermissions, setSupplierUploadPermissions] = useState<
    Record<string, SupplierUploadPermission>
  >(() => {
    try {
      const saved = localStorage.getItem('ddeal_supplier_upload_permissions_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return {};
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'ddeal_supplier_upload_permissions_v1',
        JSON.stringify(supplierUploadPermissions)
      );
    } catch {
      // ignore
    }
  }, [supplierUploadPermissions]);

  const [supplierUploadRequests, setSupplierUploadRequests] = useState<SupplierUploadRequest[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_supplier_upload_requests_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SUPPLIER_UPLOAD_REQUESTS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(
        'ddeal_supplier_upload_requests_v1',
        JSON.stringify(supplierUploadRequests)
      );
    } catch {
      // ignore
    }
  }, [supplierUploadRequests]);

  const [supplierStock, setSupplierStock] = useState<SupplierStockItem[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_supplier_stock_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SUPPLIER_STOCK;
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_supplier_stock_v1', JSON.stringify(supplierStock));
    } catch {
      // ignore
    }
  }, [supplierStock]);

  const [supplierTransactions, setSupplierTransactions] = useState<SupplierTransactionRecord[]>(() =>
    readSyncFallback<SupplierTransactionRecord[]>('ddeal_supplier_transactions_v1', INITIAL_SUPPLIER_TRANSACTIONS)
  );
  const [supplierInvoices, setSupplierInvoices] = useState<SupplierInvoiceRecord[]>(() =>
    readSyncFallback<SupplierInvoiceRecord[]>('ddeal_supplier_invoices_v1', INITIAL_SUPPLIER_INVOICES)
  );
  const [adminMasterStock, setAdminMasterStock] = useState<AdminMasterStockRow[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_admin_master_stock_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_ADMIN_MASTER_STOCK;
  });

  useEffect(() => {
    try {
      localStorage.setItem('ddeal_admin_master_stock_v1', JSON.stringify(adminMasterStock));
    } catch {
      // ignore
    }
  }, [adminMasterStock]);

  const withMatchingStoneCount = (sheet: RapaportSheetMeta): RapaportSheetMeta => {
    const count = INITIAL_DIAMONDS.filter(
      (d) =>
        !extractFancyParts(d).isFancy &&
        (sheet.sheetType === 'round' ? isRoundShape(d.shape) : !isRoundShape(d.shape))
    ).length;
    return { ...sheet, updatedStones: sheet.updatedStones > 0 ? sheet.updatedStones : count };
  };

  const [rapaportRoundSheet, setRapaportRoundSheet] = useState<RapaportSheetMeta | null>(() => {
    try {
      const saved = localStorage.getItem('ddeal_rapaport_round_v1');
      if (saved === '__CLEARED__') return null;
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return withMatchingStoneCount(DEFAULT_ROUND_RAPAPORT_SHEET);
  });

  const [rapaportPearSheet, setRapaportPearSheet] = useState<RapaportSheetMeta | null>(() => {
    try {
      const saved = localStorage.getItem('ddeal_rapaport_pear_v1');
      if (saved === '__CLEARED__') return null;
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return withMatchingStoneCount(DEFAULT_PEAR_RAPAPORT_SHEET);
  });

  useEffect(() => {
    try {
      if (rapaportRoundSheet) {
        localStorage.setItem('ddeal_rapaport_round_v1', JSON.stringify(rapaportRoundSheet));
      } else {
        localStorage.setItem('ddeal_rapaport_round_v1', '__CLEARED__');
      }
    } catch {
      // ignore
    }
  }, [rapaportRoundSheet]);

  useEffect(() => {
    try {
      if (rapaportPearSheet) {
        localStorage.setItem('ddeal_rapaport_pear_v1', JSON.stringify(rapaportPearSheet));
      } else {
        localStorage.setItem('ddeal_rapaport_pear_v1', '__CLEARED__');
      }
    } catch {
      // ignore
    }
  }, [rapaportPearSheet]);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    readSyncFallback<ChatMessage[]>('ddeal_chat_messages_v1', INITIAL_CHAT)
  );
  const [certPreview, setCertPreview] = useState<CertPreviewTarget | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [pcHydrated, setPcHydrated] = useState(false);
  const [pcSavedAt, setPcSavedAt] = useState<string | null>(null);
  const [linkedPcFolderName, setLinkedPcFolderName] = useState<string | null>(null);
  const pcFolderHandleRef = React.useRef<PcDirectoryHandle | null>(null);
  const suppressNextPcSaveRef = React.useRef(false);
  const pcFolderSupported = isPcFolderPickerSupported();
  const [multiLinkSyncEnabled, setMultiLinkSyncEnabled] = useState<boolean>(() =>
    readSyncFallback<boolean>('ddeal_multi_link_sync_enabled_v1', false)
  );
  const [pcStorageStats, setPcStorageStats] = useState<PcStorageStats>({
    usedMB: '0.0',
    quotaMB: 'Local PC',
    persistent: false,
  });

  const refreshPcStorageStats = async () => {
    const stats = await getPcStorageStats();
    setPcStorageStats(stats);
  };

  const buildCurrentPcSnapshot = (): Record<string, unknown> => ({
    ddeal_registered_users: registeredUsers,
    ddeal_diamonds_v1: diamonds,
    ddeal_gemstones_v1: gemstones,
    ddeal_jewellery_v1: jewellery,
    ddeal_kyc_applicants: kycApplicants,
    ddeal_markup_clients: markupClients,
    ddeal_supplier_markups_v1: supplierMarkups,
    ddeal_stock_batches_v1: stockBatches,
    ddeal_supplier_feeds_v1: supplierFeeds,
    ddeal_supplier_upload_requests_v1: supplierUploadRequests,
    ddeal_supplier_stock_v1: supplierStock,
    ddeal_admin_master_stock_v1: adminMasterStock,
    ddeal_customer_feed_permissions_v1: customerFeedPermissions,
    ddeal_supplier_upload_permissions_v1: supplierUploadPermissions,
    ddeal_jewellery_custom_filters_v1: jewelleryCustomFilters,
    ddeal_blocked_user_ids_v1: blockedUserIds,
    ddeal_removed_user_ids_v1: removedUserIds,
    ddeal_rapaport_round_v1: rapaportRoundSheet,
    ddeal_rapaport_pear_v1: rapaportPearSheet,
    ddeal_active_holds_v1: activeHolds,
    ddeal_memos_v1: memos,
    ddeal_offers_v1: offers,
    ddeal_orders_v1: orders,
    ddeal_chat_messages_v1: chatMessages,
    ddeal_watchlist_ids_v1: watchlistIds,
    ddeal_bag_ids_v1: bagIds,
    ddeal_supplier_transactions_v1: supplierTransactions,
    ddeal_supplier_invoices_v1: supplierInvoices,
    ddeal_blind_mode_v1: blindMode,
    ddeal_admin_mediation_only_v1: adminMediationOnly,
    ddeal_supplier_upload_access_v1: supplierUploadAccess,
    ddeal_currency_v1: currency,
    ddeal_kyc_docs_v1: kycDocs,
    ddeal_supplier_kyc_docs_v1: supplierKycDocs,
  });

  const applyPcSnapshot = (stored: Record<string, unknown>, persistToDb = false): number => {
    let applied = 0;
    const applyArr = <T,>(
      key: string,
      setter: React.Dispatch<React.SetStateAction<T[]>>,
      nonEmptyOnly = false
    ) => {
      if (Array.isArray(stored[key]) && (!nonEmptyOnly || (stored[key] as unknown[]).length > 0)) {
        setter(stored[key] as T[]);
        if (persistToDb) void savePcKey(key, stored[key]);
        applied += 1;
      }
    };

    applyArr('ddeal_registered_users', setRegisteredUsers, true);
    applyArr('ddeal_diamonds_v1', setDiamonds);
    applyArr('ddeal_gemstones_v1', setGemstones);
    applyArr('ddeal_jewellery_v1', setJewellery);
    applyArr('ddeal_kyc_applicants', setKycApplicants);
    applyArr('ddeal_markup_clients', setMarkupClients);
    applyArr('ddeal_supplier_markups_v1', setSupplierMarkups);
    applyArr('ddeal_stock_batches_v1', setStockBatches);
    applyArr('ddeal_supplier_feeds_v1', setSupplierFeeds);
    applyArr('ddeal_supplier_upload_requests_v1', setSupplierUploadRequests);
    applyArr('ddeal_supplier_stock_v1', setSupplierStock);
    applyArr('ddeal_admin_master_stock_v1', setAdminMasterStock);
    applyArr('ddeal_blocked_user_ids_v1', setBlockedUserIds);
    applyArr('ddeal_removed_user_ids_v1', setRemovedUserIds);
    applyArr('ddeal_active_holds_v1', setActiveHolds);
    applyArr('ddeal_memos_v1', setMemos);
    applyArr('ddeal_offers_v1', setOffers);
    applyArr('ddeal_orders_v1', setOrders);
    applyArr('ddeal_chat_messages_v1', setChatMessages);
    applyArr('ddeal_watchlist_ids_v1', setWatchlistIds);
    applyArr('ddeal_bag_ids_v1', setBagIds);
    applyArr('ddeal_supplier_transactions_v1', setSupplierTransactions);
    applyArr('ddeal_supplier_invoices_v1', setSupplierInvoices);
    applyArr('ddeal_kyc_docs_v1', setKycDocs);
    applyArr('ddeal_supplier_kyc_docs_v1', setSupplierKycDocs);

    if (
      stored.ddeal_customer_feed_permissions_v1 &&
      typeof stored.ddeal_customer_feed_permissions_v1 === 'object'
    ) {
      setCustomerFeedPermissions(
        stored.ddeal_customer_feed_permissions_v1 as Record<string, CustomerFeedPermission>
      );
      if (persistToDb) {
        void savePcKey('ddeal_customer_feed_permissions_v1', stored.ddeal_customer_feed_permissions_v1);
      }
      applied += 1;
    }
    if (
      stored.ddeal_supplier_upload_permissions_v1 &&
      typeof stored.ddeal_supplier_upload_permissions_v1 === 'object'
    ) {
      setSupplierUploadPermissions(
        stored.ddeal_supplier_upload_permissions_v1 as Record<string, SupplierUploadPermission>
      );
      if (persistToDb) {
        void savePcKey(
          'ddeal_supplier_upload_permissions_v1',
          stored.ddeal_supplier_upload_permissions_v1
        );
      }
      applied += 1;
    }
    if (
      stored.ddeal_jewellery_custom_filters_v1 &&
      typeof stored.ddeal_jewellery_custom_filters_v1 === 'object'
    ) {
      const f = stored.ddeal_jewellery_custom_filters_v1 as Partial<JewelleryCustomFilterOptions>;
      const cleanFilters: JewelleryCustomFilterOptions = {
        categories: Array.isArray(f.categories) ? f.categories : [],
        metals: Array.isArray(f.metals) ? f.metals : [],
        styles: Array.isArray(f.styles) ? f.styles : [],
        labs: Array.isArray(f.labs) ? f.labs : [],
        locations: Array.isArray(f.locations) ? f.locations : [],
      };
      setJewelleryCustomFilters(cleanFilters);
      if (persistToDb) void savePcKey('ddeal_jewellery_custom_filters_v1', cleanFilters);
      applied += 1;
    }
    if ('ddeal_rapaport_round_v1' in stored) {
      setRapaportRoundSheet(stored.ddeal_rapaport_round_v1 as RapaportSheetMeta | null);
      if (persistToDb) void savePcKey('ddeal_rapaport_round_v1', stored.ddeal_rapaport_round_v1);
      applied += 1;
    }
    if ('ddeal_rapaport_pear_v1' in stored) {
      setRapaportPearSheet(stored.ddeal_rapaport_pear_v1 as RapaportSheetMeta | null);
      if (persistToDb) void savePcKey('ddeal_rapaport_pear_v1', stored.ddeal_rapaport_pear_v1);
      applied += 1;
    }
    if (typeof stored.ddeal_blind_mode_v1 === 'boolean') {
      setBlindMode(stored.ddeal_blind_mode_v1);
      if (persistToDb) void savePcKey('ddeal_blind_mode_v1', stored.ddeal_blind_mode_v1);
      applied += 1;
    }
    if (typeof stored.ddeal_admin_mediation_only_v1 === 'boolean') {
      setAdminMediationOnly(stored.ddeal_admin_mediation_only_v1);
      if (persistToDb) void savePcKey('ddeal_admin_mediation_only_v1', stored.ddeal_admin_mediation_only_v1);
      applied += 1;
    }
    if (
      stored.ddeal_supplier_upload_access_v1 === 'diamonds' ||
      stored.ddeal_supplier_upload_access_v1 === 'all'
    ) {
      setSupplierUploadAccessState(stored.ddeal_supplier_upload_access_v1);
      if (persistToDb) void savePcKey('ddeal_supplier_upload_access_v1', stored.ddeal_supplier_upload_access_v1);
      applied += 1;
    }
    if (typeof stored.ddeal_currency_v1 === 'string') {
      setCurrency(stored.ddeal_currency_v1 as CurrencyCode);
      if (persistToDb) void savePcKey('ddeal_currency_v1', stored.ddeal_currency_v1);
      applied += 1;
    }
    return applied;
  };

  // Optional non-blocking cross-link live bridge (OFF by default; 100% PC Space Only unless enabled)
  const {
    firebaseUser,
    cloudSyncActive,
    cloudSyncing,
    lastSyncedAt: lastCloudSyncedAt,
    cloudSyncErrorMessage: cloudSyncErrorMsg,
    clearCloudSyncError,
    connectGoogleAccount,
    forceSyncNow: forceCloudSyncNow,
  } = useFirestoreCloudSync(
    {
      diamonds,
      setDiamonds,
      gemstones,
      setGemstones,
      jewellery,
      setJewellery,
      registeredUsers,
      setRegisteredUsers,
      kycApplicants,
      setKycApplicants,
      activeHolds,
      setActiveHolds,
      memos,
      setMemos,
      offers,
      setOffers,
      orders,
      setOrders,
      chatMessages,
      setChatMessages,
      supplierFeeds,
      setSupplierFeeds,
      markupClients,
      setMarkupClients,
      customerFeedPermissions,
      setCustomerFeedPermissions,
      supplierUploadPermissions,
      setSupplierUploadPermissions,
      supplierUploadRequests,
      setSupplierUploadRequests,
      supplierStock,
      setSupplierStock,
      supplierTransactions,
      setSupplierTransactions,
      supplierInvoices,
      setSupplierInvoices,
      supplierMarkups,
      setSupplierMarkups,
      stockBatches,
      setStockBatches,
      adminMasterStock,
      setAdminMasterStock,
      jewelleryCustomFilters,
      setJewelleryCustomFilters,
      rapaportRoundSheet,
      setRapaportRoundSheet,
      rapaportPearSheet,
      setRapaportPearSheet,
      blindMode,
      setBlindMode,
      adminMediationOnly,
      setAdminMediationOnly,
      supplierUploadAccess,
      setSupplierUploadAccessState,
      blockedUserIds,
      setBlockedUserIds,
      removedUserIds,
      setRemovedUserIds,
      watchlistIds,
      setWatchlistIds,
      bagIds,
      setBagIds,
    },
    multiLinkSyncEnabled
  );

  // Hydrate full PC IndexedDB workspace & saved PC folder handle on startup
  useEffect(() => {
    let active = true;
    void (async () => {
      await requestPersistentPcStorage();
      const [stored, savedFolder] = await Promise.all([loadAllPcKeys(), getSavedPcFolderHandle()]);
      if (!active) return;

      suppressNextPcSaveRef.current = true;
      applyPcSnapshot(stored, false);
      if (savedFolder) {
        pcFolderHandleRef.current = savedFolder;
        setLinkedPcFolderName(savedFolder.name);
      }

      setPcHydrated(true);
      await refreshPcStorageStats();
    })();
    return () => {
      active = false;
    };
  }, []);

  // Instant live sync across all browser tabs & installed PC PWA windows on this PC
  useEffect(() => {
    const unsub = subscribePcSpaceUpdates((keys) => {
      void (async () => {
        const updated = await loadPcKeys(keys);
        if (Object.keys(updated).length === 0) return;
        suppressNextPcSaveRef.current = true;
        applyPcSnapshot(updated, false);
        setPcSavedAt(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        );
      })();
    });
    return unsub;
  }, []);

  // Save full workspace into PC IndexedDB + bounded localStorage mirror + linked PC folder + BroadcastChannel
  useEffect(() => {
    if (!pcHydrated) return;
    if (suppressNextPcSaveRef.current) {
      suppressNextPcSaveRef.current = false;
      return;
    }
    const timer = window.setTimeout(() => {
      void (async () => {
        const snapshot = buildCurrentPcSnapshot();
        const entries = Object.entries(snapshot);
        await Promise.all(entries.map(([k, v]) => savePcKey(k, v)));
        if (pcFolderHandleRef.current) {
          await writePcFolderSnapshot(pcFolderHandleRef.current, snapshot);
        }
        broadcastPcSpaceUpdate(entries.map(([k]) => k));
        setPcSavedAt(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
        );
        await refreshPcStorageStats();
      })();
    }, 220);
    return () => window.clearTimeout(timer);
  }, [
    pcHydrated,
    registeredUsers,
    diamonds,
    gemstones,
    jewellery,
    kycApplicants,
    markupClients,
    supplierMarkups,
    stockBatches,
    supplierFeeds,
    supplierUploadRequests,
    supplierStock,
    adminMasterStock,
    customerFeedPermissions,
    supplierUploadPermissions,
    jewelleryCustomFilters,
    blockedUserIds,
    removedUserIds,
    rapaportRoundSheet,
    rapaportPearSheet,
    activeHolds,
    memos,
    offers,
    orders,
    chatMessages,
    watchlistIds,
    bagIds,
    supplierTransactions,
    supplierInvoices,
    blindMode,
    adminMediationOnly,
    supplierUploadAccess,
    currency,
    kycDocs,
    supplierKycDocs,
  ]);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigateTo = (next: ScreenId) => {
    const safeNext: ScreenId =
      !isAdminPortalMode() && isAdminOnlyScreen(next)
        ? userRole === 'buyer'
          ? 'diamond-search-criteria'
          : 'sign-in'
        : next;
    setScreen(safeNext);
    setHistory((prev) => (prev[prev.length - 1] === safeNext ? prev : [...prev, safeNext]));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goBack = (fallback: ScreenId = 'diamond-search-criteria') => {
    if (history.length > 1) {
      const nextHist = history.slice(0, -1);
      setHistory(nextHist);
      setScreen(nextHist[nextHist.length - 1]);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigateTo(fallback);
    }
  };

  const formatKycDateLabel = (raw?: string, fallback = '31 Dec 2027'): string => {
    if (!raw) return fallback;
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
      const parsed = new Date(`${raw}T00:00:00`);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });
      }
    }
    return raw;
  };

  const getKycExpiryStatus = (raw?: string): KycDocument['expiryStatus'] => {
    if (!raw) return 'Valid';
    const today = new Date().toISOString().slice(0, 10);
    if (raw < today) return 'Expired';
    const parsed = new Date(`${raw}T00:00:00`);
    if (!Number.isNaN(parsed.getTime())) {
      const diffDays = (parsed.getTime() - Date.now()) / (1000 * 60 * 60 * 24);
      if (diffDays <= 45) return 'Expiring Soon';
    }
    return 'Valid';
  };

  const buildBuyerKycDocs = (matched: RegisteredUser, isCustomer: boolean): KycDocument[] => {
    if (isCustomer) {
      const idFile = matched.docFiles?.['Emirates ID / Passport Copy'];
      const idExp = matched.docExpiries?.['Emirates ID / Passport Copy'] || matched.docExpiries?.['Emirates ID / Passport'];
      const addrFile = matched.docFiles?.['Proof of Address'];
      const addrExp = matched.docExpiries?.['Proof of Address'];
      return [
        {
          id: `cust-doc-1-${matched.userId}`,
          type: 'Emirates ID / Passport',
          title: 'Emirates ID / Passport Copy',
          fileName: idFile || 'Not uploaded during sign up',
          uploadedAt: matched.createdAt ? formatKycDateLabel(matched.createdAt, 'Verified') : 'On Sign Up',
          status: idFile ? (matched.approved ? 'Verified' : 'Pending') : 'Pending',
          expiryDate: formatKycDateLabel(idExp, '30 Sep 2027'),
          expiryStatus: getKycExpiryStatus(idExp),
        },
        {
          id: `cust-doc-2-${matched.userId}`,
          type: 'Proof of Address',
          title: 'Proof of Address',
          fileName: addrFile || 'Not uploaded during sign up',
          uploadedAt: matched.createdAt ? formatKycDateLabel(matched.createdAt, 'Verified') : 'On Sign Up',
          status: addrFile ? (matched.approved ? 'Verified' : 'Pending') : 'Pending',
          expiryDate: formatKycDateLabel(addrExp, '31 Dec 2027'),
          expiryStatus: getKycExpiryStatus(addrExp),
        },
      ];
    }

    if (matched.docFiles || matched.docExpiries) {
      const licFile = matched.docFiles?.['Trade License / Incorporation'];
      const licExp = matched.docExpiries?.['Trade License / Incorporation'];
      const sigFile = matched.docFiles?.['Signatory ID / Passport'];
      const sigExp = matched.docExpiries?.['Signatory ID / Passport'];
      const vatFile = matched.docFiles?.['VAT / Tax Certificate'];
      const vatExp = matched.docExpiries?.['VAT / Tax Certificate'];
      return [
        {
          id: `comp-doc-1-${matched.userId}`,
          type: 'Trade License',
          title: 'Trade License / Incorporation',
          fileName: licFile || 'Not uploaded during sign up',
          uploadedAt: matched.createdAt ? formatKycDateLabel(matched.createdAt, 'Verified') : 'On Sign Up',
          status: licFile ? (matched.approved ? 'Verified' : 'Pending') : 'Pending',
          expiryDate: formatKycDateLabel(licExp, '30 Jun 2027'),
          expiryStatus: getKycExpiryStatus(licExp),
        },
        {
          id: `comp-doc-2-${matched.userId}`,
          type: 'PAN / ID',
          title: 'Signatory ID / Passport',
          fileName: sigFile || 'Not uploaded during sign up',
          uploadedAt: matched.createdAt ? formatKycDateLabel(matched.createdAt, 'Verified') : 'On Sign Up',
          status: sigFile ? (matched.approved ? 'Verified' : 'Pending') : 'Pending',
          expiryDate: formatKycDateLabel(sigExp, '30 Jun 2027'),
          expiryStatus: getKycExpiryStatus(sigExp),
        },
        {
          id: `comp-doc-3-${matched.userId}`,
          type: 'GST / Tax',
          title: 'VAT / Tax Certificate',
          fileName: vatFile || 'Not uploaded during sign up',
          uploadedAt: matched.createdAt ? formatKycDateLabel(matched.createdAt, 'Verified') : 'On Sign Up',
          status: vatFile ? (matched.approved ? 'Verified' : 'Pending') : 'Pending',
          expiryDate: formatKycDateLabel(vatExp, '30 Jun 2027'),
          expiryStatus: getKycExpiryStatus(vatExp),
        },
      ];
    }

    return INITIAL_KYC_DOCS;
  };

  const resolveUserIdAliases = (userId: string, email?: string): string[] => {
    const aliases = new Set<string>();
    const uid = userId.trim().toLowerCase();
    if (uid) aliases.add(uid);
    if (uid === 'sup-mum-02' || uid === 'supplier') {
      aliases.add('sup-mum-02');
      aliases.add('supplier');
    }
    if (uid === 'ak4092' || uid === 'ddeal-trd-4092') {
      aliases.add('ak4092');
      aliases.add('ddeal-trd-4092');
    }
    const cleanEmail = (email || '').trim().toLowerCase();
    if (cleanEmail) aliases.add(cleanEmail);
    return Array.from(aliases);
  };

  const activateMatchedUser = (matched: RegisteredUser) => {
    setUserRole(matched.role);
    setCurrentUserId(matched.userId);
    if (matched.role === 'buyer') {
      const initials = matched.fullName
        .split(' ')
        .filter(Boolean)
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      const isCustomer = matched.accountType === 'Customer';
      if (isCustomer) {
        setProfile({
          ...INITIAL_INDIVIDUAL_PROFILE,
          tradeId: matched.userId,
          accountType: 'Customer',
          name: matched.fullName,
          initials: initials || 'CB',
          companyName: '',
          idNumber: matched.tradeLicenseNo || INITIAL_INDIVIDUAL_PROFILE.idNumber,
          cityCountry: matched.country || 'Dubai, UAE',
          hubs: matched.country || 'Dubai, UAE',
          email: matched.email,
          phone: matched.phone,
          gst: '',
          pan: '',
          bourseAddress: matched.address || matched.country || 'Dubai, UAE',
        });
        setKycDocs(buildBuyerKycDocs(matched, true));
      } else {
        setProfile({
          ...INITIAL_PROFILE,
          tradeId: matched.userId,
          accountType: 'Company',
          name: matched.fullName,
          initials: initials || 'AK',
          companyName: matched.companyName || INITIAL_PROFILE.companyName,
          idNumber: undefined,
          cityCountry: matched.country || INITIAL_PROFILE.hubs,
          hubs: matched.country || INITIAL_PROFILE.hubs,
          email: matched.email,
          phone: matched.phone,
          gst: matched.gstNo || matched.tradeLicenseNo || INITIAL_PROFILE.gst,
          pan: matched.panNo || INITIAL_PROFILE.pan,
          bourseAddress: matched.address || matched.country || INITIAL_PROFILE.bourseAddress,
        });
        setKycDocs(buildBuyerKycDocs(matched, false));
      }
    }
    if (matched.role === 'admin') {
      navigateTo('admin-profile');
    } else if (matched.role === 'supplier') {
      navigateTo('supplier-portal');
    } else {
      navigateTo('diamond-search-criteria');
    }
  };

  const signIn = (
    rawId: string,
    password: string
  ): { ok: boolean; error?: string; role?: 'buyer' | 'admin' | 'supplier' } => {
    const id = rawId.trim();
    if (!id || !password.trim()) {
      return { ok: false, error: 'Please enter both User ID and Password.' };
    }
    const lower = id.toLowerCase();
    const matched = registeredUsers.find(
      (u) => u.userId.toLowerCase() === lower || u.email.toLowerCase() === lower
    );

    if (lower !== 'admin' && (matched?.blocked || blockedUserIds.includes(lower))) {
      return {
        ok: false,
        error: 'This User ID has been blocked by Trade Admin. Please contact Diamond Deal LLC.',
      };
    }

    const portalMode = isAdminPortalMode();

    if (matched) {
      if (!portalMode && (matched.role === 'admin' || matched.role === 'supplier')) {
        return {
          ok: false,
          error: 'Admin and Supplier accounts must sign in on the Admin & Supplier Portal webpage.',
        };
      }
      if (portalMode && matched.role === 'buyer') {
        return {
          ok: false,
          error: 'Buyer accounts must sign in on the main Buyer app.',
        };
      }
      if (matched.password && matched.password !== password) {
        return { ok: false, error: 'Invalid credentials. Please check your User ID or Password.' };
      }
      if (!matched.approved) {
        return { ok: false, error: 'Account pending admin approval. Please wait for approval.' };
      }
      const today = new Date().toISOString().slice(0, 10);
      const hasExpiredDoc =
        matched.docExpiries &&
        Object.values(matched.docExpiries).some((exp) => Boolean(exp) && exp < today);
      if (hasExpiredDoc) {
        return {
          ok: false,
          error: 'Your KYC document has expired. Please renew your KYC before using the app.',
        };
      }
      activateMatchedUser(matched);
      return { ok: true, role: matched.role };
    }

    if (lower === 'admin') {
      if (!portalMode) {
        return {
          ok: false,
          error: 'Admin and Supplier accounts must sign in on the Admin & Supplier Portal webpage.',
        };
      }
      setUserRole('admin');
      setCurrentUserId('admin');
      navigateTo('admin-profile');
      return { ok: true, role: 'admin' };
    }

    if (removedUserIds.includes(lower)) {
      return {
        ok: false,
        error: 'This User ID has been removed by Trade Admin and cannot sign in.',
      };
    }

    return {
      ok: false,
      error: 'User ID not found. Please sign in with your approved User ID or sign up for KYC.',
    };
  };

  const linkPcFolder = async (): Promise<{ ok: boolean; error?: string }> => {
    const res = await pickPcFolderHandle();
    if (!res.ok || !res.handle) {
      if (res.error) showToast(res.error);
      return { ok: false, error: res.error };
    }
    pcFolderHandleRef.current = res.handle;
    setLinkedPcFolderName(res.handle.name);
    const snapshot = buildCurrentPcSnapshot();
    await writePcFolderSnapshot(res.handle, snapshot);
    showToast(`Linked PC folder "${res.handle.name}" — changes auto-save there`);
    return { ok: true };
  };

  const loadFromPcFolder = async (): Promise<{ ok: boolean; error?: string }> => {
    let handle = pcFolderHandleRef.current;
    if (!handle) {
      const picked = await pickPcFolderHandle();
      if (!picked.ok || !picked.handle) {
        if (picked.error) showToast(picked.error);
        return { ok: false, error: picked.error };
      }
      handle = picked.handle;
      pcFolderHandleRef.current = handle;
      setLinkedPcFolderName(handle.name);
    }
    const data = await readPcFolderSnapshot(handle);
    if (!data) {
      showToast('No workspace file found in that PC folder yet');
      return { ok: false, error: 'No ddeal-pc-workspace.json file found in folder.' };
    }
    suppressNextPcSaveRef.current = true;
    const count = applyPcSnapshot(data, true);
    broadcastPcSpaceUpdate([...PC_DATA_KEYS]);
    await refreshPcStorageStats();
    showToast(`Loaded ${count} datasets from PC folder "${handle.name}"`);
    return { ok: true };
  };

  const unlinkPcFolder = async () => {
    pcFolderHandleRef.current = null;
    setLinkedPcFolderName(null);
    await savePcFolderHandle(null);
    showToast('Unlinked PC folder (IndexedDB space remains active)');
  };

  const toggleMultiLinkSync = async (enable?: boolean): Promise<{ ok: boolean; error?: string }> => {
    const next = typeof enable === 'boolean' ? enable : !multiLinkSyncEnabled;
    clearCloudSyncError();
    if (!next) {
      setMultiLinkSyncEnabled(false);
      void savePcKey('ddeal_multi_link_sync_enabled_v1', false);
      showToast('Switched to PC Local Space Only');
      return { ok: true };
    }
    const res = await connectGoogleAccount();
    if (!res.ok) {
      showToast(res.error || 'Unable to enable multi-link live sync');
      return { ok: false, error: res.error };
    }
    setMultiLinkSyncEnabled(true);
    void savePcKey('ddeal_multi_link_sync_enabled_v1', true);
    showToast(`Multi-Link Live Sync active (${res.user?.email || 'Google'})`);
    return { ok: true };
  };

  const exportPcBackup = () => {
    const blob = buildPcBackupBlob(buildCurrentPcSnapshot());
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ddeal-pc-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Saved full DDEAL backup file to your PC');
  };

  const importPcBackup = async (
    file: File
  ): Promise<{ ok: boolean; error?: string; restoredCount?: number }> => {
    try {
      const data = await parsePcBackupFile(file);
      suppressNextPcSaveRef.current = true;
      const restoredCount = applyPcSnapshot(data, true);
      if (pcFolderHandleRef.current) {
        await writePcFolderSnapshot(pcFolderHandleRef.current, buildCurrentPcSnapshot());
      }
      broadcastPcSpaceUpdate([...PC_DATA_KEYS]);
      await refreshPcStorageStats();
      showToast(`Restored ${restoredCount} data sets into PC local space`);
      return { ok: true, restoredCount };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to read PC backup file.';
      showToast(message);
      return { ok: false, error: message };
    }
  };

  const signOut = () => {
    setUserRole(null);
    setCurrentUserId(null);
    setHistory(['sign-in']);
    setScreen('sign-in');
  };

  const registerKycUser = (data: Omit<RegisteredUser, 'id' | 'createdAt' | 'approved' | 'role'>) => {
    const cleanUid = data.userId.trim();
    const exists = registeredUsers.some(
      (u) => u.userId.toLowerCase() === cleanUid.toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'This User ID is already registered. Please choose another.' };
    }
    const aliases = resolveUserIdAliases(cleanUid, data.email);
    setRemovedUserIds((prev) => prev.filter((item) => !aliases.includes(item)));
    setBlockedUserIds((prev) => prev.filter((item) => !aliases.includes(item)));

    const role: RegisteredUser['role'] = data.accountType === 'Supplier' ? 'supplier' : 'buyer';
    const newUser: RegisteredUser = {
      ...data,
      userId: cleanUid,
      id: `u-${Date.now()}`,
      role,
      approved: false,
      blocked: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setRegisteredUsers((prev) => [newUser, ...prev]);
    const docSummary =
      data.accountType === 'Supplier'
        ? 'IEC · Signatory ID · Bank/SWIFT · KP'
        : data.accountType === 'Company'
          ? 'Trade License · Signatory ID · Tax Cert'
          : 'ID/Passport · Address Proof';
    const kycEntry: KycApplicantRecord = {
      id: `kyc-${newUser.id}`,
      userId: newUser.userId,
      name:
        data.accountType === 'Supplier'
          ? `[Supplier] ${newUser.companyName || newUser.fullName}`
          : newUser.companyName || newUser.fullName,
      city: newUser.country || 'India',
      submittedLabel: 'Submitted just now',
      gst: newUser.gstNo
        ? `GST: ${newUser.gstNo}`
        : newUser.tradeLicenseNo
          ? `LIC: ${newUser.tradeLicenseNo}`
          : `ID: ${newUser.userId}`,
      docs: docSummary,
      status: 'Pending',
    };
    setKycApplicants((prev) => [kycEntry, ...prev]);
    return { ok: true };
  };

  const isProtectedAdminRecord = (u?: RegisteredUser, rawId?: string) => {
    const uid = (u?.userId || rawId || '').trim().toLowerCase();
    const cur = (currentUserId || '').trim().toLowerCase();
    return uid === 'admin' || (Boolean(cur) && uid === cur);
  };

  const approveRegisteredUser = (id: string, approve: boolean) => {
    const targetUser = registeredUsers.find((u) => u.id === id);
    if (targetUser && isProtectedAdminRecord(targetUser) && !approve) {
      showToast('Primary or active Admin account cannot be paused');
      return;
    }
    setRegisteredUsers((prev) =>
      prev.map((u) =>
        u.id === id
          ? {
              ...u,
              approved: approve,
              blocked: approve ? false : u.blocked,
              blockedAt: approve ? undefined : u.blockedAt,
            }
          : u
      )
    );
    if (approve && targetUser) {
      const aliases = resolveUserIdAliases(targetUser.userId, targetUser.email);
      setBlockedUserIds((prev) => prev.filter((item) => !aliases.includes(item)));
    }
    if (targetUser && targetUser.role === 'buyer') {
      const aliases = resolveUserIdAliases(targetUser.userId, targetUser.email);
      setMarkupClients((prev) => {
        const exists = prev.some(
          (c) =>
            aliases.includes(c.userId.trim().toLowerCase()) ||
            c.name.toLowerCase() === (targetUser.companyName || targetUser.fullName).toLowerCase()
        );
        if (exists) {
          return prev.map((c) =>
            aliases.includes(c.userId.trim().toLowerCase()) ||
            c.name.toLowerCase() === (targetUser.companyName || targetUser.fullName).toLowerCase()
              ? { ...c, approved: approve }
              : c
          );
        }
        if (!approve) return prev;
        return [
          {
            id: `c-${Date.now()}`,
            userId: targetUser.userId,
            name: targetUser.companyName || targetUser.fullName,
            accountType: targetUser.accountType === 'Customer' ? 'Customer' : 'Company',
            city: targetUser.country || 'Mumbai',
            diamonds: 2.5,
            gems: 4.0,
            jewellery: 5.0,
            approved: true,
          },
          ...prev,
        ];
      });
    }
    showToast(approve ? `User ID ${targetUser?.userId || ''} approved` : `User ID ${targetUser?.userId || ''} paused`);
  };

  const toggleBlockUser = (idOrUserId: string) => {
    const clean = idOrUserId.trim().toLowerCase();
    const targetUser = registeredUsers.find(
      (u) => u.id === idOrUserId || u.userId.trim().toLowerCase() === clean
    );
    if (isProtectedAdminRecord(targetUser, clean)) {
      showToast('Primary or active Admin account cannot be blocked');
      return;
    }

    const displayId = targetUser?.userId || idOrUserId;
    const aliases = resolveUserIdAliases(displayId, targetUser?.email);
    const nextBlocked = targetUser
      ? !targetUser.blocked
      : !blockedUserIds.includes(clean);
    const blockedDate = new Date().toISOString().slice(0, 10);

    if (targetUser) {
      setRegisteredUsers((prev) =>
        prev.map((u) =>
          u.id === targetUser.id
            ? {
                ...u,
                blocked: nextBlocked,
                blockedAt: nextBlocked ? blockedDate : undefined,
              }
            : u
        )
      );
    }

    setBlockedUserIds((prev) => {
      if (nextBlocked) {
        return Array.from(new Set([...prev, ...aliases]));
      }
      return prev.filter((item) => !aliases.includes(item));
    });

    if (targetUser?.role === 'buyer') {
      setMarkupClients((prev) =>
        prev.map((c) =>
          aliases.includes(c.userId.trim().toLowerCase())
            ? { ...c, approved: !nextBlocked && targetUser.approved }
            : c
        )
      );
    }

    if (targetUser?.role === 'supplier') {
      const codeLower = targetUser.userId.trim().toLowerCase();
      setSupplierFeeds((prev) =>
        prev.map((f) =>
          f.code.trim().toLowerCase() === codeLower ? { ...f, active: !nextBlocked } : f
        )
      );
      setSupplierMarkups((prev) =>
        prev.map((s) =>
          s.supplierCode.trim().toLowerCase() === codeLower ? { ...s, active: !nextBlocked } : s
        )
      );
    }

    showToast(
      nextBlocked
        ? `Blocked User ID ${displayId} — sign-in disabled`
        : `Unblocked User ID ${displayId} — access restored`
    );
  };

  const removeUserAccount = (idOrUserId: string) => {
    const clean = idOrUserId.trim().toLowerCase();
    const targetUser = registeredUsers.find(
      (u) => u.id === idOrUserId || u.userId.trim().toLowerCase() === clean
    );
    if (isProtectedAdminRecord(targetUser, clean)) {
      showToast('Primary or active Admin account cannot be removed');
      return;
    }

    const displayId = targetUser?.userId || idOrUserId;
    const aliases = resolveUserIdAliases(displayId, targetUser?.email);

    if (targetUser) {
      setRegisteredUsers((prev) => prev.filter((u) => u.id !== targetUser.id));
    }

    setRemovedUserIds((prev) => Array.from(new Set([...prev, ...aliases])));
    setBlockedUserIds((prev) => prev.filter((item) => !aliases.includes(item)));

    setKycApplicants((prev) =>
      prev.filter(
        (k) =>
          !(
            (k.userId && aliases.includes(k.userId.trim().toLowerCase())) ||
            (targetUser && k.id === `kyc-${targetUser.id}`)
          )
      )
    );

    setMarkupClients((prev) =>
      prev.filter((c) => !aliases.includes(c.userId.trim().toLowerCase()))
    );

    setCustomerFeedPermissions((prev) => {
      const next = { ...prev };
      Object.keys(next).forEach((k) => {
        if (
          aliases.includes(k.toLowerCase()) ||
          aliases.includes((next[k].userId || '').trim().toLowerCase())
        ) {
          delete next[k];
        }
      });
      return next;
    });

    if (targetUser?.role === 'supplier') {
      const codeLower = targetUser.userId.trim().toLowerCase();
      setSupplierFeeds((prev) =>
        prev.filter((f) => f.code.trim().toLowerCase() !== codeLower)
      );
      setSupplierMarkups((prev) =>
        prev.filter((s) => s.supplierCode.trim().toLowerCase() !== codeLower)
      );
      setSupplierUploadPermissions((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((k) => {
          if (
            k.toLowerCase() === codeLower ||
            (next[k].supplierCode || '').trim().toLowerCase() === codeLower
          ) {
            delete next[k];
          }
        });
        return next;
      });
    }

    showToast(`Removed User ID ${displayId}`);
  };

  const activeAdminUser: RegisteredUser = (() => {
    const cur = (currentUserId || '').trim().toLowerCase();
    const signedInAdmin =
      (cur &&
        registeredUsers.find(
          (u) => u.role === 'admin' && u.userId.trim().toLowerCase() === cur
        )) ||
      registeredUsers.find((u) => u.userId.trim().toLowerCase() === 'admin') ||
      registeredUsers.find((u) => u.role === 'admin') ||
      DEFAULT_REGISTERED_USERS.find((u) => u.role === 'admin')!;
    return {
      ...signedInAdmin,
      deskCode: signedInAdmin.deskCode || 'MUM-BKC-DESK-01',
      approvalLimit: signedInAdmin.approvalLimit || '$1,000,000 / Memo',
      hubs: signedInAdmin.hubs || 'Mumbai · Surat · Antwerp',
      adminTitle:
        signedInAdmin.adminTitle ||
        (signedInAdmin.userId.toLowerCase() === 'admin' ? 'Super Admin' : 'Trade Desk Admin'),
    };
  })();

  const addAdminAccount = (input: {
    userId: string;
    password: string;
    fullName: string;
    email: string;
    phone: string;
    adminTitle?: string;
    country?: string;
    hubs?: string;
    deskCode?: string;
    approvalLimit?: string;
    address?: string;
    tradeLicenseNo?: string;
  }): { ok: boolean; error?: string; user?: RegisteredUser } => {
    const cleanUid = input.userId.trim();
    const cleanName = input.fullName.trim();
    const cleanEmail = input.email.trim();
    const cleanPhone = input.phone.trim();
    const cleanPwd = input.password.trim();

    if (!cleanUid || !cleanName || !cleanEmail || !cleanPwd) {
      return { ok: false, error: 'Enter Admin User ID, Full Name, Email, and Password.' };
    }
    if (cleanPwd.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }
    const exists = registeredUsers.some(
      (u) => u.userId.trim().toLowerCase() === cleanUid.toLowerCase()
    );
    if (exists) {
      return { ok: false, error: `User ID "${cleanUid}" already exists.` };
    }

    const aliases = resolveUserIdAliases(cleanUid, cleanEmail);
    setRemovedUserIds((prev) => prev.filter((item) => !aliases.includes(item)));
    setBlockedUserIds((prev) => prev.filter((item) => !aliases.includes(item)));

    const newAdmin: RegisteredUser = {
      id: `u-adm-${Date.now()}`,
      userId: cleanUid,
      password: cleanPwd,
      accountType: 'Company',
      fullName: cleanName,
      companyName: 'Diamond Deal LLC',
      email: cleanEmail,
      phone: cleanPhone || '+91 98200 11420',
      country: input.country?.trim() || 'India · UAE',
      role: 'admin',
      approved: true,
      blocked: false,
      tradeLicenseNo: input.tradeLicenseNo?.trim() || 'DXB-DMCC-99104',
      address: input.address?.trim() || 'Diamond Deal LLC Trade Desk',
      deskCode: input.deskCode?.trim() || `DESK-${cleanUid.toUpperCase()}`,
      approvalLimit: input.approvalLimit?.trim() || '$500,000 / Memo',
      hubs: input.hubs?.trim() || 'Mumbai · Dubai · Antwerp',
      adminTitle: input.adminTitle?.trim() || 'Trade Admin',
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setRegisteredUsers((prev) => [...prev, newAdmin]);
    showToast(`Added Admin ID ${cleanUid}`);
    return { ok: true, user: newAdmin };
  };

  const updateAdminProfile = (
    patch: Partial<RegisteredUser>,
    targetId?: string
  ): { ok: boolean; error?: string } => {
    const resolvedId = targetId || activeAdminUser.id;
    const target = registeredUsers.find((u) => u.id === resolvedId);
    if (!target) {
      return { ok: false, error: 'Admin record not found.' };
    }
    if (patch.userId) {
      const nextUid = patch.userId.trim();
      const conflict = registeredUsers.some(
        (u) => u.id !== target.id && u.userId.trim().toLowerCase() === nextUid.toLowerCase()
      );
      if (!nextUid || conflict) {
        return { ok: false, error: 'User ID is invalid or already in use.' };
      }
    }
    setRegisteredUsers((prev) =>
      prev.map((u) =>
        u.id === target.id
          ? {
              ...u,
              ...patch,
              userId: patch.userId ? patch.userId.trim() : u.userId,
              fullName: patch.fullName !== undefined ? patch.fullName.trim() || u.fullName : u.fullName,
              email: patch.email !== undefined ? patch.email.trim() || u.email : u.email,
              phone: patch.phone !== undefined ? patch.phone.trim() : u.phone,
            }
          : u
      )
    );
    if (patch.userId && target.userId === currentUserId) {
      setCurrentUserId(patch.userId.trim());
    }
    showToast('Admin profile details updated');
    return { ok: true };
  };

  const updateUserPassword = (
    currentPwd: string,
    newPwd: string
  ): { ok: boolean; error?: string } => {
    if (newPwd.trim().length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }
    const uid = (currentUserId || (userRole === 'admin' ? activeAdminUser.userId : profile.tradeId) || '')
      .trim()
      .toLowerCase();
    const target = registeredUsers.find((u) => u.userId.trim().toLowerCase() === uid);
    if (target) {
      if (target.password && target.password !== currentPwd) {
        return { ok: false, error: 'Current password is incorrect.' };
      }
      setRegisteredUsers((prev) =>
        prev.map((u) => (u.id === target.id ? { ...u, password: newPwd.trim() } : u))
      );
    }
    showToast('Account password updated');
    return { ok: true };
  };

  const resetDiamondCriteria = () => {
    setDiamondCriteria({
      origin: diamondCriteria.origin,
      query: '',
      shapes: [],
      caratFrom: '',
      caratTo: '',
      colorMode: 'white',
      whiteColors: [],
      fancyColors: [],
      fancyIntensity: [],
      fancyOvertone: [],
      clarity: [],
      finishPreset: [],
      cut: [],
      polish: [],
      symmetry: [],
      fluorescenceIntensity: [],
      fluorescenceColor: [],
      milky: [],
      noBgm: false,
      shadeContains: [],
      locations: [],
      excludeLocations: false,
      certifiedOnly: false,
      labs: [],
      treatment: 'none',
      eyeClean: null,
    });
    showToast('Diamond filters cleared');
  };

  const resetGemCriteria = () => {
    setGemCriteria({
      query: '',
      varieties: [],
      cuts: [],
      caratFrom: '',
      caratTo: '',
      colors: [],
      origins: [],
      treatments: [],
      labs: [],
      certifiedOnly: false,
      statuses: [],
    });
    showToast('Gemstone filters cleared');
  };

  const resetJewelleryCriteria = () => {
    setJewelleryCriteria({
      query: '',
      origin: 'All',
      categories: [],
      metals: [],
      styles: [],
      caratFrom: '',
      caratTo: '',
      labs: [],
      certifiedOnly: false,
      statuses: [],
      locations: [],
      priceFrom: '',
      priceTo: '',
    });
    showToast('Jewellery filters cleared');
  };

  const mergeJewelleryFilterGroup = (
    existing: string[],
    incoming: string[]
  ): { next: string[]; addedCount: number } => {
    const next = [...existing];
    let addedCount = 0;
    incoming.forEach((raw) => {
      const clean = raw.trim();
      if (!clean) return;
      if (!next.some((v) => v.toLowerCase() === clean.toLowerCase())) {
        next.push(clean);
        addedCount += 1;
      }
    });
    return { next, addedCount };
  };

  const importJewelleryFilterOptions = (
    incoming: Partial<JewelleryCustomFilterOptions>
  ): number => {
    const syncCats = mergeJewelleryFilterGroup(
      jewelleryCustomFilters.categories,
      incoming.categories || []
    );
    const syncMetals = mergeJewelleryFilterGroup(jewelleryCustomFilters.metals, incoming.metals || []);
    const syncStyles = mergeJewelleryFilterGroup(jewelleryCustomFilters.styles, incoming.styles || []);
    const syncLabs = mergeJewelleryFilterGroup(jewelleryCustomFilters.labs, incoming.labs || []);
    const syncLocs = mergeJewelleryFilterGroup(jewelleryCustomFilters.locations, incoming.locations || []);
    const estimatedAdded =
      syncCats.addedCount +
      syncMetals.addedCount +
      syncStyles.addedCount +
      syncLabs.addedCount +
      syncLocs.addedCount;
    setJewelleryCustomFilters((prev) => {
      const catsRes = mergeJewelleryFilterGroup(prev.categories, incoming.categories || []);
      const metalsRes = mergeJewelleryFilterGroup(prev.metals, incoming.metals || []);
      const stylesRes = mergeJewelleryFilterGroup(prev.styles, incoming.styles || []);
      const labsRes = mergeJewelleryFilterGroup(prev.labs, incoming.labs || []);
      const locsRes = mergeJewelleryFilterGroup(prev.locations, incoming.locations || []);
      const actualAdded =
        catsRes.addedCount +
        metalsRes.addedCount +
        stylesRes.addedCount +
        labsRes.addedCount +
        locsRes.addedCount;
      if (actualAdded === 0) return prev;
      return {
        categories: catsRes.next,
        metals: metalsRes.next,
        styles: stylesRes.next,
        labs: labsRes.next,
        locations: locsRes.next,
      };
    });
    return estimatedAdded;
  };

  const addJewelleryFilterOption = (
    group: keyof JewelleryCustomFilterOptions,
    value: string
  ) => {
    const clean = value.trim();
    if (!clean) return;
    setJewelleryCustomFilters((prev) => {
      if (prev[group].some((v) => v.toLowerCase() === clean.toLowerCase())) {
        return prev;
      }
      return { ...prev, [group]: [...prev[group], clean] };
    });
    showToast(`Added "${clean}" to filter options`);
  };

  const removeJewelleryFilterOption = (
    group: keyof JewelleryCustomFilterOptions,
    value: string
  ) => {
    setJewelleryCustomFilters((prev) => ({
      ...prev,
      [group]: prev[group].filter((v) => v.toLowerCase() !== value.toLowerCase()),
    }));
  };

  const toggleWatchlist = (id: string) => {
    setWatchlistIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? `Removed ${id} from watchlist` : `Saved ${id} to watchlist`);
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const openHoldModal = (target: HoldTarget) => {
    const existing = activeHolds.find((h) => h.itemId === target.itemId);
    if (existing) {
      releaseHold(target.itemId);
      return;
    }
    setHoldTarget(target);
  };

  const closeHoldModal = () => setHoldTarget(null);

  const confirmHold = (duration: string) => {
    if (!holdTarget) return;
    const expiresMap: Record<string, string> = {
      '1 hr': 'Expires 59m',
      '5 hr': 'Expires 4h 55m',
      '12 hr': 'Expires 11h 50m',
      '1 day': 'Expires 23h 55m',
    };
    const nextHold: ActiveHold = {
      ...holdTarget,
      duration,
      expiresLabel: expiresMap[duration] || `Active (${duration})`,
      createdAt: Date.now(),
      status: 'Pending Review',
    };
    setActiveHolds((prev) => [nextHold, ...prev.filter((h) => h.itemId !== holdTarget.itemId)]);
    showToast(`${holdTarget.stockId} placed on ${duration} hold`);
    setHoldTarget(null);
  };

  const releaseHold = (itemId: string) => {
    setActiveHolds((prev) => prev.filter((h) => h.itemId !== itemId));
    showToast(`Hold released for ${itemId}`);
  };

  const approveHold = (itemId: string) => {
    setActiveHolds((prev) =>
      prev.map((h) =>
        h.itemId === itemId
          ? { ...h, status: 'Approved', expiresLabel: h.expiresLabel.includes('Declined') ? `Active (${h.duration})` : h.expiresLabel }
          : h
      )
    );
    showToast(`Hold approved for ${itemId}`);
  };

  const declineHold = (itemId: string) => {
    setActiveHolds((prev) =>
      prev.map((h) =>
        h.itemId === itemId
          ? { ...h, status: 'Declined', expiresLabel: 'Declined by Admin' }
          : h
      )
    );
    showToast(`Hold declined for ${itemId}`);
  };

  const toggleMemoRequest = (target: HoldTarget & { image: string }) => {
    const exists = memos.find((m) => m.itemId === target.itemId && m.status !== 'Returned');
    if (exists) {
      setMemos((prev) => prev.filter((m) => m.id !== exists.id));
      showToast(`Memo request cancelled for ${target.stockId}`);
      return;
    }
    const memoId = `MEM-${Math.floor(9055 + Math.random() * 900)}`;
    const buyerDisplayName = (profile.companyName || profile.name || '').trim();
    const newMemo: MemoRecord = {
      id: memoId,
      itemId: target.itemId,
      category: target.category,
      stockId: target.stockId,
      title: target.title,
      subtitle: target.subtitle,
      location: target.location,
      totalPrice: target.totalPrice,
      image: target.image,
      status: 'Requested',
      dueLabel: '7-Day Consignment',
      courierLabel: 'Awaiting Vault Dispatch',
      memoName: memoId,
      customerName: buyerDisplayName || undefined,
    };
    setMemos((prev) => [newMemo, ...prev]);
    showToast(`Memo ${newMemo.id} requested for ${target.stockId}`);
  };

  const updateMemoStatus = (
    memoId: string,
    status: MemoRecord['status'],
    extra?: Partial<MemoRecord>
  ) => {
    setMemos((prev) =>
      prev.map((m) => (m.id === memoId ? { ...m, status, ...(extra || {}) } : m))
    );
  };

  const convertMemoToOrder = (memoId: string) => {
    const memo = memos.find((m) => m.id === memoId);
    if (!memo) return;
    const newOrder: OrderRecord = {
      id: `ORD-${Math.floor(78420 + Math.random() * 500)}`,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      itemsSummary: `${memo.title} (${memo.stockId})`,
      totalPrice: memo.totalPrice,
      paymentTerm: 'Wire · Net 30',
      status: 'Processing',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setMemos((prev) => prev.filter((m) => m.id !== memoId));
    showToast(`Confirmed purchase ${newOrder.id}`);
  };

  const submitOffer = (offer: Omit<OfferRecord, 'id' | 'status' | 'timestampLabel'>) => {
    const newOffer: OfferRecord = {
      ...offer,
      id: `OFF-${Math.floor(315 + Math.random() * 600)}`,
      status: 'Pending Review',
      timestampLabel: 'Submitted just now',
    };
    setOffers((prev) => [newOffer, ...prev]);
    showToast(`Offer sent for ${offer.stockId}`);
  };

  const updateOfferStatus = (
    offerId: string,
    status: OfferRecord['status'],
    revisedPrice?: number
  ) => {
    setOffers((prev) =>
      prev.map((o) =>
        o.id === offerId
          ? {
              ...o,
              status,
              offerPrice: revisedPrice !== undefined ? revisedPrice : o.offerPrice,
              timestampLabel: revisedPrice ? 'Revised just now' : o.timestampLabel,
            }
          : o
      )
    );
  };

  const acceptCounterOffer = (offerId: string) => {
    const offer = offers.find((o) => o.id === offerId);
    if (!offer) return;
    const finalPrice = offer.counterPrice || offer.offerPrice;
    const newOrder: OrderRecord = {
      id: `ORD-${Math.floor(78500 + Math.random() * 400)}`,
      date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      itemsSummary: `${offer.title} (${offer.stockId})`,
      totalPrice: finalPrice,
      paymentTerm: 'Agreed Counter · Net 30',
      status: 'Processing',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setOffers((prev) => prev.filter((o) => o.id !== offerId));
    showToast(`Counter accepted! Order ${newOrder.id} created`);
  };

  const toggleBagItem = (id: string) => {
    setBagIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? `Removed ${id} from bag` : `Added ${id} to bag`);
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const checkoutBag = (mode: 'order' | 'memo') => {
    if (bagIds.length === 0) return;
    const items = bagIds.map((id) => {
      const d = diamonds.find((x) => x.id === id);
      if (d) {
        const priced = getBuyerDiamondPricing(d);
        return {
          id: d.id,
          category: 'diamond' as ItemCategory,
          stockId: d.stockId,
          title: `${d.carat.toFixed(2)} ct ${d.shape} ${d.color} ${d.clarity}`,
          subtitle: `${d.lab} #${d.certNumber}`,
          location: d.location,
          totalPrice: priced.totalPrice,
          image: d.image,
        };
      }
      const g = gemstones.find((x) => x.id === id);
      if (g) {
        return {
          id: g.id,
          category: 'gem' as ItemCategory,
          stockId: g.stockId,
          title: `${g.carat.toFixed(2)} ct ${g.variety} · ${g.colorTone}`,
          subtitle: `${g.lab} #${g.certNumber}`,
          location: g.location,
          totalPrice: applyBuyerPrice(g.totalPrice, 'gem', g),
          image: g.image,
        };
      }
      const j = jewellery.find((x) => x.id === id);
      if (j) {
        return {
          id: j.id,
          category: 'jewellery' as ItemCategory,
          stockId: j.stockId,
          title: j.title,
          subtitle: `${j.hallmarkLab} · ${j.sizing}`,
          location: j.location,
          totalPrice: applyBuyerPrice(j.totalPrice, 'jewellery', j),
          image: j.image,
        };
      }
      return null;
    }).filter(Boolean) as Array<{
      id: string;
      category: ItemCategory;
      stockId: string;
      title: string;
      subtitle: string;
      location: string;
      totalPrice: number;
      image: string;
    }>;

    if (mode === 'order') {
      const total = items.reduce((sum, i) => sum + i.totalPrice, 0);
      const summary = items.map((i) => `${i.title} (${i.stockId})`).join(' + ');
      const newOrder: OrderRecord = {
        id: `ORD-${Math.floor(78600 + Math.random() * 350)}`,
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        itemsSummary: summary,
        totalPrice: total,
        paymentTerm: 'Wire · Net 30',
        status: 'Processing',
      };
      setOrders((prev) => [newOrder, ...prev]);
      setBagIds([]);
      showToast(`Trade Order ${newOrder.id} placed`);
      navigateTo('memos');
    } else {
      const buyerDisplayName = (profile.companyName || profile.name || '').trim();
      const created: MemoRecord[] = items.map((i, idx) => {
        const memoId = `MEM-${Math.floor(9100 + Math.random() * 800) + idx}`;
        return {
          id: memoId,
          itemId: i.id,
          category: i.category,
          stockId: i.stockId,
          title: i.title,
          subtitle: i.subtitle,
          location: i.location,
          totalPrice: i.totalPrice,
          image: i.image,
          status: 'Requested',
          dueLabel: '7-Day Consignment',
          courierLabel: 'Awaiting Vault Dispatch',
          memoName: memoId,
          customerName: buyerDisplayName || undefined,
        };
      });
      setMemos((prev) => [...created, ...prev]);
      setBagIds([]);
      showToast(`${created.length} memo request(s) submitted`);
      navigateTo('memos');
    }
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    let nextComputedInitials = profile.initials;
    if (patch.name !== undefined) {
      const cleaned = patch.name.trim();
      const computed = cleaned
        .split(' ')
        .filter(Boolean)
        .map((p) => p[0])
        .join('')
        .slice(0, 2)
        .toUpperCase();
      if (computed) nextComputedInitials = computed;
    }

    const nextProfile: UserProfile = {
      ...profile,
      ...patch,
      initials: patch.initials || nextComputedInitials,
    };
    setProfile(nextProfile);

    const activeUid = (currentUserId || nextProfile.tradeId || '').trim().toLowerCase();
    if (activeUid) {
      setRegisteredUsers((prev) =>
        prev.map((u) => {
          if (u.userId.trim().toLowerCase() !== activeUid) return u;
          const isCust = u.accountType === 'Customer' || nextProfile.accountType === 'Customer';
          return {
            ...u,
            fullName: nextProfile.name || u.fullName,
            companyName: isCust ? undefined : (nextProfile.companyName ?? u.companyName),
            email: nextProfile.email || u.email,
            phone: nextProfile.phone || u.phone,
            country:
              (isCust ? nextProfile.cityCountry : nextProfile.hubs) ||
              nextProfile.cityCountry ||
              nextProfile.hubs ||
              u.country,
            tradeLicenseNo: isCust
              ? (nextProfile.idNumber ?? u.tradeLicenseNo)
              : (nextProfile.gst || u.tradeLicenseNo),
            gstNo: isCust ? undefined : (nextProfile.gst ?? u.gstNo),
            panNo: isCust ? undefined : (nextProfile.pan ?? u.panNo),
            address: nextProfile.bourseAddress ?? u.address,
          };
        })
      );

      if (userRole === 'buyer') {
        const displayName =
          nextProfile.accountType === 'Customer'
            ? nextProfile.name
            : nextProfile.companyName || nextProfile.name;
        const displayCity = nextProfile.cityCountry || nextProfile.hubs || 'Mumbai';
        setMarkupClients((prev) =>
          prev.map((c) =>
            c.userId.trim().toLowerCase() === activeUid
              ? { ...c, name: displayName || c.name, city: displayCity }
              : c
          )
        );
      }
    }
  };

  const addKycDoc = (doc: Omit<KycDocument, 'id' | 'uploadedAt' | 'status'>) => {
    const newDoc: KycDocument = {
      ...doc,
      id: `doc-${Date.now()}`,
      uploadedAt: 'Just now',
      status: 'Pending',
      expiryStatus: doc.expiryStatus || 'Valid',
      expiryDate: doc.expiryDate || '31 Dec 2027',
    };
    setKycDocs((prev) => [newDoc, ...prev]);
    showToast(`Uploaded ${doc.fileName} for verification`);
  };

  const renewKycDoc = (docId: string, fileName: string) => {
    setKycDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              fileName,
              uploadedAt: 'Just now',
              status: 'Verified',
              expiryDate: '31 Dec 2027',
              expiryStatus: 'Valid',
            }
          : d
      )
    );
    showToast(`Renewed KYC document: ${fileName}`);
  };

  const renewSupplierKycDoc = (docId: string, fileName: string) => {
    setSupplierKycDocs((prev) =>
      prev.map((d) =>
        d.id === docId
          ? {
              ...d,
              fileName,
              uploadedAt: 'Just now',
              status: 'Verified',
              expiryDate: '31 Dec 2027',
              expiryStatus: 'Valid',
            }
          : d
      )
    );
    showToast(`Renewed Supplier KYC document: ${fileName}`);
  };

  const toggleSupplierFeed = (feedId: string) => {
    let nextActive = true;
    setSupplierFeeds((prev) =>
      prev.map((f) => {
        if (f.id === feedId) {
          nextActive = !f.active;
          return { ...f, active: nextActive };
        }
        return f;
      })
    );
    setSupplierMarkups((prev) =>
      prev.map((r) => (r.feedId === feedId ? { ...r, active: nextActive } : r))
    );
  };

  const toggleSupplierStockLive = (stockItemId: string) => {
    setSupplierStock((prev) =>
      prev.map((s) => (s.id === stockItemId ? { ...s, live: !s.live } : s))
    );
  };

  const diamondToSupplierStockItem = (d: DiamondItem): SupplierStockItem => {
    const isFancy = extractFancyParts(d).isFancy;
    const fancyExtra = d.fancyColor
      ? [
          d.fancyIntensity ? `Intensity: ${d.fancyIntensity}` : '',
          d.fancyOvertone && d.fancyOvertone !== 'None' ? `Overtone: ${d.fancyOvertone}` : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : '';
    return {
      id: `sup-st-${d.stockId}`,
      stockId: d.stockId,
      category: 'diamonds',
      lab: d.lab,
      status: d.status === 'Memo' ? 'On Memo' : 'Available',
      live: true,
      title: `${d.carat.toFixed(2)} ct ${d.shape} · ${d.color} · ${d.clarity}`,
      specs: `${d.cut}/${d.polish}/${d.symmetry} · ${d.fluorescence} Fluor · ${d.measurements}${fancyExtra ? ` · ${fancyExtra}` : ''}`,
      totalPrice: d.totalPrice,
      perCaratLabel: `$${d.pricePerCarat.toLocaleString('en-US')}/ct`,
      carat: d.carat,
      pricePerCarat: d.pricePerCarat,
      rapListPrice: isFancy ? undefined : d.rapListPrice,
      rapPct: isFancy ? undefined : d.rapPct,
      cashPct: d.cashPct,
      certNumber: d.certNumber,
      location: d.location,
      origin: d.origin,
      shape: d.shape,
      color: d.color,
      fancyColor: d.fancyColor,
      fancyIntensity: d.fancyIntensity,
      fancyOvertone: d.fancyOvertone,
      clarity: d.clarity,
      cut: d.cut,
      polish: d.polish,
      symmetry: d.symmetry,
      fluorescence: d.fluorescence,
      shade: d.shade,
      milky: d.milky || 'None',
      bgm: d.bgm,
      measurements: d.measurements,
      depthPct: d.depthPct,
      tablePct: d.tablePct,
      crownAngle: d.crownAngle,
      crownHeight: d.crownHeight,
      pavilionAngle: d.pavilionAngle,
      pavilionDepth: d.pavilionDepth,
      girdle: d.girdle,
      culet: d.culet,
      blackInclusion: d.blackInclusion,
      whiteInclusion: d.whiteInclusion,
      openInclusion: d.openInclusion,
      eyeClean: d.eyeClean,
      image: d.image,
      videoUrl: d.videoUrl,
      certUrl: d.certUrl,
      badgeTag: d.badgeTag,
    };
  };

  const gemToSupplierStockItem = (g: GemstoneItem): SupplierStockItem => ({
    id: `sup-st-${g.stockId}`,
    stockId: g.stockId,
    category: 'gems',
    lab: g.lab,
    status: g.status === 'Memo' ? 'On Memo' : 'Available',
    live: true,
    title: `${g.carat.toFixed(2)} ct ${g.variety} · ${g.colorTone}`,
    specs: `${g.origin} · ${g.treatment} · ${g.cutShape}`,
    totalPrice: g.totalPrice,
    perCaratLabel: `$${g.pricePerCarat.toLocaleString('en-US')}/ct`,
    carat: g.carat,
    pricePerCarat: g.pricePerCarat,
    certNumber: g.certNumber,
    location: g.location,
    origin: g.origin,
    shape: g.cutShape,
    color: g.colorTone,
    measurements: g.measurements,
    image: g.image,
    videoUrl: g.videoUrl,
    certUrl: g.certUrl,
    badgeTag: g.badgeTag,
    extraDetails: [
      { label: 'Variety', value: g.variety },
      { label: 'Color Tone', value: g.colorTone },
      { label: 'Origin', value: g.origin },
      { label: 'Treatment', value: g.treatment },
      { label: 'Cut / Shape', value: g.cutShape },
      { label: 'Transparency', value: g.transparency },
    ],
  });

  const jewelleryToSupplierStockItem = (j: JewelleryItem): SupplierStockItem => ({
    id: `sup-st-${j.stockId}`,
    stockId: j.stockId,
    category: 'jewellery',
    lab: j.hallmarkLab,
    status: j.status === 'Memo' ? 'On Memo' : 'Available',
    live: true,
    title: j.title,
    specs: `${j.metal} · ${j.totalCarat.toFixed(2)} ctw · ${j.sizing}`,
    totalPrice: j.totalPrice,
    perCaratLabel: 'Net Wholesale',
    carat: j.totalCarat,
    certNumber: j.certNumber,
    location: j.location,
    image: j.image,
    image2: j.image2,
    image3: j.image3,
    videoUrl: j.videoUrl,
    certUrl: j.certUrl,
    badgeTag: j.badgeTag,
    extraDetails: [
      { label: 'Category', value: j.category },
      { label: 'Metal / Purity', value: j.metal },
      { label: 'Setting Style', value: j.settingStyle },
      { label: 'Center Stone', value: j.centerStone },
      { label: 'Side Stones', value: j.sideStones },
      { label: 'Gross Weight', value: j.grossWeight },
      { label: 'Sizing', value: j.sizing },
      { label: 'Availability', value: j.availabilityLabel },
    ],
  });

  const updateSupplierStockPrice = (
    stockItemId: string,
    update:
      | number
      | {
          totalPrice: number;
          pricePerCarat?: number;
          rapPct?: number;
          cashPct?: number;
        }
  ) => {
    const rawObj =
      typeof update === 'number' ? { totalPrice: update } : update;
    if (!Number.isFinite(rawObj.totalPrice) || rawObj.totalPrice <= 0) return;

    const targetItem = supplierStock.find((s) => s.id === stockItemId);
    const isFancyDiamond =
      targetItem?.category === 'diamonds' &&
      extractFancyParts({
        color: targetItem.color || '',
        fancyColor: targetItem.fancyColor,
        fancyIntensity: targetItem.fancyIntensity,
        fancyOvertone: targetItem.fancyOvertone,
      }).isFancy;
    const nextTotal = Math.round(rawObj.totalPrice);
    const carat = targetItem?.carat && targetItem.carat > 0 ? targetItem.carat : undefined;
    const nextPerCarat =
      rawObj.pricePerCarat && Number.isFinite(rawObj.pricePerCarat) && rawObj.pricePerCarat > 0
        ? Math.round(rawObj.pricePerCarat)
        : carat
          ? Math.max(1, Math.round(nextTotal / carat))
          : targetItem?.pricePerCarat;
    const nextRapPct = isFancyDiamond
      ? undefined
      : rawObj.rapPct !== undefined && Number.isFinite(rawObj.rapPct)
        ? Number(rawObj.rapPct.toFixed(2))
        : targetItem?.rapListPrice && nextPerCarat
          ? Number((((nextPerCarat / Math.max(1, targetItem.rapListPrice)) - 1) * 100).toFixed(2))
          : targetItem?.rapPct;
    const nextCashPct =
      rawObj.cashPct !== undefined && Number.isFinite(rawObj.cashPct)
        ? rawObj.cashPct
        : targetItem?.cashPct;
    const nextPerCaratLabel =
      targetItem?.category === 'jewellery'
        ? 'Net Wholesale'
        : nextPerCarat
          ? `$${nextPerCarat.toLocaleString('en-US')}/ct`
          : targetItem?.perCaratLabel || 'Net Wholesale';

    setSupplierStock((prev) =>
      prev.map((s) =>
        s.id === stockItemId
          ? {
              ...s,
              totalPrice: nextTotal,
              pricePerCarat: nextPerCarat,
              rapListPrice: isFancyDiamond ? undefined : s.rapListPrice,
              rapPct: nextRapPct,
              cashPct: nextCashPct,
              perCaratLabel: nextPerCaratLabel,
            }
          : s
      )
    );

    if (targetItem) {
      if (targetItem.category === 'diamonds') {
        setDiamonds((prev) =>
          prev.map((d) =>
            d.stockId === targetItem.stockId || d.id === targetItem.stockId
              ? {
                  ...d,
                  totalPrice: nextTotal,
                  pricePerCarat: nextPerCarat ?? d.pricePerCarat,
                  rapListPrice: isFancyDiamond ? undefined : d.rapListPrice,
                  rapPct: isFancyDiamond ? undefined : (nextRapPct ?? d.rapPct),
                  cashPct: nextCashPct ?? d.cashPct,
                }
              : d
          )
        );
      } else if (targetItem.category === 'gems') {
        setGemstones((prev) =>
          prev.map((g) =>
            g.stockId === targetItem.stockId || g.id === targetItem.stockId
              ? {
                  ...g,
                  totalPrice: nextTotal,
                  pricePerCarat: nextPerCarat ?? g.pricePerCarat,
                }
              : g
          )
        );
      } else {
        setJewellery((prev) =>
          prev.map((j) =>
            j.stockId === targetItem.stockId || j.id === targetItem.stockId
              ? { ...j, totalPrice: nextTotal }
              : j
          )
        );
      }
      setAdminMasterStock((prev) =>
        prev.map((r) =>
          r.stockId === targetItem.stockId
            ? {
                ...r,
                title: r.title.replace(/\$[0-9,]+$/, `$${nextTotal.toLocaleString('en-US')}`),
              }
            : r
        )
      );
    }
    showToast('Supplier stone price updated');
  };

  const uploadSupplierCsv = (
    fileName: string,
    csvText?: string,
    category?: AdminStockCategory,
    options?: {
      diamondPriceMode?: 'auto' | 'rap' | 'perct';
      defaultDiamondOrigin?: 'Natural' | 'Lab-Grown';
    }
  ) => {
    if (!activeSupplierUploadPermission.allowCsvUpload) {
      const msg = 'CSV bulk upload is disabled by Admin. Ask Admin for CSV upload permission.';
      showToast(msg);
      return { addedCount: 0, error: msg };
    }

    const canAnyDiamonds =
      activeSupplierUploadPermission.allowNaturalDiamonds ||
      activeSupplierUploadPermission.allowLabGrownDiamonds;

    let targetCategory: AdminStockCategory = category || (canAnyDiamonds ? 'Diamonds' : activeSupplierUploadPermission.allowGems ? 'Gems' : 'Jewellery');
    if (!category && csvText) {
      const firstLine = (csvText.split(/\r?\n/)[0] || '').toLowerCase();
      const fileLower = fileName.toLowerCase();
      if (
        activeSupplierUploadPermission.allowGems &&
        (/variety|colortone|cutshape/.test(firstLine) || fileLower.includes('gem'))
      ) {
        targetCategory = 'Gems';
      } else if (
        activeSupplierUploadPermission.allowJewellery &&
        (/hallmark|settingstyle|metal/.test(firstLine) || fileLower.includes('jewel'))
      ) {
        targetCategory = 'Jewellery';
      }
    }

    if (targetCategory === 'Diamonds' && !canAnyDiamonds) {
      const msg = 'Diamond upload requires Admin approval. Ask Admin below.';
      showToast(msg);
      return { addedCount: 0, category: targetCategory, error: msg };
    }
    if (targetCategory === 'Gems' && !activeSupplierUploadPermission.allowGems) {
      const msg = 'Gemstone upload requires Admin approval. Ask Admin below.';
      showToast(msg);
      return { addedCount: 0, category: targetCategory, error: msg };
    }
    if (targetCategory === 'Jewellery' && !activeSupplierUploadPermission.allowJewellery) {
      const msg = 'Jewellery upload requires Admin approval. Ask Admin below.';
      showToast(msg);
      return { addedCount: 0, category: targetCategory, error: msg };
    }

    let effectiveDefaultOrigin = options?.defaultDiamondOrigin;
    if (targetCategory === 'Diamonds') {
      if (
        effectiveDefaultOrigin === 'Natural' &&
        !activeSupplierUploadPermission.allowNaturalDiamonds
      ) {
        const msg = 'Natural diamond upload requires Admin approval.';
        showToast(msg);
        return { addedCount: 0, category: targetCategory, error: msg };
      }
      if (
        effectiveDefaultOrigin === 'Lab-Grown' &&
        !activeSupplierUploadPermission.allowLabGrownDiamonds
      ) {
        const msg = 'Lab-Grown diamond upload requires Admin approval.';
        showToast(msg);
        return { addedCount: 0, category: targetCategory, error: msg };
      }
      if (!effectiveDefaultOrigin) {
        if (
          activeSupplierUploadPermission.allowNaturalDiamonds &&
          !activeSupplierUploadPermission.allowLabGrownDiamonds
        ) {
          effectiveDefaultOrigin = 'Natural';
        } else if (
          !activeSupplierUploadPermission.allowNaturalDiamonds &&
          activeSupplierUploadPermission.allowLabGrownDiamonds
        ) {
          effectiveDefaultOrigin = 'Lab-Grown';
        }
      }
    }

    const res = publishCsvBatch(targetCategory, fileName, csvText, {
      ...options,
      defaultDiamondOrigin: effectiveDefaultOrigin,
      source: 'supplier',
    });

    const newRows: SupplierStockItem[] = [
      ...(res.addedDiamonds || []).map(diamondToSupplierStockItem),
      ...(res.addedGems || []).map(gemToSupplierStockItem),
      ...(res.addedJewellery || []).map(jewelleryToSupplierStockItem),
    ];

    if (newRows.length > 0) {
      const uploadedStockIds = new Set(newRows.map((r) => r.stockId));
      setSupplierStock((prev) => [
        ...newRows,
        ...prev.filter((s) => !uploadedStockIds.has(s.stockId)),
      ]);
    }
    return {
      addedCount: res.addedCount,
      batchId: res.batchId,
      category: targetCategory,
    };
  };

  const submitSupplierInvoice = (
    invoiceId: string,
    fileName: string,
    currencyCode: PayoutCurrencyCode
  ) => {
    setSupplierInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              fileName: fileName || inv.fileName,
              currency: currencyCode,
              status: inv.status === 'Approved & Paid' ? 'Approved & Paid' : 'Submitted to Admin',
            }
          : inv
      )
    );
    showToast(`Invoice ${invoiceId} sent direct to DDEAL Admin`);
  };

  const approveSupplierPayout = (invoiceId: string) => {
    const utr = `UTR-${Math.floor(90500000 + Math.random() * 400000)}`;
    setSupplierInvoices((prev) =>
      prev.map((inv) =>
        inv.id === invoiceId
          ? { ...inv, status: 'Approved & Paid', utrRef: inv.utrRef || utr }
          : inv
      )
    );
    const inv = supplierInvoices.find((i) => i.id === invoiceId);
    if (inv) {
      setSupplierTransactions((prev) => [
        {
          id: `stxn-${Date.now()}`,
          refCode: `PAY-${Math.floor(8820 + Math.random() * 100)}`,
          type: 'payment',
          typeLabel: 'Payment',
          title: `SWIFT Settlement · ${inv.id}`,
          subtitle: `Ref: ${utr} · Approved by Admin`,
          amountLabel: `+$${inv.amountUsd.toLocaleString()}`,
          statusLabel: 'Settled',
        },
        ...prev,
      ]);
    }
    showToast(`Approved & released payout for ${invoiceId}`);
  };

  const syncCatalogMemoStatusByStockId = (stockId: string, nextMemo: boolean) => {
    const clean = stockId.trim().toLowerCase();
    const nextItemStatus: 'Available' | 'Memo' = nextMemo ? 'Memo' : 'Available';
    setDiamonds((prev) =>
      prev.map((d) =>
        d.stockId.trim().toLowerCase() === clean ? { ...d, status: nextItemStatus } : d
      )
    );
    setGemstones((prev) =>
      prev.map((g) =>
        g.stockId.trim().toLowerCase() === clean ? { ...g, status: nextItemStatus } : g
      )
    );
    setJewellery((prev) =>
      prev.map((j) =>
        j.stockId.trim().toLowerCase() === clean ? { ...j, status: nextItemStatus } : j
      )
    );
    setSupplierStock((prev) =>
      prev.map((s) =>
        s.stockId.trim().toLowerCase() === clean
          ? { ...s, status: nextMemo ? 'On Memo' : 'Available' }
          : s
      )
    );
  };

  const updateAdminMasterMemo = (
    rowId: string,
    update: { onMemo: boolean; memoName?: string; customerName?: string }
  ) => {
    const row = adminMasterStock.find((r) => r.id === rowId);
    const cleanMemoName = (update.memoName ?? row?.memoName ?? '').trim();
    const cleanCustomerName = (update.customerName ?? row?.customerName ?? '').trim();
    const nextMemo = update.onMemo;
    const resolvedMemoLabel = nextMemo
      ? cleanMemoName
        ? cleanCustomerName
          ? `${cleanMemoName} · ${cleanCustomerName}`
          : cleanMemoName
        : `MEM-${Math.floor(9050 + Math.random() * 40)}${cleanCustomerName ? ` · ${cleanCustomerName}` : ' · Admin'}`
      : cleanCustomerName
        ? `Customer: ${cleanCustomerName}`
        : 'None (In Stock)';

    setAdminMasterStock((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r;
        return {
          ...r,
          onMemo: nextMemo,
          memoName: nextMemo ? cleanMemoName || resolvedMemoLabel.split(' · ')[0] : cleanMemoName || undefined,
          customerName: cleanCustomerName || undefined,
          memoLabel: resolvedMemoLabel,
          statusBadge: nextMemo ? 'On Memo' : r.source === 'own' ? 'Own Stock' : 'Approved',
        };
      })
    );
    if (row) {
      syncCatalogMemoStatusByStockId(row.stockId, nextMemo);
    }
  };

  const toggleAdminMasterMemo = (
    rowId: string,
    opts?: { memoName?: string; customerName?: string }
  ) => {
    const row = adminMasterStock.find((r) => r.id === rowId);
    if (!row) return;
    const nextMemo = !row.onMemo;
    updateAdminMasterMemo(rowId, {
      onMemo: nextMemo,
      memoName: opts?.memoName !== undefined ? opts.memoName : row.memoName,
      customerName: opts?.customerName !== undefined ? opts.customerName : row.customerName,
    });
  };

  const addAllAdminMasterMemo = (opts?: { memoName?: string; customerName?: string }) => {
    const baseMemo = (opts?.memoName || '').trim();
    const baseCustomer = (opts?.customerName || '').trim();
    setAdminMasterStock((prev) =>
      prev.map((r, idx) => {
        const memoName =
          baseMemo ||
          r.memoName ||
          (r.onMemo && !r.memoLabel.startsWith('None') ? r.memoLabel.split(' · ')[0] : '') ||
          `MEM-${Math.floor(9060 + idx)}`;
        const customerName = baseCustomer || r.customerName || '';
        const memoLabel = customerName ? `${memoName} · ${customerName}` : `${memoName} · Admin`;
        return {
          ...r,
          onMemo: true,
          memoName,
          customerName: customerName || undefined,
          memoLabel,
          statusBadge: 'On Memo',
        };
      })
    );
    adminMasterStock.forEach((r) => syncCatalogMemoStatusByStockId(r.stockId, true));
    showToast(
      baseCustomer
        ? `All listed stock added to Memo (${baseMemo || 'Admin'} · ${baseCustomer})`
        : 'All listed stones added to Admin Memo'
    );
  };

  const updateJewelleryItemMedia = (
    jewelleryId: string,
    patch: {
      image?: string;
      image2?: string;
      image3?: string;
      videoUrl?: string;
      certUrl?: string;
      certNumber?: string;
      hallmarkLab?: string;
    }
  ): boolean => {
    const existing = jewellery.find((j) => j.id === jewelleryId);
    if (!existing) return false;
    const clean = (v?: string) => {
      if (v === undefined) return undefined;
      const t = v.trim();
      return t || undefined;
    };
    const nextItem: JewelleryItem = {
      ...existing,
      image: clean(patch.image) ?? existing.image,
      image2: patch.image2 !== undefined ? clean(patch.image2) : existing.image2,
      image3: patch.image3 !== undefined ? clean(patch.image3) : existing.image3,
      videoUrl: patch.videoUrl !== undefined ? clean(patch.videoUrl) : existing.videoUrl,
      certUrl: patch.certUrl !== undefined ? clean(patch.certUrl) : existing.certUrl,
      certNumber: patch.certNumber !== undefined ? patch.certNumber.trim() || existing.certNumber : existing.certNumber,
      hallmarkLab: patch.hallmarkLab !== undefined ? patch.hallmarkLab.trim() || existing.hallmarkLab : existing.hallmarkLab,
    };
    setJewellery((prev) => prev.map((j) => (j.id === jewelleryId ? nextItem : j)));
    setSupplierStock((prev) =>
      prev.map((s) =>
        s.stockId.trim().toLowerCase() === existing.stockId.trim().toLowerCase()
          ? {
              ...s,
              image: nextItem.image,
              image2: nextItem.image2,
              image3: nextItem.image3,
              videoUrl: nextItem.videoUrl,
              certUrl: nextItem.certUrl,
              certNumber: nextItem.certNumber,
              lab: nextItem.hallmarkLab,
            }
          : s
      )
    );
    setAdminMasterStock((prev) =>
      prev.map((r) =>
        r.stockId.trim().toLowerCase() === existing.stockId.trim().toLowerCase()
          ? { ...r, lab: nextItem.hallmarkLab }
          : r
      )
    );
    showToast(`Saved 3 images, video & certificate for ${existing.stockId}`);
    return true;
  };

  const escapeCsvCell = (val: unknown): string => {
    const str = String(val ?? '');
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const exportAdminStockCsv = (
    filter: 'all' | 'diamonds' | 'gems' | 'jewellery' | 'own' | 'supplier' | 'memo' = 'all'
  ) => {
    const masterByStockId = new Map(
      adminMasterStock.map((r) => [r.stockId.trim().toLowerCase(), r])
    );

    if (filter === 'jewellery') {
      const headers = [
        'StockID',
        'Category',
        'Origin',
        'Title',
        'Metal',
        'SettingStyle',
        'TotalCarat',
        'CenterStone',
        'SideStones',
        'GrossWeight',
        'Sizing',
        'HallmarkLab',
        'CertNumber',
        'Status',
        'Location',
        'AvailabilityLabel',
        'TotalPrice',
        'ImageLink',
        'ImageLink2',
        'ImageLink3',
        'VideoLink',
        'CertLink',
        'MemoName',
        'CustomerName',
        'BadgeTag',
      ];
      const rows = jewellery.map((j) => {
        const master = masterByStockId.get(j.stockId.trim().toLowerCase());
        const memoName = master?.memoName || (master?.onMemo ? master.memoLabel : '');
        const customerName = master?.customerName || '';
        return [
          j.stockId,
          j.category,
          j.origin || 'Natural',
          j.title,
          j.metal,
          j.settingStyle,
          j.totalCarat,
          j.centerStone,
          j.sideStones,
          j.grossWeight,
          j.sizing,
          j.hallmarkLab,
          j.certNumber,
          master?.onMemo ? 'Memo' : j.status,
          j.location,
          j.availabilityLabel,
          j.totalPrice,
          j.image || '',
          j.image2 || '',
          j.image3 || '',
          j.videoUrl || '',
          j.certUrl || '',
          memoName,
          customerName,
          j.badgeTag || '',
        ]
          .map(escapeCsvCell)
          .join(',');
      });
      const csv = `${headers.join(',')}\n${rows.join('\n')}\n`;
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ddeal_jewellery_stock_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Exported ${jewellery.length} Jewellery lots CSV`);
      return;
    }

    if (filter === 'diamonds') {
      const headers = [
        'StockID',
        'Origin',
        'Shape',
        'Carat',
        'Color',
        'FancyColor',
        'FancyIntensity',
        'FancyOvertone',
        'Clarity',
        'Cut',
        'Polish',
        'Symmetry',
        'Fluorescence',
        'Shade',
        'Milky',
        'BGM',
        'Lab',
        'CertNumber',
        'Status',
        'Location',
        'Measurements',
        'DepthPct',
        'TablePct',
        'CrownAngle',
        'CrownHeight',
        'PavilionAngle',
        'PavilionDepth',
        'Girdle',
        'Culet',
        'BlackInclusion',
        'WhiteInclusion',
        'OpenInclusion',
        'EyeClean',
        'RapPct',
        'CashPct',
        'PricePerCarat',
        'TotalPrice',
        'ImageLink',
        'VideoLink',
        'CertLink',
        'MemoName',
        'CustomerName',
        'BadgeTag',
      ];
      const rows = diamonds.map((d) => {
        const master = masterByStockId.get(d.stockId.trim().toLowerCase());
        const memoName = master?.memoName || (master?.onMemo ? master.memoLabel : '');
        const customerName = master?.customerName || '';
        const resolved = resolveDiamondShadeMilkyBgm({ shade: d.shade, milky: d.milky });
        return [
          d.stockId,
          d.origin || 'Natural',
          d.shape,
          d.carat,
          d.color,
          d.fancyColor || '',
          d.fancyIntensity || '',
          d.fancyOvertone || '',
          d.clarity,
          d.cut,
          d.polish,
          d.symmetry,
          d.fluorescence,
          resolved.shade,
          resolved.milky,
          resolved.bgm ? 'Yes' : 'No',
          d.lab,
          d.certNumber,
          master?.onMemo ? 'Memo' : d.status,
          d.location,
          d.measurements,
          d.depthPct,
          d.tablePct,
          d.crownAngle,
          d.crownHeight,
          d.pavilionAngle,
          d.pavilionDepth,
          d.girdle,
          d.culet,
          d.blackInclusion,
          d.whiteInclusion,
          d.openInclusion,
          d.eyeClean ? 'Yes' : 'No',
          d.rapPct ?? '',
          d.cashPct ?? '',
          d.pricePerCarat,
          d.totalPrice,
          d.image || '',
          d.videoUrl || '',
          d.certUrl || '',
          memoName,
          customerName,
          d.badgeTag || '',
        ]
          .map(escapeCsvCell)
          .join(',');
      });
      const csv = `${headers.join(',')}\n${rows.join('\n')}\n`;
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ddeal_diamonds_stock_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`Exported ${diamonds.length} Diamond lots CSV`);
      return;
    }

    const diamondMap = new Map(diamonds.map((d) => [d.stockId.trim().toLowerCase(), d]));
    const gemMap = new Map(gemstones.map((g) => [g.stockId.trim().toLowerCase(), g]));
    const jewelMap = new Map(jewellery.map((j) => [j.stockId.trim().toLowerCase(), j]));

    const combinedRows: Array<{
      stockId: string;
      category: string;
      title: string;
      lab: string;
      certNumber: string;
      shade: string;
      milky: string;
      bgm: string;
      source: string;
      supplierName: string;
      status: string;
      memoName: string;
      customerName: string;
      location: string;
      totalPrice: number;
      image1: string;
      image2: string;
      image3: string;
      videoUrl: string;
      certUrl: string;
    }> = [];

    const seenStock = new Set<string>();
    const addMasterOrCatalog = (stockKey: string, master?: AdminMasterStockRow) => {
      if (seenStock.has(stockKey)) return;
      seenStock.add(stockKey);
      const d = diamondMap.get(stockKey);
      const g = gemMap.get(stockKey);
      const j = jewelMap.get(stockKey);
      const category = d ? 'Diamonds' : g ? 'Gems' : j ? 'Jewellery' : 'Stock';
      if (filter === 'gems' && category !== 'Gems') return;
      if (filter === 'own' && master?.source !== 'own') return;
      if (filter === 'supplier' && master?.source !== 'supplier') return;
      if (filter === 'memo' && !master?.onMemo && d?.status !== 'Memo' && g?.status !== 'Memo' && j?.status !== 'Memo') {
        return;
      }

      const onMemo = Boolean(master?.onMemo || d?.status === 'Memo' || g?.status === 'Memo' || j?.status === 'Memo');
      const memoName =
        master?.memoName ||
        (master?.onMemo && !master.memoLabel.startsWith('None') ? master.memoLabel : onMemo ? 'On Memo' : '');
      const customerName = master?.customerName || '';
      const dBgm = d ? resolveDiamondShadeMilkyBgm({ shade: d.shade, milky: d.milky }) : null;

      combinedRows.push({
        stockId: master?.stockId || d?.stockId || g?.stockId || j?.stockId || '',
        category,
        title:
          master?.title ||
          (d
            ? `${d.carat.toFixed(2)} ct ${d.shape} ${d.color} ${d.clarity}`
            : g
              ? `${g.carat.toFixed(2)} ct ${g.variety} ${g.colorTone}`
              : j?.title || ''),
        lab: master?.lab || d?.lab || g?.lab || j?.hallmarkLab || '',
        certNumber: d?.certNumber || g?.certNumber || j?.certNumber || '',
        shade: dBgm ? dBgm.shade : '',
        milky: dBgm ? dBgm.milky : '',
        bgm: dBgm ? (dBgm.bgm ? 'Yes' : 'No') : '',
        source: master?.source || 'own',
        supplierName: master?.supplierName || 'DDEAL Own Stock',
        status: onMemo ? 'On Memo' : d?.status || g?.status || j?.status || 'Available',
        memoName,
        customerName,
        location: d?.location || g?.location || j?.location || 'Mumbai',
        totalPrice: d?.totalPrice || g?.totalPrice || j?.totalPrice || 0,
        image1: d?.image || g?.image || j?.image || '',
        image2: j?.image2 || '',
        image3: j?.image3 || '',
        videoUrl: d?.videoUrl || g?.videoUrl || j?.videoUrl || '',
        certUrl: d?.certUrl || g?.certUrl || j?.certUrl || '',
      });
    };

    adminMasterStock.forEach((m) => addMasterOrCatalog(m.stockId.trim().toLowerCase(), m));
    diamonds.forEach((d) => addMasterOrCatalog(d.stockId.trim().toLowerCase()));
    gemstones.forEach((g) => addMasterOrCatalog(g.stockId.trim().toLowerCase()));
    jewellery.forEach((j) => addMasterOrCatalog(j.stockId.trim().toLowerCase()));

    const headers = [
      'StockID',
      'Category',
      'Title',
      'Lab',
      'CertNumber',
      'Shade',
      'Milky',
      'BGM',
      'Source',
      'SupplierName',
      'Status',
      'MemoName',
      'CustomerName',
      'Location',
      'TotalPrice',
      'ImageLink',
      'ImageLink2',
      'ImageLink3',
      'VideoLink',
      'CertLink',
    ];
    const csvLines = combinedRows.map((r) =>
      [
        r.stockId,
        r.category,
        r.title,
        r.lab,
        r.certNumber,
        r.shade,
        r.milky,
        r.bgm,
        r.source,
        r.supplierName,
        r.status,
        r.memoName,
        r.customerName,
        r.location,
        r.totalPrice,
        r.image1,
        r.image2,
        r.image3,
        r.videoUrl,
        r.certUrl,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
    const csv = `${headers.join(',')}\n${csvLines.join('\n')}\n`;
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ddeal_admin_stock_${filter}_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported ${combinedRows.length} Admin Stock row(s) to CSV`);
  };

  const removeStockItems = (
    targets: Array<{
      category?: 'diamonds' | 'gems' | 'jewellery';
      id?: string;
      stockId?: string;
    }>,
    options?: { silent?: boolean }
  ): number => {
    if (!targets.length) return 0;
    const norm = (v?: string) => (v || '').trim().toLowerCase();
    const targetIds = new Set<string>();
    const targetStockIds = new Set<string>();
    const diamondIds = new Set<string>();
    const gemIds = new Set<string>();
    const jewelIds = new Set<string>();

    targets.forEach((t) => {
      const tid = norm(t.id);
      const tsid = norm(t.stockId);
      if (tid) targetIds.add(tid);
      if (tsid) targetStockIds.add(tsid);
      if (!t.category || t.category === 'diamonds') {
        if (tid) diamondIds.add(tid);
        if (tsid) diamondIds.add(tsid);
      }
      if (!t.category || t.category === 'gems') {
        if (tid) gemIds.add(tid);
        if (tsid) gemIds.add(tsid);
      }
      if (!t.category || t.category === 'jewellery') {
        if (tid) jewelIds.add(tid);
        if (tsid) jewelIds.add(tsid);
      }
    });

    const removedItemIds = new Set<string>();
    let removedCount = 0;

    const remainingDiamonds = diamonds.filter((d) => {
      const match =
        diamondIds.has(norm(d.id)) || diamondIds.has(norm(d.stockId));
      if (match) {
        removedItemIds.add(d.id);
        targetStockIds.add(norm(d.stockId));
        removedCount += 1;
        return false;
      }
      return true;
    });

    const remainingGems = gemstones.filter((g) => {
      const match =
        gemIds.has(norm(g.id)) || gemIds.has(norm(g.stockId));
      if (match) {
        removedItemIds.add(g.id);
        targetStockIds.add(norm(g.stockId));
        removedCount += 1;
        return false;
      }
      return true;
    });

    const remainingJewels = jewellery.filter((j) => {
      const match =
        jewelIds.has(norm(j.id)) || jewelIds.has(norm(j.stockId));
      if (match) {
        removedItemIds.add(j.id);
        targetStockIds.add(norm(j.stockId));
        removedCount += 1;
        return false;
      }
      return true;
    });

    const remainingSupplier = supplierStock.filter((s) => {
      const match =
        targetIds.has(norm(s.id)) || targetStockIds.has(norm(s.stockId));
      if (match) {
        targetStockIds.add(norm(s.stockId));
        return false;
      }
      return true;
    });

    const remainingMaster = adminMasterStock.filter((r) => {
      const match =
        targetIds.has(norm(r.id)) || targetStockIds.has(norm(r.stockId));
      return !match;
    });

    const supplierRemoved = supplierStock.length - remainingSupplier.length;
    const masterRemoved = adminMasterStock.length - remainingMaster.length;
    const totalAffected = removedCount || supplierRemoved || masterRemoved;
    if (totalAffected === 0) return 0;

    if (remainingDiamonds.length !== diamonds.length) {
      setDiamonds(remainingDiamonds);
      if (removedItemIds.has(selectedDiamondId)) {
        setSelectedDiamondId(remainingDiamonds[0]?.id || '');
      }
    }
    if (remainingGems.length !== gemstones.length) {
      setGemstones(remainingGems);
      if (removedItemIds.has(selectedGemId)) {
        setSelectedGemId(remainingGems[0]?.id || '');
      }
    }
    if (remainingJewels.length !== jewellery.length) {
      setJewellery(remainingJewels);
      if (removedItemIds.has(selectedJewelleryId)) {
        setSelectedJewelleryId(remainingJewels[0]?.id || '');
      }
    }
    if (supplierRemoved > 0) setSupplierStock(remainingSupplier);
    if (masterRemoved > 0) setAdminMasterStock(remainingMaster);

    if (removedItemIds.size > 0) {
      setWatchlistIds((prev) => prev.filter((id) => !removedItemIds.has(id)));
      setBagIds((prev) => prev.filter((id) => !removedItemIds.has(id)));
      setActiveHolds((prev) => prev.filter((h) => !removedItemIds.has(h.itemId)));
    }

    if (!options?.silent) {
      showToast(
        totalAffected === 1
          ? `Removed stock lot${targets[0]?.stockId ? ` (${targets[0].stockId})` : ''}`
          : `Removed ${totalAffected} stock lots`
      );
    }
    return totalAffected;
  };

  const removeStockItem = (params: {
    category?: 'diamonds' | 'gems' | 'jewellery';
    id?: string;
    stockId?: string;
    silent?: boolean;
  }): boolean => {
    const count = removeStockItems([params], { silent: params.silent });
    return count > 0;
  };

  const removeSupplierStockItem = (stockItemId: string): boolean => {
    const target = supplierStock.find((s) => s.id === stockItemId);
    if (!target) return false;
    return removeStockItem({
      category: target.category,
      id: target.id,
      stockId: target.stockId,
    });
  };

  const removeAdminMasterStockRow = (rowId: string): boolean => {
    const row = adminMasterStock.find((r) => r.id === rowId);
    if (!row) return false;
    return removeStockItem({
      id: row.id,
      stockId: row.stockId,
    });
  };

  const removeStockBatch = (batchId: string): boolean => {
    const exists = stockBatches.some((b) => b.id === batchId);
    if (!exists) return false;
    setStockBatches((prev) => prev.filter((b) => b.id !== batchId));
    showToast(`Removed batch ${batchId}`);
    return true;
  };

  const sendChatMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    if (userRole === 'admin') {
      const adminMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        sender: 'admin',
        senderLabel: 'Rohan Shah · Admin Desk',
        text: trimmed,
        timestamp: 'Just now',
      };
      setChatMessages((prev) => [...prev, adminMsg]);
      return;
    }
    const userMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'user',
      senderLabel: profile.name,
      text: trimmed,
      timestamp: 'Just now',
    };
    setChatMessages((prev) => [...prev, userMsg]);
    setTimeout(() => {
      const reply: ChatMessage = {
        id: `m-${Date.now() + 1}`,
        sender: 'admin',
        senderLabel: 'Rohan Shah · DDEAL Desk',
        text: 'Received by DDEAL Trade Desk. Our specialist is reviewing stock status & BGM report now and will confirm shortly.',
        timestamp: 'Just now',
      };
      setChatMessages((prev) => [...prev, reply]);
    }, 650);
  };

  const promoteKycApplicantToMarkup = (applicantId: string) => {
    const applicant = kycApplicants.find((k) => k.id === applicantId);
    if (!applicant) return;

    setKycApplicants((prev) =>
      prev.map((k) =>
        k.id === applicantId
          ? { ...k, status: 'Approved', submittedLabel: 'Verified · Approved' }
          : k
      )
    );

    if (applicant.userId) {
      setRegisteredUsers((prev) =>
        prev.map((u) =>
          u.userId.toLowerCase() === applicant.userId!.toLowerCase()
            ? { ...u, approved: true }
            : u
        )
      );
    }

    const existingClient = markupClients.find(
      (c) =>
        (applicant.userId && c.userId.toLowerCase() === applicant.userId.toLowerCase()) ||
        c.name.toLowerCase() === applicant.name.toLowerCase()
    );

    if (existingClient) {
      setSelectedMarkupClientId(existingClient.id);
    } else {
      const newClientId = `c-${Date.now()}`;
      const shortCity = applicant.city.split(',')[0].trim() || 'Mumbai';
      const generatedUserId =
        applicant.userId || `DDEAL-TRD-${Math.floor(4300 + Math.random() * 500)}`;
      const matchedReg = registeredUsers.find(
        (u) =>
          (applicant.userId && u.userId.toLowerCase() === applicant.userId.toLowerCase()) ||
          (u.companyName || u.fullName).toLowerCase() === applicant.name.toLowerCase()
      );
      const newClient: ClientMarkupRule = {
        id: newClientId,
        userId: generatedUserId,
        name: applicant.name,
        accountType: matchedReg?.accountType === 'Customer' ? 'Customer' : 'Company',
        city: shortCity,
        diamonds: 2.5,
        gems: 4.0,
        jewellery: 5.0,
        approved: false,
      };
      setMarkupClients((prev) => [newClient, ...prev]);
      setSelectedMarkupClientId(newClientId);
    }

    showToast(`KYC approved for ${applicant.name} · Set price markup`);
    navigateTo('admin-markup');
  };

  const rejectKycApplicant = (applicantId: string) => {
    const applicant = kycApplicants.find((k) => k.id === applicantId);
    setKycApplicants((prev) =>
      prev.map((k) =>
        k.id === applicantId ? { ...k, status: 'Rejected' } : k
      )
    );
    if (applicant?.userId) {
      setRegisteredUsers((prev) =>
        prev.map((u) =>
          u.userId.toLowerCase() === applicant.userId!.toLowerCase()
            ? { ...u, approved: false }
            : u
        )
      );
    }
    showToast(applicant ? `Rejected KYC for ${applicant.name}` : 'KYC application rejected');
  };

  const removeKycApplicant = (applicantId: string) => {
    const applicant = kycApplicants.find((k) => k.id === applicantId);
    setKycApplicants((prev) => prev.filter((k) => k.id !== applicantId));
    showToast(applicant ? `Removed KYC entry for ${applicant.name}` : 'KYC entry removed');
  };

  const addClientMarkupRule = (input: {
    userId: string;
    name: string;
    accountType?: 'Customer' | 'Company';
    city?: string;
    diamonds: number;
    gems: number;
    jewellery: number;
  }): { ok: boolean; error?: string } => {
    const cleanUserId = input.userId.trim();
    const cleanName = input.name.trim();
    if (!cleanUserId || !cleanName) {
      return { ok: false, error: 'Enter both Customer User ID and Name.' };
    }
    const existing = markupClients.find(
      (c) =>
        c.userId.toLowerCase() === cleanUserId.toLowerCase() ||
        c.name.toLowerCase() === cleanName.toLowerCase()
    );
    const dPct = Number(input.diamonds) || 0;
    const gPct = Number(input.gems) || 0;
    const jPct = Number(input.jewellery) || 0;
    const resolvedType: 'Customer' | 'Company' =
      input.accountType ||
      (cleanUserId.toLowerCase() === 'customer' ? 'Customer' : 'Company');

    if (existing) {
      setMarkupClients((prev) =>
        prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                userId: cleanUserId,
                name: cleanName,
                accountType: input.accountType || c.accountType || resolvedType,
                city: input.city?.trim() || c.city,
                diamonds: dPct,
                gems: gPct,
                jewellery: jPct,
                approved: true,
              }
            : c
        )
      );
      setSelectedMarkupClientId(existing.id);
      showToast(`Updated markup rule for ${cleanName}`);
      return { ok: true };
    }

    const newRule: ClientMarkupRule = {
      id: `c-${Date.now()}`,
      userId: cleanUserId,
      name: cleanName,
      accountType: resolvedType,
      city: input.city?.trim() || 'Mumbai',
      diamonds: dPct,
      gems: gPct,
      jewellery: jPct,
      approved: true,
    };
    setMarkupClients((prev) => [newRule, ...prev]);
    setSelectedMarkupClientId(newRule.id);
    setRegisteredUsers((prev) =>
      prev.map((u) =>
        u.userId.toLowerCase() === cleanUserId.toLowerCase() ? { ...u, approved: true } : u
      )
    );
    showToast(`Added markup rule for ${cleanName}`);
    return { ok: true };
  };

  const saveClientMarkup = (
    clientId: string,
    rules: { diamonds: number; gems: number; jewellery: number }
  ) => {
    const target = markupClients.find((c) => c.id === clientId);
    setMarkupClients((prev) =>
      prev.map((c) =>
        c.id === clientId
          ? {
              ...c,
              diamonds: Number(rules.diamonds) || 0,
              gems: Number(rules.gems) || 0,
              jewellery: Number(rules.jewellery) || 0,
              approved: true,
            }
          : c
      )
    );
    if (target) {
      setKycApplicants((prev) =>
        prev.map((k) =>
          (target.userId && k.userId === target.userId) ||
          k.name.toLowerCase() === target.name.toLowerCase()
            ? { ...k, status: 'Approved', submittedLabel: 'Verified · Approved' }
            : k
        )
      );
      setRegisteredUsers((prev) =>
        prev.map((u) =>
          u.userId.toLowerCase() === target.userId.toLowerCase()
            ? { ...u, approved: true }
            : u
        )
      );
      showToast(`Markup applied & account approved for ${target.name}`);
    } else {
      showToast('Client markup saved');
    }
  };

  const removeClientMarkupRule = (clientId: string) => {
    const target = markupClients.find((c) => c.id === clientId);
    setMarkupClients((prev) => prev.filter((c) => c.id !== clientId));
    if (selectedMarkupClientId === clientId) {
      setSelectedMarkupClientId(null);
    }
    showToast(target ? `Removed markup rule for ${target.name}` : 'Markup rule removed');
  };

  const formatMarkupPctLabel = (pct: number) =>
    `${pct >= 0 ? '+' : ''}${Number(pct).toFixed(1)}%`;

  const addSupplierMarkupRule = (input: {
    supplierCode: string;
    name: string;
    region?: string;
    diamonds: number;
    gems: number;
    jewellery: number;
  }): { ok: boolean; error?: string } => {
    const cleanCode = input.supplierCode.trim().toUpperCase();
    const cleanName = input.name.trim();
    if (!cleanCode || !cleanName) {
      return { ok: false, error: 'Enter both Supplier Code and Name.' };
    }
    const existing = supplierMarkups.find(
      (s) =>
        s.supplierCode.toLowerCase() === cleanCode.toLowerCase() ||
        s.name.toLowerCase() === cleanName.toLowerCase()
    );
    const dPct = Number(input.diamonds) || 0;
    const gPct = Number(input.gems) || 0;
    const jPct = Number(input.jewellery) || 0;

    if (existing) {
      setSupplierMarkups((prev) =>
        prev.map((s) =>
          s.id === existing.id
            ? {
                ...s,
                supplierCode: cleanCode,
                name: cleanName,
                region: input.region?.trim() || s.region,
                diamonds: dPct,
                gems: gPct,
                jewellery: jPct,
                active: true,
              }
            : s
        )
      );
      if (existing.feedId) {
        setSupplierFeeds((prev) =>
          prev.map((f) =>
            f.id === existing.feedId
              ? { ...f, active: true, markupLabel: formatMarkupPctLabel(dPct) }
              : f
          )
        );
      }
      setSelectedSupplierMarkupId(existing.id);
      showToast(`Updated supplier markup for ${cleanName}`);
      return { ok: true };
    }

    const matchedFeed = supplierFeeds.find(
      (f) =>
        f.code.toLowerCase() === cleanCode.toLowerCase() ||
        f.name.toLowerCase() === cleanName.toLowerCase()
    );
    const newRule: SupplierMarkupRule = {
      id: `sm-${Date.now()}`,
      feedId: matchedFeed?.id,
      supplierCode: cleanCode,
      name: cleanName,
      region: input.region?.trim() || 'India',
      diamonds: dPct,
      gems: gPct,
      jewellery: jPct,
      active: true,
    };
    setSupplierMarkups((prev) => [newRule, ...prev]);
    if (matchedFeed) {
      setSupplierFeeds((prev) =>
        prev.map((f) =>
          f.id === matchedFeed.id
            ? { ...f, active: true, markupLabel: formatMarkupPctLabel(dPct) }
            : f
        )
      );
    }
    setSelectedSupplierMarkupId(newRule.id);
    showToast(`Added supplier markup for ${cleanName}`);
    return { ok: true };
  };

  const saveSupplierMarkup = (
    ruleId: string,
    rules: { diamonds: number; gems: number; jewellery: number; active?: boolean }
  ) => {
    const target = supplierMarkups.find((s) => s.id === ruleId);
    const dPct = Number(rules.diamonds) || 0;
    const gPct = Number(rules.gems) || 0;
    const jPct = Number(rules.jewellery) || 0;
    const nextActive = rules.active !== undefined ? rules.active : target?.active ?? true;

    setSupplierMarkups((prev) =>
      prev.map((s) =>
        s.id === ruleId
          ? {
              ...s,
              diamonds: dPct,
              gems: gPct,
              jewellery: jPct,
              active: nextActive,
            }
          : s
      )
    );
    if (target?.feedId) {
      setSupplierFeeds((prev) =>
        prev.map((f) =>
          f.id === target.feedId
            ? {
                ...f,
                active: nextActive,
                markupLabel: formatMarkupPctLabel(dPct),
              }
            : f
        )
      );
    }
    showToast(
      target ? `Updated supplier markup for ${target.name}` : 'Supplier markup saved'
    );
  };

  const toggleSupplierMarkupActive = (ruleId: string) => {
    const target = supplierMarkups.find((s) => s.id === ruleId);
    if (!target) return;
    const nextActive = !target.active;
    setSupplierMarkups((prev) =>
      prev.map((s) => (s.id === ruleId ? { ...s, active: nextActive } : s))
    );
    if (target.feedId) {
      setSupplierFeeds((prev) =>
        prev.map((f) => (f.id === target.feedId ? { ...f, active: nextActive } : f))
      );
    }
    showToast(`${target.name} markup ${nextActive ? 'activated' : 'paused'}`);
  };

  const removeSupplierMarkupRule = (ruleId: string) => {
    const target = supplierMarkups.find((s) => s.id === ruleId);
    setSupplierMarkups((prev) => prev.filter((s) => s.id !== ruleId));
    if (selectedSupplierMarkupId === ruleId) {
      setSelectedSupplierMarkupId(null);
    }
    showToast(target ? `Removed supplier rule for ${target.name}` : 'Supplier markup rule removed');
  };

  const matchedMarkupClient = (() => {
    const uid = (currentUserId || '').trim().toLowerCase();
    const pid = (profile.tradeId || '').trim().toLowerCase();
    const pCompany = (profile.companyName || '').trim().toLowerCase();
    const pName = (profile.name || '').trim().toLowerCase();
    const isIndividualBuyer = profile.accountType === 'Customer' || uid === 'customer' || pid === 'customer';
    const kapadiaDemoIds = new Set(['ak4092', 'ddeal-trd-4092', 'company']);

    const findMatch = (pool: ClientMarkupRule[]) =>
      pool.find((c) => {
        const cid = c.userId.trim().toLowerCase();
        return (uid && cid === uid) || (pid && cid === pid);
      }) ||
      pool.find((c) => {
        const cname = c.name.trim().toLowerCase();
        return (pCompany && cname === pCompany) || (pName && cname === pName);
      }) ||
      (isIndividualBuyer
        ? pool.find(
            (c) =>
              c.userId.trim().toLowerCase() === 'customer' || c.accountType === 'Customer'
          )
        : kapadiaDemoIds.has(uid) || kapadiaDemoIds.has(pid)
          ? pool.find((c) => {
              const cid = c.userId.trim().toLowerCase();
              const cname = c.name.trim().toLowerCase();
              return cid === 'ak4092' || cid === 'ddeal-trd-4092' || cname.includes('kapadia');
            })
          : undefined);

    return findMatch(markupClients.filter((c) => c.approved)) || findMatch(markupClients);
  })();

  const activeBuyerMarkup = {
    matched: Boolean(matchedMarkupClient),
    approved: Boolean(matchedMarkupClient?.approved),
    clientId: matchedMarkupClient?.id,
    userId: matchedMarkupClient?.userId,
    clientName: matchedMarkupClient?.name,
    diamonds:
      userRole === 'buyer' && matchedMarkupClient?.approved
        ? Number(matchedMarkupClient.diamonds) || 0
        : 0,
    gems:
      userRole === 'buyer' && matchedMarkupClient?.approved
        ? Number(matchedMarkupClient.gems) || 0
        : 0,
    jewellery:
      userRole === 'buyer' && matchedMarkupClient?.approved
        ? Number(matchedMarkupClient.jewellery) || 0
        : 0,
  };

  const resolveCustomerPermKey = (userId?: string, name?: string): string => {
    const uid = (userId || '').trim().toLowerCase();
    const nm = (name || '').trim().toLowerCase();
    const kapadiaDemoIds = new Set(['ak4092', 'ddeal-trd-4092', 'customer', 'company']);
    if (kapadiaDemoIds.has(uid) || nm.includes('kapadia')) {
      return 'ak4092';
    }
    if (uid) return uid;
    return nm.replace(/[^a-z0-9]+/g, '-') || 'guest';
  };

  const allCustomerAccounts: CustomerAccountSummary[] = (() => {
    const seen = new Map<string, CustomerAccountSummary>();
    markupClients.forEach((c) => {
      const key = resolveCustomerPermKey(c.userId, c.name);
      if (!seen.has(key)) {
        seen.set(key, {
          customerKey: key,
          userId: c.userId,
          name: c.name,
          city: c.city,
          approved: c.approved,
        });
      }
    });
    registeredUsers
      .filter((u) => u.role === 'buyer')
      .forEach((u) => {
        const displayName = u.companyName || u.fullName;
        const key = resolveCustomerPermKey(u.userId, displayName);
        if (!seen.has(key)) {
          seen.set(key, {
            customerKey: key,
            userId: u.userId,
            name: displayName,
            city: u.country || 'India',
            approved: u.approved,
          });
        }
      });
    return Array.from(seen.values());
  })();

  const getCustomerFeedPermission = (userId: string, name: string): CustomerFeedPermission => {
    const key = resolveCustomerPermKey(userId, name);
    const saved = customerFeedPermissions[key];
    if (!saved) {
      return {
        customerKey: key,
        customerName: name,
        userId,
        ...DEFAULT_CUSTOMER_FEED_PERMISSION_FIELDS,
      };
    }
    return {
      ...DEFAULT_CUSTOMER_FEED_PERMISSION_FIELDS,
      ...saved,
      customerKey: key,
      customerName: saved.customerName || name,
      userId: saved.userId || userId,
      allowedFeedIds: Array.isArray(saved.allowedFeedIds)
        ? saved.allowedFeedIds
        : DEFAULT_CUSTOMER_FEED_PERMISSION_FIELDS.allowedFeedIds,
    };
  };

  const updateCustomerFeedPermission = (
    userId: string,
    name: string,
    patch: Partial<Omit<CustomerFeedPermission, 'customerKey' | 'userId'>>
  ) => {
    const key = resolveCustomerPermKey(userId, name);
    setCustomerFeedPermissions((prev) => {
      const current = prev[key]
        ? {
            ...DEFAULT_CUSTOMER_FEED_PERMISSION_FIELDS,
            ...prev[key],
            customerKey: key,
            userId: prev[key].userId || userId,
            customerName: prev[key].customerName || name,
          }
        : {
            customerKey: key,
            customerName: name,
            userId,
            ...DEFAULT_CUSTOMER_FEED_PERMISSION_FIELDS,
          };
      return {
        ...prev,
        [key]: {
          ...current,
          ...patch,
          customerKey: key,
        },
      };
    });
  };

  const resetCustomerFeedPermission = (userId: string, name: string) => {
    const key = resolveCustomerPermKey(userId, name);
    setCustomerFeedPermissions((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    showToast(`Reset feed & data access to full permissions for ${name}`);
  };

  const activeBuyerFeedPermission: CustomerFeedPermission = {
    customerKey: 'buyer-all',
    customerName: profile.companyName || profile.name,
    userId: currentUserId || 'buyer',
    ...DEFAULT_CUSTOMER_FEED_PERMISSION_FIELDS,
  };

  const getItemFeedSource = (
    stockId: string,
    location?: string,
    badgeTag?: string
  ): { source: 'own' | 'supplier'; feedId?: string } => {
    const cleanId = stockId.trim().toLowerCase();
    const masterRow = adminMasterStock.find((r) => r.stockId.trim().toLowerCase() === cleanId);
    if (masterRow) {
      if (masterRow.source === 'own') return { source: 'own' };
      const sName = masterRow.supplierName.toLowerCase();
      if (sName.includes('mehta') || sName.includes('mumbai')) {
        return { source: 'supplier', feedId: 'feed-mum' };
      }
      if (sName.includes('antwerp')) {
        return { source: 'supplier', feedId: 'feed-ant' };
      }
      if (sName.includes('surat')) {
        return { source: 'supplier', feedId: 'feed-sur' };
      }
      return { source: 'supplier', feedId: 'feed-niv' };
    }
    if (cleanId.startsWith('sup-')) {
      return { source: 'supplier', feedId: 'feed-mum' };
    }
    if (
      cleanId.startsWith('ddeal-') ||
      badgeTag === 'New Upload' ||
      badgeTag === 'CSV Batch'
    ) {
      return { source: 'own' };
    }
    const loc = (location || '').trim().toLowerCase();
    if (loc === 'mumbai') return { source: 'supplier', feedId: 'feed-mum' };
    if (loc === 'antwerp') return { source: 'supplier', feedId: 'feed-ant' };
    if (loc === 'surat') return { source: 'supplier', feedId: 'feed-sur' };
    return { source: 'supplier', feedId: 'feed-niv' };
  };

  // Buyers can view every item on the platform; only suppliers require Admin upload permissions.
  const isItemAllowedForBuyer = (_params: {
    category: ItemCategory;
    stockId: string;
    origin?: 'Natural' | 'Lab-Grown';
    location?: string;
    badgeTag?: string;
  }): boolean => true;

  const resolveSupplierPermKey = (supplierCode?: string, name?: string): string => {
    const sc = (supplierCode || '').trim().toLowerCase();
    const nm = (name || '').trim().toLowerCase();
    if (
      sc === 'supplier' ||
      sc === 'sup-mum-02' ||
      sc === 'feed-mum' ||
      nm.includes('mehta') ||
      nm.includes('mumbai sightholder')
    ) {
      return 'sup-mum-02';
    }
    if (sc === 'sup-ant-04' || sc === 'feed-ant' || nm.includes('antwerp')) {
      return 'sup-ant-04';
    }
    if (sc === 'sup-sur-07' || sc === 'feed-sur' || nm.includes('surat')) {
      return 'sup-sur-07';
    }
    if (sc === 'feed-niv-01' || sc === 'feed-niv' || nm.includes('nivoda')) {
      return 'feed-niv-01';
    }
    if (sc) return sc;
    return nm.replace(/[^a-z0-9]+/g, '-') || 'sup-mum-02';
  };

  const allSupplierAccounts: SupplierAccountSummary[] = (() => {
    const seen = new Map<string, SupplierAccountSummary>();
    supplierFeeds.forEach((f) => {
      const key = resolveSupplierPermKey(f.code, f.name);
      if (!seen.has(key)) {
        seen.set(key, {
          supplierKey: key,
          supplierCode: f.code,
          name: f.name,
          region: f.region,
          active: f.active,
        });
      }
    });
    registeredUsers
      .filter((u) => u.role === 'supplier')
      .forEach((u) => {
        const displayName = u.companyName || u.fullName;
        const key = resolveSupplierPermKey(u.userId, displayName);
        if (!seen.has(key)) {
          seen.set(key, {
            supplierKey: key,
            supplierCode: u.userId,
            name: displayName,
            region: u.country || 'India',
            active: u.approved,
          });
        }
      });
    return Array.from(seen.values());
  })();

  const getSupplierUploadPermission = (
    supplierCode: string,
    name: string
  ): SupplierUploadPermission => {
    const key = resolveSupplierPermKey(supplierCode, name);
    const saved = supplierUploadPermissions[key];
    if (!saved) {
      return {
        supplierKey: key,
        supplierName: name,
        supplierCode,
        ...DEFAULT_SUPPLIER_UPLOAD_PERMISSION_FIELDS,
      };
    }
    return {
      ...DEFAULT_SUPPLIER_UPLOAD_PERMISSION_FIELDS,
      ...saved,
      supplierKey: key,
      supplierName: saved.supplierName || name,
      supplierCode: saved.supplierCode || supplierCode,
    };
  };

  const updateSupplierUploadPermission = (
    supplierCode: string,
    name: string,
    patch: Partial<Omit<SupplierUploadPermission, 'supplierKey' | 'supplierCode'>>
  ) => {
    const key = resolveSupplierPermKey(supplierCode, name);
    setSupplierUploadPermissions((prev) => {
      const current = prev[key]
        ? {
            ...DEFAULT_SUPPLIER_UPLOAD_PERMISSION_FIELDS,
            ...prev[key],
            supplierKey: key,
            supplierCode: prev[key].supplierCode || supplierCode,
            supplierName: prev[key].supplierName || name,
          }
        : {
            supplierKey: key,
            supplierName: name,
            supplierCode,
            ...DEFAULT_SUPPLIER_UPLOAD_PERMISSION_FIELDS,
          };
      const updated = {
        ...current,
        ...patch,
        supplierKey: key,
      };
      if (key === 'sup-mum-02') {
        setSupplierUploadAccessState(updated.allowGems || updated.allowJewellery ? 'all' : 'diamonds');
      }
      return {
        ...prev,
        [key]: updated,
      };
    });
  };

  const resetSupplierUploadPermission = (
    supplierCode: string,
    name: string,
    preset: 'all' | 'diamonds' = 'all'
  ) => {
    const key = resolveSupplierPermKey(supplierCode, name);
    const fields =
      preset === 'all'
        ? {
            allowNaturalDiamonds: true,
            allowLabGrownDiamonds: true,
            allowGems: true,
            allowJewellery: true,
            allowCsvUpload: true,
            allowSingleLot: true,
            allowApiFtpSync: true,
            allowPriceEdit: true,
            allowMediaAndCerts: true,
          }
        : { ...DEFAULT_SUPPLIER_UPLOAD_PERMISSION_FIELDS };
    setSupplierUploadPermissions((prev) => ({
      ...prev,
      [key]: {
        supplierKey: key,
        supplierName: name,
        supplierCode,
        ...fields,
      },
    }));
    if (key === 'sup-mum-02') {
      setSupplierUploadAccessState(preset === 'all' ? 'all' : 'diamonds');
    }
    showToast(
      preset === 'all'
        ? `Allowed all item uploads & methods for ${name}`
        : `Set ${name} upload access to Diamonds only`
    );
  };

  const setSupplierUploadAccess = (scope: 'diamonds' | 'all') => {
    setSupplierUploadAccessState(scope);
    setSupplierUploadPermissions((prev) => {
      const next = { ...prev };
      allSupplierAccounts.forEach((sup) => {
        const existing = next[sup.supplierKey] || {
          supplierKey: sup.supplierKey,
          supplierName: sup.name,
          supplierCode: sup.supplierCode,
          ...DEFAULT_SUPPLIER_UPLOAD_PERMISSION_FIELDS,
        };
        next[sup.supplierKey] = {
          ...existing,
          allowNaturalDiamonds: true,
          allowLabGrownDiamonds: true,
          allowGems: scope === 'all',
          allowJewellery: scope === 'all',
        };
      });
      return next;
    });
  };

  const activeSupplierUploadPermission: SupplierUploadPermission = (() => {
    const matchedReg = currentUserId
      ? registeredUsers.find(
          (u) =>
            u.role === 'supplier' &&
            u.userId.trim().toLowerCase() === currentUserId.trim().toLowerCase()
        )
      : undefined;
    const code = matchedReg?.userId || '';
    const name = matchedReg?.companyName || matchedReg?.fullName || 'Supplier';
    return getSupplierUploadPermission(code, name);
  })();

  const requestSupplierUploadAccess = (req: {
    requestedNaturalDiamonds: boolean;
    requestedLabGrownDiamonds: boolean;
    requestedGems: boolean;
    requestedJewellery: boolean;
    note: string;
  }): { ok: boolean; error?: string } => {
    if (
      !req.requestedNaturalDiamonds &&
      !req.requestedLabGrownDiamonds &&
      !req.requestedGems &&
      !req.requestedJewellery
    ) {
      return { ok: false, error: 'Select at least one item category to request from Admin.' };
    }
    const sup = activeSupplierUploadPermission;
    const newReq: SupplierUploadRequest = {
      id: `sup-req-${Date.now()}`,
      supplierKey: sup.supplierKey,
      supplierName: sup.supplierName,
      supplierCode: sup.supplierCode,
      requestedNaturalDiamonds: req.requestedNaturalDiamonds,
      requestedLabGrownDiamonds: req.requestedLabGrownDiamonds,
      requestedGems: req.requestedGems,
      requestedJewellery: req.requestedJewellery,
      note: req.note.trim() || 'Requesting Admin approval to upload selected item categories.',
      status: 'Pending',
      createdAtLabel: 'Just now',
    };
    setSupplierUploadRequests((prev) => [newReq, ...prev]);
    showToast('Upload item request sent to DDEAL Admin');
    return { ok: true };
  };

  const approveSupplierUploadRequest = (requestId: string) => {
    const target = supplierUploadRequests.find((r) => r.id === requestId);
    if (!target) return;
    const current = getSupplierUploadPermission(target.supplierCode, target.supplierName);
    updateSupplierUploadPermission(target.supplierCode, target.supplierName, {
      allowNaturalDiamonds: current.allowNaturalDiamonds || target.requestedNaturalDiamonds,
      allowLabGrownDiamonds: current.allowLabGrownDiamonds || target.requestedLabGrownDiamonds,
      allowGems: current.allowGems || target.requestedGems,
      allowJewellery: current.allowJewellery || target.requestedJewellery,
    });
    setSupplierUploadRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'Approved' } : r))
    );
    showToast(`Approved upload items for ${target.supplierName}`);
  };

  const rejectSupplierUploadRequest = (requestId: string) => {
    const target = supplierUploadRequests.find((r) => r.id === requestId);
    if (!target) return;
    setSupplierUploadRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'Rejected' } : r))
    );
    showToast(`Declined upload item request from ${target.supplierName}`);
  };

  const getItemSupplierMarkupPct = (
    category: ItemCategory,
    stockId?: string,
    location?: string,
    badgeTag?: string
  ): number => {
    if (!stockId) return 0;
    const src = getItemFeedSource(stockId, location, badgeTag);
    if (src.source !== 'supplier') return 0;
    const cleanId = stockId.trim().toLowerCase();
    const masterRow = adminMasterStock.find(
      (r) => r.stockId.trim().toLowerCase() === cleanId
    );
    const rule =
      (src.feedId && supplierMarkups.find((s) => s.feedId === src.feedId)) ||
      (src.feedId === 'feed-mum' &&
        supplierMarkups.find((s) => s.supplierCode.toLowerCase() === 'sup-mum-02')) ||
      (masterRow &&
        supplierMarkups.find(
          (s) =>
            s.name.toLowerCase().includes(masterRow.supplierName.toLowerCase()) ||
            masterRow.supplierName.toLowerCase().includes(s.name.toLowerCase())
        ));
    if (!rule || !rule.active) return 0;
    return category === 'diamond'
      ? Number(rule.diamonds) || 0
      : category === 'gem'
        ? Number(rule.gems) || 0
        : Number(rule.jewellery) || 0;
  };

  const applyBuyerPrice = (
    baseUsd: number,
    category: ItemCategory,
    itemMeta?: { stockId?: string; location?: string; badgeTag?: string }
  ): number => {
    if (userRole !== 'buyer') return baseUsd;
    const supplierPct = itemMeta?.stockId
      ? getItemSupplierMarkupPct(
          category,
          itemMeta.stockId,
          itemMeta.location,
          itemMeta.badgeTag
        )
      : 0;
    const customerPct =
      category === 'diamond'
        ? activeBuyerMarkup.diamonds
        : category === 'gem'
          ? activeBuyerMarkup.gems
          : activeBuyerMarkup.jewellery;
    const combinedPct = Number((supplierPct + customerPct).toFixed(2));
    if (!combinedPct) return baseUsd;
    const factor = Math.max(0.01, 1 + combinedPct / 100);
    return Math.max(1, Math.round(baseUsd * factor));
  };

  const getBuyerDiamondPricing = (stone: DiamondItem) => {
    const isFancy = extractFancyParts(stone).isFancy;
    const isRound = isRoundShape(stone.shape);
    const activeSheet = isRound ? rapaportRoundSheet : rapaportPearSheet;
    const rapListPrice = isFancy
      ? 0
      : stone.rapListPrice && stone.rapListPrice > 0
        ? stone.rapListPrice
        : lookupRapaportUsdPerCarat(
            stone.carat,
            stone.color,
            stone.clarity,
            isRound ? 'round' : 'pear',
            activeSheet?.entries
          );
    const supplierPct =
      userRole === 'buyer'
        ? getItemSupplierMarkupPct('diamond', stone.stockId, stone.location, stone.badgeTag)
        : 0;
    const customerPct = userRole === 'buyer' ? activeBuyerMarkup.diamonds : 0;
    const markupPct = Number((supplierPct + customerPct).toFixed(2));
    if (!markupPct) {
      return {
        totalPrice: stone.totalPrice,
        pricePerCarat: stone.pricePerCarat,
        rapPct: isFancy ? undefined : stone.rapPct,
        rapListPrice,
        baseTotalPrice: stone.totalPrice,
        basePricePerCarat: stone.pricePerCarat,
        markupPct: 0,
        supplierMarkupPct: supplierPct,
        customerMarkupPct: customerPct,
      };
    }
    const factor = Math.max(0.01, 1 + markupPct / 100);
    const pricePerCarat = Math.max(1, Math.round(stone.pricePerCarat * factor));
    const totalPrice = Math.max(1, Math.round(stone.totalPrice * factor));
    const rapPct = isFancy
      ? undefined
      : rapListPrice > 0
        ? Number((((pricePerCarat / rapListPrice) - 1) * 100).toFixed(2))
        : stone.rapPct;
    return {
      totalPrice,
      pricePerCarat,
      rapPct,
      rapListPrice,
      baseTotalPrice: stone.totalPrice,
      basePricePerCarat: stone.pricePerCarat,
      markupPct,
      supplierMarkupPct: supplierPct,
      customerMarkupPct: customerPct,
    };
  };

  const parseCsvRow = (line: string, delimiter = ','): string[] => {
    const out: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i += 1) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        out.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    out.push(current.trim());
    return out;
  };

  const detectCsvDelimiter = (line: string): string => {
    const commas = (line.match(/,/g) || []).length;
    const semis = (line.match(/;/g) || []).length;
    const tabs = (line.match(/\t/g) || []).length;
    if (tabs > commas && tabs >= semis) return '\t';
    if (semis > commas) return ';';
    return ',';
  };

  const normalizeCsvKey = (key: string): string =>
    key
      .toLowerCase()
      .replace(/%/g, 'pct')
      .replace(/\$/g, 'usd')
      .replace(/\//g, 'per')
      .replace(/[^a-z0-9]/g, '');

  const getCsvValue = (
    rowMap: Record<string, string>,
    aliases: string[],
    fallback = ''
  ): string => {
    for (const alias of aliases) {
      const normalized = normalizeCsvKey(alias);
      if (rowMap[normalized] !== undefined && rowMap[normalized] !== '') {
        return rowMap[normalized];
      }
    }
    return fallback;
  };

  const parseCsvNumber = (val: string, fallback: number): number => {
    if (!val) return fallback;
    const cleaned = val.replace(/[^0-9.-]/g, '');
    const parsed = parseFloat(cleaned);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  const parseOptionalCsvNumber = (val: string): number | undefined => {
    if (!val || !val.trim()) return undefined;
    const cleaned = val.replace(/[^0-9.-]/g, '');
    if (!cleaned || cleaned === '-' || cleaned === '.') return undefined;
    const parsed = parseFloat(cleaned);
    return Number.isFinite(parsed) ? parsed : undefined;
  };

  const parseCsvBool = (val: string, fallback: boolean): boolean => {
    if (!val) return fallback;
    const v = val.trim().toLowerCase();
    if (['yes', 'true', '1', 'y', 'bgm'].includes(v)) return true;
    if (['no', 'false', '0', 'n', 'none'].includes(v)) return false;
    return fallback;
  };

  const addSingleStockLot = (
    category: AdminStockCategory,
    input: SingleStockLotInput
  ): { ok: boolean; error?: string } => {
    const cleanId = input.stockId.trim().toUpperCase();
    const cleanCert = input.cert.trim();
    const cleanSpec = input.spec.trim();
    const price = Number(input.basePrice);
    const cleanImage = input.imageLink?.trim() || '';
    const cleanImage2 = input.imageLink2?.trim() || undefined;
    const cleanImage3 = input.imageLink3?.trim() || undefined;
    const cleanVideo = input.videoLink?.trim() || undefined;
    const cleanCertUrl = input.certLink?.trim() || undefined;
    const cleanMemoName = input.memoName?.trim() || '';
    const cleanCustomerName = input.customerName?.trim() || '';
    const isSingleOnMemo =
      input.status === 'Memo' ||
      (Boolean(cleanMemoName) && !/^(none|in stock|-)$/i.test(cleanMemoName));
    const resolvedSingleStatus: 'Available' | 'Memo' = isSingleOnMemo ? 'Memo' : 'Available';
    const resolvedSingleMemoLabel = isSingleOnMemo
      ? cleanMemoName
        ? cleanCustomerName
          ? `${cleanMemoName} · ${cleanCustomerName}`
          : cleanMemoName
        : cleanCustomerName
          ? `On Memo · ${cleanCustomerName}`
          : 'On Memo'
      : cleanCustomerName
        ? `Customer: ${cleanCustomerName}`
        : 'None (In Stock)';

    if (input.source === 'supplier') {
      const sp = activeSupplierUploadPermission;
      if (!sp.allowSingleLot) {
        return { ok: false, error: 'Single lot entry requires Admin permission.' };
      }
      if (category === 'Diamonds') {
        if (!sp.allowNaturalDiamonds && !sp.allowLabGrownDiamonds) {
          return { ok: false, error: 'Diamond uploads require Admin approval.' };
        }
        if (input.origin === 'Natural' && !sp.allowNaturalDiamonds) {
          return { ok: false, error: 'Natural diamond upload requires Admin approval.' };
        }
        if (input.origin === 'Lab-Grown' && !sp.allowLabGrownDiamonds) {
          return { ok: false, error: 'Lab-Grown diamond upload requires Admin approval.' };
        }
      } else if (category === 'Gems' && !sp.allowGems) {
        return { ok: false, error: 'Gemstone upload requires Admin approval. Ask Admin first.' };
      } else if (category === 'Jewellery' && !sp.allowJewellery) {
        return { ok: false, error: 'Jewellery upload requires Admin approval. Ask Admin first.' };
      }
    }

    if (!cleanId) {
      return { ok: false, error: 'Enter a valid Stock ID.' };
    }
    if (
      category !== 'Diamonds' &&
      (!Number.isFinite(price) || price <= 0)
    ) {
      return { ok: false, error: 'Enter a valid Stock ID and Base Price ($).' };
    }

    const batchId = `BATCH-${Math.floor(2410 + Math.random() * 580)}`;
    let masterRow: AdminMasterStockRow;

    if (category === 'Diamonds') {
      const caratMatch = cleanSpec.match(/(\d+(?:\.\d+)?)/);
      const carat = input.carat && Number.isFinite(input.carat) && input.carat > 0
        ? input.carat
        : caratMatch
          ? parseFloat(caratMatch[1])
          : 1.5;
      const shapeMatch = cleanSpec.match(
        /(Cir\.\s*Bril\.|Circular|Round|Oval|Princess|Emerald|Cushion|Cus\.\s*Mod\.|Cus\.\s*Bril\.|Pear|Marquise|Radiant|Sq\.\s*Rad\.|Sq\.\s*Emer\.|Asscher|Heart|Baguette|Tap\.\s*Bag\.|Tap\.\s*Bul\.|Trilliant|Briolette|Bullets|Calf|Flanders|Half\s*Moon|Hexagonal|Kite|Lozenge|Octagonal|Pentagonal|Rose|Shield|Square|Star|Trapezoid|Triangular|Epaulette|Eur\.\s*Cut\.|Old\s*Min\.)/i
      );
      const rawShape =
        input.shape?.trim() ||
        (shapeMatch ? shapeMatch[1] : 'Round');
      const shape = rawShape.charAt(0).toUpperCase() + rawShape.slice(1);
      const specFancyMatch = cleanSpec.match(
        /(?:(?:Fancy|Faint|Very\s+Light|Light)\s+)?(?:Intense|Vivid|Deep|Dark|Light)?\s*(?:Brownish|Grayish|Greyish|Greenish|Orangy|Pinkish|Purplish|Yellowish|Bluish)?\s*(?:Yellow|Pink|Blue|Green|Brown|Orange|Champagne|Cognac|Chameleon|Red|Gray|Black)/i
      );
      const colorMatch = cleanSpec.match(/\b([D-Z])\b/i);
      const rawColorInput =
        input.color?.trim() ||
        (specFancyMatch ? specFancyMatch[0].trim() : colorMatch ? colorMatch[1].toUpperCase() : 'D');
      const resolvedFancy = resolveFancyDiamondColor({
        color: rawColorInput,
        fancyColor: input.fancyColor,
        fancyIntensity: input.fancyIntensity,
        fancyOvertone: input.fancyOvertone,
      });
      const color = resolvedFancy.color;
      const clarityMatch = cleanSpec.match(/\b(FL|IF|VVS1|VVS2|VS1|VS2|SI1|SI2|I1|I2|I3)\b/i);
      const clarity =
        input.clarity?.trim().toUpperCase() ||
        (clarityMatch ? clarityMatch[1].toUpperCase() : 'VVS1');
      const isLab = input.origin
        ? input.origin === 'Lab-Grown'
        : /lab|cvd|hpht/i.test(cleanSpec + ' ' + cleanCert);
      const isRound = isRoundShape(shape);
      const activeSheet = isRound ? rapaportRoundSheet : rapaportPearSheet;
      const rapListPrice = resolvedFancy.isFancy
        ? undefined
        : lookupRapaportUsdPerCarat(
            carat,
            color,
            clarity,
            isRound ? 'round' : 'pear',
            activeSheet?.entries
          );

      const hasPerCt =
        input.pricePerCarat !== undefined &&
        Number.isFinite(input.pricePerCarat) &&
        input.pricePerCarat > 0;
      const hasRapPct =
        !resolvedFancy.isFancy &&
        input.rapPct !== undefined &&
        Number.isFinite(input.rapPct);
      const hasTotal = Number.isFinite(price) && price > 0;

      if (resolvedFancy.isFancy) {
        if (!hasPerCt && !hasTotal) {
          return {
            ok: false,
            error: 'For Fancy Color diamonds, enter Price/ct ($) or Total USD ($).',
          };
        }
      } else if (!hasPerCt && !hasRapPct && !hasTotal) {
        return {
          ok: false,
          error: 'Enter Rap %, Price/ct ($), or Total Price ($).',
        };
      }

      let resolvedPricePerCarat: number;
      let resolvedTotalPrice: number;
      let resolvedRapPct: number | undefined;

      if (resolvedFancy.isFancy) {
        resolvedRapPct = undefined;
        if (hasPerCt) {
          resolvedPricePerCarat = Math.max(1, Math.round(input.pricePerCarat!));
          resolvedTotalPrice = hasTotal
            ? Math.max(1, Math.round(price))
            : Math.max(1, Math.round(resolvedPricePerCarat * carat));
        } else {
          resolvedTotalPrice = Math.max(1, Math.round(price));
          resolvedPricePerCarat = Math.max(1, Math.round(resolvedTotalPrice / Math.max(carat, 0.01)));
        }
      } else {
        const listRef = rapListPrice ?? 0;
        if (hasPerCt && !hasTotal) {
          resolvedPricePerCarat = Math.max(1, Math.round(input.pricePerCarat!));
          resolvedTotalPrice = Math.max(1, Math.round(resolvedPricePerCarat * carat));
          resolvedRapPct = hasRapPct
            ? input.rapPct!
            : Number((((resolvedPricePerCarat / Math.max(1, listRef)) - 1) * 100).toFixed(2));
        } else if (hasRapPct && !hasPerCt && !hasTotal) {
          resolvedRapPct = input.rapPct!;
          const mult = Math.max(0.005, 1 + resolvedRapPct / 100);
          resolvedPricePerCarat = Math.max(1, Math.round(listRef * mult));
          resolvedTotalPrice = Math.max(1, Math.round(resolvedPricePerCarat * carat));
        } else if (hasPerCt && hasTotal) {
          resolvedPricePerCarat = Math.max(1, Math.round(input.pricePerCarat!));
          resolvedTotalPrice = Math.max(1, Math.round(price));
          resolvedRapPct = hasRapPct
            ? input.rapPct!
            : Number((((resolvedPricePerCarat / Math.max(1, listRef)) - 1) * 100).toFixed(2));
        } else {
          resolvedTotalPrice = Math.max(1, Math.round(price));
          resolvedPricePerCarat = Math.max(1, Math.round(resolvedTotalPrice / Math.max(carat, 0.01)));
          resolvedRapPct = hasRapPct
            ? input.rapPct!
            : Number((((resolvedPricePerCarat / Math.max(1, listRef)) - 1) * 100).toFixed(2));
        }
      }

      const newDiamond: DiamondItem = {
        id: cleanId,
        stockId: cleanId,
        origin: input.origin || (isLab ? 'Lab-Grown' : 'Natural'),
        shape,
        carat,
        color,
        fancyColor: resolvedFancy.fancyColor,
        fancyIntensity: resolvedFancy.fancyIntensity,
        fancyOvertone: resolvedFancy.fancyOvertone,
        clarity,
        cut: input.cut?.trim() || 'EX',
        polish: input.polish?.trim() || 'EX',
        symmetry: input.symmetry?.trim() || 'EX',
        fluorescence: input.fluorescence?.trim() || 'None',
        ...(() => {
          const sm = resolveDiamondShadeMilkyBgm({
            shade: input.shade,
            milky: input.milky,
          });
          const hasExplicitShadeOrMilky =
            input.shade !== undefined || input.milky !== undefined;
          return {
            shade: sm.shade,
            milky: sm.milky,
            bgm: hasExplicitShadeOrMilky ? sm.bgm : (input.bgm ?? false),
          };
        })(),
        lab: input.lab?.trim() || (isLab ? 'IGI' : 'GIA'),
        certNumber: cleanCert || `${Math.floor(6400000000 + Math.random() * 90000000)}`,
        status: resolvedSingleStatus,
        location: input.location?.trim() || 'Mumbai',
        measurements: input.measurements?.trim() || '7.40 × 7.42 × 4.55 mm',
        depthPct: input.depthPct ?? 61.5,
        tablePct: input.tablePct ?? 57,
        crownAngle: input.crownAngle ?? 34.5,
        crownHeight: input.crownHeight ?? 15,
        pavilionAngle: input.pavilionAngle ?? 40.8,
        pavilionDepth: input.pavilionDepth ?? 43,
        girdle: input.girdle?.trim() || 'Medium',
        culet: input.culet?.trim() || 'None',
        blackInclusion: input.blackInclusion?.trim() || 'None',
        whiteInclusion: input.whiteInclusion?.trim() || 'None',
        openInclusion: input.openInclusion?.trim() || 'None',
        eyeClean: input.eyeClean ?? true,
        rapPct: resolvedRapPct,
        cashPct:
          !resolvedFancy.isFancy &&
          input.cashPct !== undefined &&
          Number.isFinite(input.cashPct)
            ? input.cashPct
            : undefined,
        rapListPrice,
        pricePerCarat: resolvedPricePerCarat,
        totalPrice: resolvedTotalPrice,
        image: cleanImage || (shape.toLowerCase() === 'round' ? ASSETS.roundDiamond : ASSETS.cushionDiamond),
        videoUrl: cleanVideo,
        certUrl: cleanCertUrl,
        badgeTag:
          input.badgeTag?.trim() ||
          (resolvedFancy.isFancy && resolvedFancy.fancyColor
            ? `Fancy ${resolvedFancy.fancyColor}`
            : 'New Upload'),
      };
      setDiamonds((prev) => [newDiamond, ...prev.filter((d) => d.id !== cleanId)]);
      const lotSource: 'own' | 'supplier' = input.source === 'supplier' ? 'supplier' : 'own';
      if (lotSource === 'supplier') {
        const supItem = diamondToSupplierStockItem(newDiamond);
        setSupplierStock((prev) => [supItem, ...prev.filter((s) => s.stockId !== cleanId)]);
      }
      masterRow = {
        id: `am-${cleanId}`,
        stockId: cleanId,
        lab: newDiamond.lab,
        source: lotSource,
        supplierName: lotSource === 'supplier' ? 'Supplier Stock' : 'DDEAL Own Stock',
        title: `${newDiamond.carat.toFixed(2)} ct ${newDiamond.shape} · ${newDiamond.color} · ${newDiamond.clarity} · $${newDiamond.totalPrice.toLocaleString()}`,
        onMemo: isSingleOnMemo,
        memoName: cleanMemoName || (isSingleOnMemo ? 'On Memo' : undefined),
        customerName: cleanCustomerName || undefined,
        memoLabel: resolvedSingleMemoLabel,
        statusBadge: isSingleOnMemo ? 'On Memo' : lotSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
      };
    } else if (category === 'Gems') {
      const caratMatch = cleanSpec.match(/(\d+(?:\.\d+)?)/);
      const carat =
        input.carat && Number.isFinite(input.carat) && input.carat > 0
          ? input.carat
          : caratMatch
            ? parseFloat(caratMatch[1])
            : 2.5;
      const varieties: GemstoneItem['variety'][] = [
        'Emerald',
        'Ruby',
        'Sapphire',
        'Paraiba',
        'Tanzanite',
        'Spinel',
        'Alexandrite',
        'Aquamarine',
        'Tourmaline',
        'Morganite',
        'Garnet',
        'Tsavorite',
        'Amethyst',
        'Citrine',
        'Peridot',
        'Topaz',
        'Opal',
        'Zircon',
        'Kunzite',
        'Chrysoberyl',
        'Jadeite',
        'Pearl',
        'Turquoise',
        'Moonstone',
        'Lapis Lazuli',
        'Onyx',
        'Iolite',
      ];
      const matchedVariety =
        input.variety ||
        varieties.find((v) => cleanSpec.toLowerCase().includes(v.toLowerCase())) ||
        'Emerald';
      const gemImgMap: Record<string, string> = {
        Emerald: ASSETS.emeraldGem,
        Ruby: ASSETS.rubyGem,
        Sapphire: ASSETS.sapphireGem,
        Paraiba: ASSETS.paraibaGem,
        Tanzanite: ASSETS.sapphireGem,
        Spinel: ASSETS.rubyGem,
      };
      const newGem: GemstoneItem = {
        id: cleanId,
        stockId: cleanId,
        variety: matchedVariety,
        carat,
        colorTone: input.colorTone?.trim() || cleanSpec || 'Vivid',
        origin:
          input.gemOrigin?.trim() ||
          (cleanSpec.includes('Colombia')
            ? 'Colombian'
            : cleanSpec.includes('Burma') || cleanSpec.includes('Burmese')
              ? 'Burmese'
              : 'Ceylon'),
        treatment: input.treatment?.trim() || 'Minor Oil',
        cutShape: input.cutShape?.trim() || 'Oval',
        measurements: input.measurements?.trim() || '9.2 × 7.1 × 5.2 mm',
        transparency: input.transparency?.trim() || 'Eye Clean',
        lab: input.lab?.trim() || 'SSEF',
        certNumber: cleanCert || `SSEF-${Math.floor(110000 + Math.random() * 89000)}`,
        status: resolvedSingleStatus,
        location: input.location?.trim() || 'Mumbai',
        pricePerCarat:
          input.pricePerCarat && Number.isFinite(input.pricePerCarat) && input.pricePerCarat > 0
            ? Math.round(input.pricePerCarat)
            : Math.round(price / Math.max(carat, 0.5)),
        totalPrice: Math.round(price),
        image: cleanImage || gemImgMap[matchedVariety] || ASSETS.emeraldGem,
        videoUrl: cleanVideo,
        certUrl: cleanCertUrl,
        badgeTag: input.badgeTag?.trim() || 'New Upload',
      };
      setGemstones((prev) => [newGem, ...prev.filter((g) => g.id !== cleanId)]);
      const lotSource: 'own' | 'supplier' = input.source === 'supplier' ? 'supplier' : 'own';
      if (lotSource === 'supplier') {
        const supItem = gemToSupplierStockItem(newGem);
        setSupplierStock((prev) => [supItem, ...prev.filter((s) => s.stockId !== cleanId)]);
      }
      masterRow = {
        id: `am-${cleanId}`,
        stockId: cleanId,
        lab: newGem.lab,
        source: lotSource,
        supplierName: lotSource === 'supplier' ? 'Supplier Stock' : 'DDEAL Own Stock',
        title: `${newGem.carat.toFixed(2)} ct ${newGem.variety} · ${newGem.colorTone} · $${newGem.totalPrice.toLocaleString()}`,
        onMemo: isSingleOnMemo,
        memoName: cleanMemoName || (isSingleOnMemo ? 'On Memo' : undefined),
        customerName: cleanCustomerName || undefined,
        memoLabel: resolvedSingleMemoLabel,
        statusBadge: isSingleOnMemo ? 'On Memo' : lotSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
      };
    } else {
      const caratMatch = cleanSpec.match(/(\d+(?:\.\d+)?)/);
      const totalCarat =
        input.totalCarat && Number.isFinite(input.totalCarat) && input.totalCarat > 0
          ? input.totalCarat
          : caratMatch
            ? parseFloat(caratMatch[1])
            : 2.5;
      const categories: JewelleryItem['category'][] = [
        'Ring',
        'Necklace',
        'Earrings',
        'Bracelet',
        'Bangle',
        'Pendant',
        'Other',
      ];
      const matchedCat =
        input.jewelleryCategory?.trim() ||
        categories.find((c) => cleanSpec.toLowerCase().includes(c.toLowerCase())) ||
        'Bracelet';
      const imgMap: Record<string, string> = {
        Ring: ASSETS.solitaireRing,
        Necklace: ASSETS.necklaceJewellery,
        Earrings: ASSETS.studEarrings,
        Bracelet: ASSETS.tennisBracelet,
        Bangle: ASSETS.bangleJewellery,
        Pendant: ASSETS.emeraldPendant,
        Other: ASSETS.otherJewellery,
      };
      const newJewellery: JewelleryItem = {
        id: cleanId,
        stockId: cleanId,
        category: matchedCat,
        origin:
          input.origin ||
          (/lab|cvd|hpht/i.test(`${cleanSpec} ${input.centerStone || ''} ${input.badgeTag || ''}`)
            ? 'Lab-Grown'
            : 'Natural'),
        title: input.title?.trim() || cleanSpec || `${totalCarat.toFixed(2)} ctw ${matchedCat}`,
        metal:
          input.metal?.trim() ||
          (cleanSpec.includes('18K') ? '18K White Gold' : 'Platinum 950'),
        settingStyle: input.settingStyle?.trim() || 'Fine Trade Setting',
        totalCarat,
        centerStone: input.centerStone?.trim() || cleanSpec || `${totalCarat.toFixed(2)} ct`,
        sideStones: input.sideStones?.trim() || 'F-G VVS Diamonds',
        grossWeight: input.grossWeight?.trim() || '11.4 g',
        sizing: input.sizing?.trim() || 'Standard Trade',
        hallmarkLab: input.hallmarkLab?.trim() || input.lab?.trim() || 'IGI',
        certNumber: cleanCert || `IGI-${Math.floor(40000000 + Math.random() * 9999999)}`,
        status: resolvedSingleStatus,
        location: input.location?.trim() || 'Mumbai',
        availabilityLabel: input.availabilityLabel?.trim() || 'In Vault · Ready to Ship',
        totalPrice: Math.round(price),
        image: cleanImage || imgMap[matchedCat] || ASSETS.otherJewellery,
        image2: cleanImage2,
        image3: cleanImage3,
        videoUrl: cleanVideo,
        certUrl: cleanCertUrl,
        badgeTag: input.badgeTag?.trim() || 'New Upload',
      };
      setJewellery((prev) => [newJewellery, ...prev.filter((j) => j.id !== cleanId)]);
      importJewelleryFilterOptions({
        categories: [newJewellery.category],
        metals: [newJewellery.metal],
        styles: [newJewellery.settingStyle],
        labs: newJewellery.hallmarkLab
          .split('·')
          .map((s) => s.trim())
          .filter((s) => s && !/^(750|pt950)$/i.test(s)),
        locations: [newJewellery.location],
      });
      const lotSource: 'own' | 'supplier' = input.source === 'supplier' ? 'supplier' : 'own';
      if (lotSource === 'supplier') {
        const supItem = jewelleryToSupplierStockItem(newJewellery);
        setSupplierStock((prev) => [supItem, ...prev.filter((s) => s.stockId !== cleanId)]);
      }
      masterRow = {
        id: `am-${cleanId}`,
        stockId: cleanId,
        lab: newJewellery.hallmarkLab,
        source: lotSource,
        supplierName: lotSource === 'supplier' ? 'Supplier Stock' : 'DDEAL Own Stock',
        title: `${newJewellery.title} · $${newJewellery.totalPrice.toLocaleString()}`,
        onMemo: isSingleOnMemo,
        memoName: cleanMemoName || (isSingleOnMemo ? 'On Memo' : undefined),
        customerName: cleanCustomerName || undefined,
        memoLabel: resolvedSingleMemoLabel,
        statusBadge: isSingleOnMemo ? 'On Memo' : lotSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
      };
    }

    setAdminMasterStock((prev) => [masterRow, ...prev.filter((r) => r.stockId !== cleanId)]);
    const batch: StockBatchRecord = {
      id: batchId,
      category,
      summary: `1 ${category.slice(0, -1)} Lot (${cleanId})`,
      timeLabel: 'Just now',
      status: 'Live',
    };
    setStockBatches((prev) => [batch, ...prev]);
    showToast(`Published ${cleanId} to ${category} catalog`);
    return { ok: true };
  };

  const publishCsvBatch = (
    category: AdminStockCategory,
    fileName: string,
    csvText?: string,
    options?: {
      diamondPriceMode?: 'auto' | 'rap' | 'perct';
      defaultDiamondOrigin?: 'Natural' | 'Lab-Grown';
      source?: 'own' | 'supplier';
    }
  ): {
    ok: boolean;
    addedCount: number;
    batchId: string;
    addedDiamonds?: DiamondItem[];
    addedGems?: GemstoneItem[];
    addedJewellery?: JewelleryItem[];
  } => {
    const batchId = `BATCH-${Math.floor(2415 + Math.random() * 580)}`;
    let addedCount = 0;
    const newMasterRows: AdminMasterStockRow[] = [];
    const addedDiamonds: DiamondItem[] = [];
    const addedGems: GemstoneItem[] = [];
    const addedJewellery: JewelleryItem[] = [];
    const batchSource: 'own' | 'supplier' = options?.source === 'supplier' ? 'supplier' : 'own';

    const effectiveCsv =
      csvText && csvText.trim()
        ? csvText
        : category === 'Diamonds'
          ? `StockID,Origin,Shape,Carat,Color,Clarity,Cut,Polish,Symmetry,Fluorescence,Lab,RapPct,CashPct,TotalPrice\nDDEAL-${Math.floor(91000 + Math.random() * 800)},Natural,Round,1.52,D,VVS1,EX,EX,EX,None,GIA,-26,-2,12480`
          : category === 'Gems'
            ? `StockID,Variety,Carat,ColorTone,Origin,Treatment,CutShape,Lab,TotalPrice\nDDEAL-G${Math.floor(2100 + Math.random() * 800)},Emerald,2.85,Vivid Green,Colombian,Minor Oil,Octagonal,SSEF,18200`
            : `StockID,Category,Title,Metal,TotalCarat,HallmarkLab,TotalPrice\nDDEAL-J${Math.floor(6100 + Math.random() * 800)},Bracelet,5.00 ctw Diamond Tennis Bracelet,18K White Gold,5.00,IGI,6850`;

    const lines = effectiveCsv
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (lines.length > 0) {
      const delimiter = detectCsvDelimiter(lines[0]);
      const firstCols = parseCsvRow(lines[0], delimiter);
      const normalizedFirst = firstCols.map(normalizeCsvKey);
      const looksLikeHeader = normalizedFirst.some((k) =>
        [
          'stockid',
          'lotid',
          'shape',
          'carat',
          'weight',
          'variety',
          'category',
          'metal',
          'totalprice',
          'pricepercarat',
          'priceperct',
          'perct',
          'rappct',
          'pricepct',
          'discount',
          'rap',
          'price',
          'color',
          'colour',
          'clarity',
        ].includes(k)
      );
      const headers = looksLikeHeader ? normalizedFirst : [];
      const dataRows = looksLikeHeader ? lines.slice(1) : lines;

      dataRows.forEach((line, idx) => {
        const cols = parseCsvRow(line, delimiter);
        if (cols.length < 2) return;
        const rowMap: Record<string, string> = {};
        headers.forEach((h, i) => {
          if (h) rowMap[h] = cols[i] ?? '';
        });

        const stockId = (
          getCsvValue(rowMap, ['stockid', 'id', 'lotid'], cols[0]) ||
          `DDEAL-${Math.floor(90000 + idx)}`
        )
          .trim()
          .toUpperCase();
        const imageLink = getCsvValue(rowMap, ['imagelink', 'imagelink1', 'image1', 'image', 'imageurl', 'imageurl1', 'photolink', 'photo1', 'img']);
        const imageLink2 = getCsvValue(rowMap, ['imagelink2', 'image2', 'imageurl2', 'photolink2', 'photo2', 'img2']);
        const imageLink3 = getCsvValue(rowMap, ['imagelink3', 'image3', 'imageurl3', 'photolink3', 'photo3', 'img3']);
        const videoLink = getCsvValue(rowMap, ['videolink', 'video', 'videourl', '360link', '360url']);
        const certLink = getCsvValue(rowMap, ['certlink', 'certurl', 'certificatelink', 'certificateurl', 'pdflink']);
        const location = getCsvValue(rowMap, ['location', 'vault', 'city'], 'Mumbai');
        const memoName = getCsvValue(rowMap, ['memoname', 'memolabel', 'memo', 'memonumber', 'memoref', 'memoid']).trim();
        const customerName = getCsvValue(rowMap, ['customername', 'customer', 'clientname', 'client', 'buyername', 'buyer', 'partyname', 'party']).trim();
        const statusRaw = getCsvValue(rowMap, ['status'], 'Available');
        const hasActiveMemoName = Boolean(memoName) && !/^(none|none \(in stock\)|in stock|available|-)$/i.test(memoName);
        const isRowOnMemo = statusRaw.toLowerCase().includes('memo') || hasActiveMemoName;
        const status: 'Available' | 'Memo' = isRowOnMemo
          ? 'Memo'
          : 'Available';
        const resolvedRowMemoLabel = isRowOnMemo
          ? memoName
            ? customerName
              ? `${memoName} · ${customerName}`
              : memoName
            : customerName
              ? `On Memo · ${customerName}`
              : 'On Memo'
          : customerName
            ? `Customer: ${customerName}`
            : 'None (In Stock)';
        const badgeTagRaw = getCsvValue(rowMap, ['badgetag', 'tag'], '');

        if (category === 'Diamonds') {
          const rawShape = getCsvValue(rowMap, ['shape'], cols[1] || 'Round');
          const shape = rawShape.charAt(0).toUpperCase() + rawShape.slice(1);
          const carat = parseCsvNumber(getCsvValue(rowMap, ['carat', 'weight'], cols[2]), 1.5);
          const rawColor = getCsvValue(rowMap, ['color', 'colour', 'colortone'], cols[3] || '');
          const rawFancyColor = getCsvValue(rowMap, [
            'fancycolor',
            'maincolor',
            'fancymaincolor',
            'basecolor',
            'bodycolor',
          ]);
          const rawFancyIntensity = getCsvValue(rowMap, [
            'fancyintensity',
            'intensity',
            'colorintensity',
            'fancylevel',
          ]);
          const rawFancyOvertone = getCsvValue(rowMap, [
            'fancyovertone',
            'overtone',
            'colorovertone',
            'secondarycolor',
          ]);
          const resolvedFancy = resolveFancyDiamondColor({
            color: rawColor || (!rawFancyColor && !rawFancyIntensity ? 'D' : ''),
            fancyColor: rawFancyColor,
            fancyIntensity: rawFancyIntensity,
            fancyOvertone: rawFancyOvertone,
          });
          const color = resolvedFancy.color;
          const badgeTag =
            badgeTagRaw ||
            (resolvedFancy.isFancy && resolvedFancy.fancyColor
              ? `Fancy ${resolvedFancy.fancyColor}`
              : 'CSV Batch');
          const clarity = getCsvValue(rowMap, ['clarity'], cols[4] || 'VVS1').toUpperCase();
          const cut = getCsvValue(rowMap, ['cut'], cols[5] || 'EX').toUpperCase();
          const polish = getCsvValue(rowMap, ['polish', 'pol'], 'EX').toUpperCase();
          const symmetry = getCsvValue(rowMap, ['symmetry', 'sym'], 'EX').toUpperCase();
          const fluorescence = getCsvValue(rowMap, ['fluorescence', 'fluor'], cols[6] || 'None');
          const originRaw = getCsvValue(rowMap, ['origin'], '');
          const origin: DiamondItem['origin'] = originRaw
            ? /lab|cvd|hpht/i.test(originRaw)
              ? 'Lab-Grown'
              : 'Natural'
            : options?.defaultDiamondOrigin || 'Natural';
          const lab = getCsvValue(rowMap, ['lab'], origin === 'Lab-Grown' ? 'IGI' : 'GIA');
          const certNumber =
            getCsvValue(rowMap, ['certnumber', 'labcert', 'cert', 'reportno'], cols[7]) ||
            `${Math.floor(6400000000 + idx * 123)}`;
          const isRound = isRoundShape(shape);
          const activeSheet = isRound ? rapaportRoundSheet : rapaportPearSheet;
          const explicitRapList = parseOptionalCsvNumber(
            getCsvValue(rowMap, ['raplist', 'raplistprice', 'rapprice', 'rapusd', 'raprate'])
          );
          const rapListPrice = resolvedFancy.isFancy
            ? undefined
            : explicitRapList !== undefined && explicitRapList > 0
              ? Math.round(explicitRapList)
              : lookupRapaportUsdPerCarat(
                  carat,
                  color,
                  clarity,
                  isRound ? 'round' : 'pear',
                  activeSheet?.entries
                );

          const explicitRapPct = parseOptionalCsvNumber(
            getCsvValue(rowMap, [
              'rappct',
              'pricepct',
              'rapdisc',
              'rapdiscount',
              'rappercent',
              'rappercentage',
              'disc',
              'discount',
              'rap',
              'pct',
              'percent',
              'percentage',
            ])
          );
          const explicitPerCt = parseOptionalCsvNumber(
            getCsvValue(rowMap, [
              'pricepercarat',
              'priceperct',
              'pricect',
              'percarat',
              'perct',
              'ppc',
              'rate',
              'usdperct',
              'usdpercarat',
            ])
          );
          const explicitTotal = parseOptionalCsvNumber(
            getCsvValue(
              rowMap,
              [
                'totalprice',
                'totalusd',
                'totalamount',
                'total',
                'basepriceusd',
                'priceusd',
                'amount',
                'price',
              ],
              !looksLikeHeader ? cols[cols.length - 1] : ''
            )
          );

          let rapPct: number | undefined;
          let pricePerCarat: number;
          let totalPrice: number;
          const csvPriceMode = options?.diamondPriceMode || 'auto';

          if (resolvedFancy.isFancy) {
            rapPct = undefined;
            if (explicitPerCt !== undefined && explicitPerCt > 0) {
              pricePerCarat = Math.max(1, Math.round(explicitPerCt));
              totalPrice =
                explicitTotal !== undefined && explicitTotal > 0
                  ? Math.max(1, Math.round(explicitTotal))
                  : Math.max(1, Math.round(pricePerCarat * carat));
            } else if (explicitTotal !== undefined && explicitTotal > 0) {
              totalPrice = Math.max(1, Math.round(explicitTotal));
              pricePerCarat = Math.max(1, Math.round(totalPrice / Math.max(carat, 0.01)));
            } else {
              pricePerCarat = origin === 'Lab-Grown' ? 1500 : 6500;
              totalPrice = Math.max(1, Math.round(pricePerCarat * carat));
            }
          } else {
            const listRef = rapListPrice ?? 0;
            if (csvPriceMode === 'rap' && explicitRapPct !== undefined) {
              rapPct = explicitRapPct;
              const multiplier = Math.max(0.005, 1 + rapPct / 100);
              pricePerCarat = Math.max(1, Math.round(listRef * multiplier));
              totalPrice = Math.max(1, Math.round(pricePerCarat * carat));
            } else if (csvPriceMode === 'perct' && explicitPerCt !== undefined && explicitPerCt > 0) {
              pricePerCarat = Math.max(1, Math.round(explicitPerCt));
              totalPrice = Math.max(1, Math.round(pricePerCarat * carat));
              rapPct = Number((((pricePerCarat / Math.max(1, listRef)) - 1) * 100).toFixed(2));
            } else if (explicitPerCt !== undefined && explicitPerCt > 0) {
              pricePerCarat = Math.max(1, Math.round(explicitPerCt));
              totalPrice =
                explicitTotal !== undefined && explicitTotal > 0
                  ? Math.max(1, Math.round(explicitTotal))
                  : Math.max(1, Math.round(pricePerCarat * carat));
              rapPct =
                explicitRapPct !== undefined
                  ? explicitRapPct
                  : Number((((pricePerCarat / Math.max(1, listRef)) - 1) * 100).toFixed(2));
            } else if (explicitRapPct !== undefined) {
              rapPct = explicitRapPct;
              if (explicitTotal !== undefined && explicitTotal > 0) {
                totalPrice = Math.max(1, Math.round(explicitTotal));
                pricePerCarat = Math.max(1, Math.round(totalPrice / Math.max(carat, 0.01)));
              } else {
                const multiplier = Math.max(0.005, 1 + rapPct / 100);
                pricePerCarat = Math.max(1, Math.round(listRef * multiplier));
                totalPrice = Math.max(1, Math.round(pricePerCarat * carat));
              }
            } else if (explicitTotal !== undefined && explicitTotal > 0) {
              totalPrice = Math.max(1, Math.round(explicitTotal));
              pricePerCarat = Math.max(1, Math.round(totalPrice / Math.max(carat, 0.01)));
              rapPct = Number((((pricePerCarat / Math.max(1, listRef)) - 1) * 100).toFixed(2));
            } else {
              rapPct = -27;
              pricePerCarat = Math.max(1, Math.round(listRef * 0.73));
              totalPrice = Math.max(1, Math.round(pricePerCarat * carat));
            }
          }

          const cashPctRaw = getCsvValue(rowMap, [
            'cashpct',
            'cashpercentage',
            'cashpercent',
            'cashdisc',
            'cashdiscount',
            'cash',
          ]);
          const parsedCashPct = cashPctRaw
            ? parseFloat(cashPctRaw.replace(/[^0-9.-]/g, ''))
            : NaN;
          const cashPct =
            !resolvedFancy.isFancy && Number.isFinite(parsedCashPct) ? parsedCashPct : undefined;
          const rawShade = getCsvValue(rowMap, ['shade', 'shades', 'tinge'], '');
          const rawMilky = getCsvValue(rowMap, ['milky', 'milkiness', 'milk'], '');
          const rawBgm = getCsvValue(rowMap, ['bgm'], '');
          const shadeMilky = resolveDiamondShadeMilkyBgm({
            shade: rawShade,
            milky: rawMilky,
          });
          const hasShadeOrMilkyCol = Boolean(rawShade.trim() || rawMilky.trim());
          const bgm = hasShadeOrMilkyCol
            ? shadeMilky.bgm
            : rawBgm.trim()
              ? parseCsvBool(rawBgm, false)
              : false;
          const eyeClean = parseCsvBool(getCsvValue(rowMap, ['eyeclean']), true);

          const item: DiamondItem = {
            id: stockId,
            stockId,
            origin,
            shape,
            carat,
            color,
            fancyColor: resolvedFancy.fancyColor,
            fancyIntensity: resolvedFancy.fancyIntensity,
            fancyOvertone: resolvedFancy.fancyOvertone,
            clarity,
            cut,
            polish,
            symmetry,
            fluorescence,
            shade: shadeMilky.shade,
            milky: shadeMilky.milky,
            bgm,
            lab,
            certNumber,
            status,
            location,
            measurements: getCsvValue(rowMap, ['measurements', 'dims'], '7.35 × 7.38 × 4.50 mm'),
            depthPct: parseCsvNumber(getCsvValue(rowMap, ['depthpct', 'depth']), 61.4),
            tablePct: parseCsvNumber(getCsvValue(rowMap, ['tablepct', 'table']), 57),
            crownAngle: parseCsvNumber(getCsvValue(rowMap, ['crownangle']), 34.5),
            crownHeight: parseCsvNumber(getCsvValue(rowMap, ['crownheight']), 15),
            pavilionAngle: parseCsvNumber(getCsvValue(rowMap, ['pavilionangle']), 40.8),
            pavilionDepth: parseCsvNumber(getCsvValue(rowMap, ['paviliondepth']), 43),
            girdle: getCsvValue(rowMap, ['girdle'], 'Medium'),
            culet: getCsvValue(rowMap, ['culet'], 'None'),
            blackInclusion: getCsvValue(rowMap, ['blackinclusion', 'black'], 'None'),
            whiteInclusion: getCsvValue(rowMap, ['whiteinclusion', 'white'], 'None'),
            openInclusion: getCsvValue(rowMap, ['openinclusion', 'open'], 'None'),
            eyeClean,
            rapPct,
            cashPct,
            rapListPrice,
            pricePerCarat,
            totalPrice,
            image: imageLink || (shape.toLowerCase() === 'round' ? ASSETS.roundDiamond : ASSETS.cushionDiamond),
            videoUrl: videoLink || undefined,
            certUrl: certLink || undefined,
            badgeTag,
          };
          addedDiamonds.push(item);
          setDiamonds((prev) => [item, ...prev.filter((d) => d.id !== stockId)]);
          newMasterRows.push({
            id: `am-${stockId}`,
            stockId,
            lab: item.lab,
            source: batchSource,
            supplierName:
              batchSource === 'supplier' ? 'Supplier Feed (CSV)' : 'DDEAL Own Stock',
            title: `${item.carat.toFixed(2)} ct ${item.shape} · ${item.color} · ${item.clarity} · $${item.totalPrice.toLocaleString()}`,
            onMemo: isRowOnMemo,
            memoName: memoName || (isRowOnMemo ? 'On Memo' : undefined),
            customerName: customerName || undefined,
            memoLabel: resolvedRowMemoLabel,
            statusBadge: isRowOnMemo ? 'On Memo' : batchSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
          });
          addedCount += 1;
        } else if (category === 'Gems') {
          const badgeTag = badgeTagRaw || 'CSV Batch';
          const varietyInput = getCsvValue(rowMap, ['variety', 'gem', 'stone'], cols[1] || 'Emerald');
          const variety = varietyInput.trim() || 'Emerald';
          const gemImgMap: Record<string, string> = {
            Emerald: ASSETS.emeraldGem,
            Ruby: ASSETS.rubyGem,
            Sapphire: ASSETS.sapphireGem,
            Paraiba: ASSETS.paraibaGem,
            Tanzanite: ASSETS.sapphireGem,
            Spinel: ASSETS.rubyGem,
          };
          const carat = parseCsvNumber(getCsvValue(rowMap, ['carat', 'weight'], cols[2]), 2.4);
          const totalPrice = Math.round(
            parseCsvNumber(
              getCsvValue(rowMap, ['totalprice', 'basepriceusd', 'priceusd', 'price'], cols[cols.length - 1]),
              14500
            )
          );
          const pricePerCarat = Math.round(
            parseCsvNumber(
              getCsvValue(rowMap, ['pricepercarat', 'priceperct', 'ppc']),
              totalPrice / Math.max(carat, 0.5)
            )
          );
          const item: GemstoneItem = {
            id: stockId,
            stockId,
            variety,
            carat,
            colorTone: getCsvValue(rowMap, ['colortone', 'color', 'hue'], cols[3] || 'Vivid Green'),
            origin: getCsvValue(rowMap, ['origin'], cols[4] || 'Colombian'),
            treatment: getCsvValue(rowMap, ['treatment'], cols[5] || 'Minor Oil'),
            cutShape: getCsvValue(rowMap, ['cutshape', 'shape', 'cut'], 'Oval'),
            measurements: getCsvValue(rowMap, ['measurements', 'dims'], '9.0 × 7.0 × 5.0 mm'),
            transparency: getCsvValue(rowMap, ['transparency', 'clarity'], 'Eye Clean'),
            lab: getCsvValue(rowMap, ['lab'], 'SSEF'),
            certNumber:
              getCsvValue(rowMap, ['certnumber', 'labcert', 'cert', 'reportno']) ||
              `SSEF-${Math.floor(110000 + idx * 77)}`,
            status,
            location,
            pricePerCarat,
            totalPrice,
            image: imageLink || gemImgMap[variety] || ASSETS.emeraldGem,
            videoUrl: videoLink || undefined,
            certUrl: certLink || undefined,
            badgeTag,
          };
          addedGems.push(item);
          setGemstones((prev) => [item, ...prev.filter((g) => g.id !== stockId)]);
          newMasterRows.push({
            id: `am-${stockId}`,
            stockId,
            lab: item.lab,
            source: batchSource,
            supplierName:
              batchSource === 'supplier' ? 'Supplier Feed (CSV)' : 'DDEAL Own Stock',
            title: `${item.carat.toFixed(2)} ct ${item.variety} · ${item.colorTone} · $${item.totalPrice.toLocaleString()}`,
            onMemo: isRowOnMemo,
            memoName: memoName || (isRowOnMemo ? 'On Memo' : undefined),
            customerName: customerName || undefined,
            memoLabel: resolvedRowMemoLabel,
            statusBadge: isRowOnMemo ? 'On Memo' : batchSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
          });
          addedCount += 1;
        } else {
          const badgeTag = badgeTagRaw || 'CSV Batch';
          const catInput = getCsvValue(rowMap, ['category', 'type'], cols[1] || 'Ring').trim();
          const jCategories: string[] = [
            'Ring',
            'Necklace',
            'Earrings',
            'Bracelet',
            'Bangle',
            'Pendant',
            'Other',
          ];
          const jCat =
            jCategories.find((c) => catInput.toLowerCase().includes(c.toLowerCase())) ||
            catInput ||
            'Ring';
          const imgMap: Record<string, string> = {
            Ring: ASSETS.solitaireRing,
            Necklace: ASSETS.necklaceJewellery,
            Earrings: ASSETS.studEarrings,
            Bracelet: ASSETS.tennisBracelet,
            Bangle: ASSETS.bangleJewellery,
            Pendant: ASSETS.emeraldPendant,
            Other: ASSETS.otherJewellery,
          };
          const metal = getCsvValue(rowMap, ['metal', 'purity'], cols[2] || '18K White Gold');
          const totalCarat = parseCsvNumber(
            getCsvValue(rowMap, ['totalcarat', 'carat', 'ctw'], cols[3]),
            2.0
          );
          const totalPrice = Math.round(
            parseCsvNumber(
              getCsvValue(rowMap, ['totalprice', 'basepriceusd', 'priceusd', 'price'], cols[cols.length - 1]),
              6500
            )
          );
          const csvOriginRaw = getCsvValue(rowMap, ['origin', 'diamondorigin', 'stoneorigin'], '');
          const csvOrigin: 'Natural' | 'Lab-Grown' = /lab|cvd|hpht/i.test(
            `${csvOriginRaw} ${cols.join(' ')}`
          )
            ? 'Lab-Grown'
            : 'Natural';
          const item: JewelleryItem = {
            id: stockId,
            stockId,
            category: jCat,
            origin: csvOrigin,
            title: getCsvValue(rowMap, ['title', 'name'], `${metal} ${jCat}`),
            metal,
            settingStyle: getCsvValue(rowMap, ['settingstyle', 'setting'], 'Solitaire'),
            totalCarat,
            centerStone: getCsvValue(rowMap, ['centerstone'], `${totalCarat} ct`),
            sideStones: getCsvValue(rowMap, ['sidestones'], 'F-G VVS'),
            grossWeight: getCsvValue(rowMap, ['grossweight', 'weight'], '5.2 g'),
            sizing: getCsvValue(rowMap, ['sizing', 'size', 'length'], 'Standard'),
            hallmarkLab: getCsvValue(rowMap, ['hallmarklab', 'hallmark', 'lab'], cols[4] || 'IGI'),
            certNumber:
              getCsvValue(rowMap, ['certnumber', 'cert', 'reportno']) ||
              `IGI-${Math.floor(42000000 + idx * 99)}`,
            status,
            location,
            availabilityLabel: getCsvValue(rowMap, ['availabilitylabel', 'availability'], 'In Vault · Ready to Ship'),
            totalPrice,
            image: imageLink || imgMap[jCat] || ASSETS.otherJewellery,
            image2: imageLink2 || undefined,
            image3: imageLink3 || undefined,
            videoUrl: videoLink || undefined,
            certUrl: certLink || undefined,
            badgeTag,
          };
          addedJewellery.push(item);
          setJewellery((prev) => [item, ...prev.filter((j) => j.id !== stockId)]);
          importJewelleryFilterOptions({
            categories: [item.category],
            metals: [item.metal],
            styles: [item.settingStyle],
            labs: item.hallmarkLab
              .split('·')
              .map((s) => s.trim())
              .filter((s) => s && !/^(750|pt950)$/i.test(s)),
            locations: [item.location],
          });
          newMasterRows.push({
            id: `am-${stockId}`,
            stockId,
            lab: item.hallmarkLab,
            source: batchSource,
            supplierName:
              batchSource === 'supplier' ? 'Supplier Feed (CSV)' : 'DDEAL Own Stock',
            title: `${item.title} · $${item.totalPrice.toLocaleString()}`,
            onMemo: isRowOnMemo,
            memoName: memoName || (isRowOnMemo ? 'On Memo' : undefined),
            customerName: customerName || undefined,
            memoLabel: resolvedRowMemoLabel,
            statusBadge: isRowOnMemo ? 'On Memo' : batchSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
          });
          addedCount += 1;
        }
      });
    }

    if (newMasterRows.length > 0) {
      const uploadedIds = new Set(newMasterRows.map((r) => r.stockId));
      setAdminMasterStock((prev) => [
        ...newMasterRows,
        ...prev.filter((r) => !uploadedIds.has(r.stockId)),
      ]);
    }

    if (addedCount === 0) {
      showToast('No valid CSV rows found. Please upload a .csv file using the Sample CSV columns.');
      return { ok: false, addedCount: 0, batchId };
    }

    const batch: StockBatchRecord = {
      id: batchId,
      category,
      summary: `${addedCount} ${category} Lots (${fileName})`,
      timeLabel: 'Just now',
      status: 'Live',
    };
    setStockBatches((prev) => [batch, ...prev]);
    showToast(`Uploaded ${batchId}: ${addedCount} ${category} lots published live`);
    return {
      ok: true,
      addedCount,
      batchId,
      addedDiamonds,
      addedGems,
      addedJewellery,
    };
  };

  const syncMasterStockPrices = (updatedDiamonds: DiamondItem[]) => {
    const byId = new Map(updatedDiamonds.map((d) => [d.stockId, d]));
    setAdminMasterStock((prev) =>
      prev.map((row) => {
        const d = byId.get(row.stockId);
        if (!d) return row;
        return {
          ...row,
          title: `${d.carat.toFixed(2)} ct ${d.shape} · ${d.color} · ${d.clarity} · $${d.totalPrice.toLocaleString()}`,
        };
      })
    );
  };

  const uploadRapaportPdf = async (
    sheetType: RapaportSheetType,
    file: File
  ): Promise<{ ok: boolean; updatedCount: number; parsedCells: number; error?: string }> => {
    try {
      const { entries, parsedCells, parsedBrackets, detectedShape } = await parseRapaportFile(
        file,
        sheetType
      );
      const matchingDiamonds = diamonds.filter(
        (d) =>
          !extractFancyParts(d).isFancy &&
          (sheetType === 'round' ? isRoundShape(d.shape) : !isRoundShape(d.shape))
      );
      const matchingCount = matchingDiamonds.length;
      const naturalCount = matchingDiamonds.filter((d) => d.origin === 'Natural').length;
      const labCount = matchingDiamonds.filter((d) => d.origin === 'Lab-Grown').length;

      const nextMeta: RapaportSheetMeta = {
        sheetType,
        fileName: file.name,
        uploadedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        parsedCells,
        updatedStones: matchingCount,
        parsedBrackets,
        detectedShape,
        entries,
      };

      const nextRound = sheetType === 'round' ? nextMeta : rapaportRoundSheet;
      const nextPear = sheetType === 'pear' ? nextMeta : rapaportPearSheet;

      if (sheetType === 'round') {
        setRapaportRoundSheet(nextMeta);
      } else {
        setRapaportPearSheet(nextMeta);
      }

      const updatedDiamonds = diamonds.map((d) =>
        applyRapaportPriceToDiamond(d, nextRound, nextPear)
      );
      setDiamonds(updatedDiamonds);
      syncMasterStockPrices(updatedDiamonds);

      const label =
        sheetType === 'round' ? 'Round Rapaport PDF' : 'Pear (All Fancy) Rapaport PDF';
      const shapeMismatchNote =
        detectedShape !== 'mixed' && detectedShape !== sheetType
          ? ` (Warning: PDF header detected ${detectedShape.toUpperCase()})`
          : '';
      showToast(
        `${label}: parsed ${parsedCells} cells (${parsedBrackets.length} sizes) · updated ${matchingCount} stones (${naturalCount} Natural, ${labCount} Lab-Grown) in US $${shapeMismatchNote}`
      );
      return { ok: true, updatedCount: matchingCount, parsedCells };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to parse Rapaport PDF';
      showToast(`Rapaport PDF error: ${msg}`);
      return { ok: false, updatedCount: 0, parsedCells: 0, error: msg };
    }
  };

  const reapplyRapaportPricing = (): number => {
    if (!rapaportRoundSheet && !rapaportPearSheet) {
      showToast('Upload Round or Pear Rapaport PDF first');
      return 0;
    }
    let updatedCount = 0;
    let naturalCount = 0;
    let labCount = 0;
    const updatedDiamonds = diamonds.map((d) => {
      if (extractFancyParts(d).isFancy) {
        return applyRapaportPriceToDiamond(d, rapaportRoundSheet, rapaportPearSheet);
      }
      const isRound = isRoundShape(d.shape);
      const sheet = isRound ? rapaportRoundSheet : rapaportPearSheet;
      if (!sheet) return d;
      updatedCount += 1;
      if (d.origin === 'Lab-Grown') {
        labCount += 1;
      } else {
        naturalCount += 1;
      }
      return applyRapaportPriceToDiamond(d, rapaportRoundSheet, rapaportPearSheet);
    });
    setDiamonds(updatedDiamonds);
    syncMasterStockPrices(updatedDiamonds);
    showToast(
      `Recalculated Rapaport US $ pricing on ${updatedCount} stones (${naturalCount} Natural, ${labCount} Lab-Grown)`
    );
    return updatedCount;
  };

  const applyWhiteOriginRapPct = (origin: 'Natural' | 'Lab-Grown', rapPct: number): number => {
    const cleanPct = Number(Math.max(-99.5, Math.min(200, rapPct)).toFixed(2));
    const roundSheet = rapaportRoundSheet || DEFAULT_ROUND_RAPAPORT_SHEET;
    const pearSheet = rapaportPearSheet || DEFAULT_PEAR_RAPAPORT_SHEET;
    let updatedCount = 0;

    const updatedDiamonds = diamonds.map((d) => {
      if (d.origin !== origin || extractFancyParts(d).isFancy) {
        return d;
      }
      updatedCount += 1;
      return applyRapaportPriceToDiamond({ ...d, rapPct: cleanPct }, roundSheet, pearSheet);
    });

    setDiamonds(updatedDiamonds);
    syncMasterStockPrices(updatedDiamonds);
    showToast(
      `Applied ${cleanPct > 0 ? `+${cleanPct}` : cleanPct}% Rap to ${updatedCount} White ${origin} diamond${updatedCount === 1 ? '' : 's'}`
    );
    return updatedCount;
  };

  const updateDiamondRapPct = (diamondId: string, rapPct: number): boolean => {
    const cleanPct = Number(Math.max(-99.5, Math.min(200, rapPct)).toFixed(2));
    const roundSheet = rapaportRoundSheet || DEFAULT_ROUND_RAPAPORT_SHEET;
    const pearSheet = rapaportPearSheet || DEFAULT_PEAR_RAPAPORT_SHEET;
    let updated = false;
    const updatedDiamonds = diamonds.map((d) => {
      if (d.id !== diamondId || extractFancyParts(d).isFancy) {
        return d;
      }
      updated = true;
      return applyRapaportPriceToDiamond({ ...d, rapPct: cleanPct }, roundSheet, pearSheet);
    });
    if (!updated) return false;
    setDiamonds(updatedDiamonds);
    syncMasterStockPrices(updatedDiamonds);
    showToast(`Updated Rap % to ${cleanPct > 0 ? `+${cleanPct}` : cleanPct}%`);
    return true;
  };

  const clearRapaportSheet = (sheetType: RapaportSheetType) => {
    if (sheetType === 'round') {
      setRapaportRoundSheet(null);
      showToast('Cleared Round Rapaport PDF');
    } else {
      setRapaportPearSheet(null);
      showToast('Cleared Pear (Fancy Shapes) Rapaport PDF');
    }
  };

  const resetRapaportDefaults = () => {
    const roundCount = diamonds.filter(
      (d) => !extractFancyParts(d).isFancy && isRoundShape(d.shape)
    ).length;
    const pearCount = diamonds.filter(
      (d) => !extractFancyParts(d).isFancy && !isRoundShape(d.shape)
    ).length;
    const nextRound: RapaportSheetMeta = {
      ...DEFAULT_ROUND_RAPAPORT_SHEET,
      updatedStones: roundCount,
    };
    const nextPear: RapaportSheetMeta = {
      ...DEFAULT_PEAR_RAPAPORT_SHEET,
      updatedStones: pearCount,
    };
    setRapaportRoundSheet(nextRound);
    setRapaportPearSheet(nextPear);
    const updatedDiamonds = diamonds.map((d) =>
      applyRapaportPriceToDiamond(d, nextRound, nextPear)
    );
    setDiamonds(updatedDiamonds);
    syncMasterStockPrices(updatedDiamonds);
    showToast(
      `Loaded Dec 4, 2026 Round (${nextRound.parsedCells} cells) & Pear/All Fancy (${nextPear.parsedCells} cells) Rapaport lists · updated ${roundCount + pearCount} stones`
    );
  };

  const value: AppContextValue = {
    screen,
    navigateTo,
    goBack,
    userRole,
    currentUserId,
    pcSavedAt,
    pcStorageStats,
    pcFolderSupported,
    linkedPcFolderName,
    linkPcFolder,
    loadFromPcFolder,
    unlinkPcFolder,
    exportPcBackup,
    importPcBackup,
    refreshPcStorageStats,
    multiLinkSyncEnabled,
    cloudSyncActive,
    cloudSyncing,
    lastCloudSyncedAt,
    cloudSyncErrorMsg,
    firebaseUserEmail: firebaseUser?.email || null,
    toggleMultiLinkSync,
    forceCloudSyncNow,
    signIn,
    signOut,
    registerKycUser,
    registeredUsers,
    activeAdminUser,
    blockedUserIds,
    removedUserIds,
    approveRegisteredUser,
    toggleBlockUser,
    removeUserAccount,
    addAdminAccount,
    updateAdminProfile,
    updateUserPassword,
    language,
    setLanguage,
    t,
    currency,
    setCurrency,
    diamonds,
    gemstones,
    jewellery,
    selectedDiamondId,
    setSelectedDiamondId,
    selectedGemId,
    setSelectedGemId,
    selectedJewelleryId,
    setSelectedJewelleryId,
    diamondCriteria,
    setDiamondCriteria,
    resetDiamondCriteria,
    gemCriteria,
    setGemCriteria,
    resetGemCriteria,
    jewelleryCriteria,
    setJewelleryCriteria,
    resetJewelleryCriteria,
    jewelleryCustomFilters,
    addJewelleryFilterOption,
    removeJewelleryFilterOption,
    importJewelleryFilterOptions,
    watchlistIds,
    toggleWatchlist,
    activeHolds,
    holdTarget,
    openHoldModal,
    closeHoldModal,
    confirmHold,
    releaseHold,
    approveHold,
    declineHold,
    memos,
    toggleMemoRequest,
    updateMemoStatus,
    convertMemoToOrder,
    offers,
    submitOffer,
    updateOfferStatus,
    acceptCounterOffer,
    orders,
    bagIds,
    toggleBagItem,
    checkoutBag,
    profile,
    updateProfile,
    kycDocs,
    addKycDoc,
    renewKycDoc,
    supplierKycDocs,
    renewSupplierKycDoc,
    blindMode,
    setBlindMode,
    adminMediationOnly,
    setAdminMediationOnly,
    supplierUploadAccess,
    setSupplierUploadAccess,
    supplierFeeds,
    toggleSupplierFeed,
    supplierStock,
    toggleSupplierStockLive,
    removeSupplierStockItem,
    updateSupplierStockPrice,
    uploadSupplierCsv,
    supplierTransactions,
    supplierInvoices,
    submitSupplierInvoice,
    approveSupplierPayout,
    adminMasterStock,
    toggleAdminMasterMemo,
    updateAdminMasterMemo,
    addAllAdminMasterMemo,
    exportAdminStockCsv,
    updateJewelleryItemMedia,
    removeAdminMasterStockRow,
    removeStockItem,
    removeStockItems,
    removeStockBatch,
    chatOpen,
    setChatOpen,
    chatMessages,
    sendChatMessage,
    certPreview,
    setCertPreview,
    toast,
    showToast,
    adminConsoleTab,
    setAdminConsoleTab,
    adminKycTab,
    setAdminKycTab,
    adminMarkupTab,
    setAdminMarkupTab,
    kycApplicants,
    promoteKycApplicantToMarkup,
    rejectKycApplicant,
    removeKycApplicant,
    markupClients,
    selectedMarkupClientId,
    setSelectedMarkupClientId,
    addClientMarkupRule,
    saveClientMarkup,
    removeClientMarkupRule,
    supplierMarkups,
    selectedSupplierMarkupId,
    setSelectedSupplierMarkupId,
    addSupplierMarkupRule,
    saveSupplierMarkup,
    toggleSupplierMarkupActive,
    removeSupplierMarkupRule,
    activeBuyerMarkup,
    applyBuyerPrice,
    getBuyerDiamondPricing,
    stockBatches,
    addSingleStockLot,
    publishCsvBatch,
    rapaportRoundSheet,
    rapaportPearSheet,
    uploadRapaportPdf,
    reapplyRapaportPricing,
    applyWhiteOriginRapPct,
    updateDiamondRapPct,
    clearRapaportSheet,
    resetRapaportDefaults,
    allCustomerAccounts,
    customerFeedPermissions,
    getCustomerFeedPermission,
    updateCustomerFeedPermission,
    resetCustomerFeedPermission,
    activeBuyerFeedPermission,
    getItemFeedSource,
    isItemAllowedForBuyer,
    allSupplierAccounts,
    supplierUploadPermissions,
    getSupplierUploadPermission,
    updateSupplierUploadPermission,
    resetSupplierUploadPermission,
    activeSupplierUploadPermission,
    supplierUploadRequests,
    requestSupplierUploadAccess,
    approveSupplierUploadRequest,
    rejectSupplierUploadRequest,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export { ASSETS };
