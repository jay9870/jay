import React, { createContext, useContext, useEffect, useState } from 'react';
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
  SupplierStockItem,
  SupplierTransactionRecord,
  UserProfile,
} from '../types';
import {
  ASSETS,
  DEFAULT_REGISTERED_USERS,
  INITIAL_ADMIN_MASTER_STOCK,
  INITIAL_DIAMONDS,
  INITIAL_GEMSTONES,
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
  applyRapaportPriceToDiamond,
  isRoundShape,
  lookupRapaportUsdPerCarat,
  parseRapaportFile,
} from '../utils/rapaportParser';
import { extractFancyParts, resolveFancyDiamondColor } from '../utils/fancyColor';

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
  categories: [],
  metals: [],
  styles: [],
  caratFrom: '',
  caratTo: '',
  labs: [],
  certifiedOnly: false,
  statuses: [],
};

export const DEFAULT_CUSTOMER_FEED_PERMISSION_FIELDS: Omit<
  CustomerFeedPermission,
  'customerKey' | 'customerName' | 'userId'
> = {
  allowOwnStock: true,
  allowSupplierStock: true,
  allowedFeedIds: ['feed-niv', 'feed-ant', 'feed-mum', 'feed-sur'],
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
  videoLink?: string;
  certLink?: string;
  location?: string;
  status?: 'Available' | 'Memo';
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
  signIn: (
    userId: string,
    password: string
  ) => { ok: boolean; error?: string; role?: 'buyer' | 'admin' | 'supplier' };
  signOut: () => void;
  registerKycUser: (user: Omit<RegisteredUser, 'id' | 'createdAt' | 'approved' | 'role'>) => { ok: boolean; error?: string };
  registeredUsers: RegisteredUser[];
  approveRegisteredUser: (id: string, approve: boolean) => void;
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
  ) => { addedCount: number; batchId?: string; category?: AdminStockCategory };
  supplierTransactions: SupplierTransactionRecord[];
  supplierInvoices: SupplierInvoiceRecord[];
  submitSupplierInvoice: (
    invoiceId: string,
    fileName: string,
    currency: PayoutCurrencyCode
  ) => void;
  approveSupplierPayout: (invoiceId: string) => void;
  adminMasterStock: AdminMasterStockRow[];
  toggleAdminMasterMemo: (rowId: string) => void;
  addAllAdminMasterMemo: () => void;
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
  kycApplicants: KycApplicantRecord[];
  promoteKycApplicantToMarkup: (applicantId: string) => void;
  rejectKycApplicant: (applicantId: string) => void;
  markupClients: ClientMarkupRule[];
  selectedMarkupClientId: string | null;
  setSelectedMarkupClientId: (id: string | null) => void;
  addClientMarkupRule: (input: {
    userId: string;
    name: string;
    city?: string;
    diamonds: number;
    gems: number;
    jewellery: number;
  }) => { ok: boolean; error?: string };
  saveClientMarkup: (
    clientId: string,
    rules: { diamonds: number; gems: number; jewellery: number }
  ) => void;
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
  applyBuyerPrice: (baseUsd: number, category: ItemCategory) => number;
  getBuyerDiamondPricing: (stone: DiamondItem) => {
    totalPrice: number;
    pricePerCarat: number;
    rapPct?: number;
    rapListPrice: number;
    baseTotalPrice: number;
    basePricePerCarat: number;
    markupPct: number;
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
  clearRapaportSheet: (sheetType: RapaportSheetType) => void;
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
}

const AppContext = createContext<AppContextValue | null>(null);

const INITIAL_HOLDS: ActiveHold[] = [
  {
    itemId: 'DDEAL-84519',
    category: 'diamond',
    stockId: 'DDEAL-84519',
    title: '1.72 ct Pear E VVS2',
    subtitle: 'GIA #6489120411 · Hong Kong',
    location: 'Hong Kong',
    totalPrice: 13932,
    duration: '1 day',
    expiresLabel: 'Expires 14h 20m',
    createdAt: Date.now(),
    status: 'Pending Review',
  },
  {
    itemId: 'DDEAL-G3085',
    category: 'gem',
    stockId: 'DDEAL-G3085',
    title: '3.40 ct Sapphire · Royal Blue',
    subtitle: 'GIA #6428910034 · Mumbai',
    location: 'Mumbai',
    totalPrice: 19720,
    duration: '1 day',
    expiresLabel: 'Expires 22h 05m',
    createdAt: Date.now(),
    status: 'Approved',
  },
];

const INITIAL_CHAT: ChatMessage[] = [
  {
    id: 'msg-1',
    sender: 'admin',
    senderLabel: 'Admin Desk',
    text: 'Hello! Need pricing, GIA verification, or a hold request? Message our trade admin directly.',
    timestamp: 'Just now',
  },
];

const INITIAL_KYC_APPLICANTS: KycApplicantRecord[] = [
  {
    id: 'kyc-solanki',
    name: 'Solanki Fine Jewels',
    city: 'Jaipur, India',
    submittedLabel: 'Submitted 18m ago',
    gst: 'GST: 08AADCS4120E1Z7',
    docs: 'PAN · Trade License',
    status: 'Pending',
  },
  {
    id: 'kyc-aurelia',
    name: 'Aurelia Gems & Co.',
    city: 'Dubai DMCC, UAE',
    submittedLabel: 'Submitted 1h ago',
    gst: 'TRN: 100492817200003',
    docs: 'DMCC License · Passport',
    status: 'Pending',
  },
  {
    id: 'kyc-deccan',
    name: 'Deccan Diamond Corp.',
    city: 'Mumbai BDB, India',
    submittedLabel: 'Submitted 3h ago',
    gst: 'GST: 27AAACD9081B1Z2',
    docs: 'BDB Pass · GST Cert',
    status: 'Pending',
  },
  {
    id: 'kyc-kapadia',
    userId: 'DDEAL-TRD-4092',
    name: 'Kapadia Jewels Pvt. Ltd.',
    city: 'Mumbai, India',
    submittedLabel: 'Verified · Approved',
    gst: 'GST: 27AABCK8841M1Z5',
    docs: 'KYC Complete',
    status: 'Approved',
  },
];

const INITIAL_MARKUP_CLIENTS: ClientMarkupRule[] = [
  {
    id: 'c1',
    userId: 'AK4092',
    name: 'Kapadia Jewels Pvt. Ltd.',
    city: 'Mumbai',
    diamonds: 2.5,
    gems: 4.0,
    jewellery: 5.5,
    approved: true,
  },
  {
    id: 'c2',
    userId: 'DDEAL-TRD-4180',
    name: 'Mehta & Sons Antwerp',
    city: 'Antwerp',
    diamonds: 1.5,
    gems: 3.0,
    jewellery: 4.0,
    approved: true,
  },
  {
    id: 'c3',
    userId: 'DDEAL-TRD-4215',
    name: 'Zaveri Heritage House',
    city: 'Dubai',
    diamonds: 3.0,
    gems: 5.0,
    jewellery: 6.0,
    approved: false,
  },
];

const INITIAL_STOCK_BATCHES: StockBatchRecord[] = [
  {
    id: 'BATCH-2409',
    category: 'Diamonds',
    summary: '48 Natural Round Lots',
    timeLabel: '14m ago',
    status: 'Live',
  },
  {
    id: 'BATCH-2408',
    category: 'Gems',
    summary: '12 Burmese Ruby Lots',
    timeLabel: '2h ago',
    status: 'Live',
  },
  {
    id: 'BATCH-2407',
    category: 'Jewellery',
    summary: '9 Tennis Bracelets',
    timeLabel: 'Yesterday',
    status: 'Live',
  },
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [screen, setScreen] = useState<ScreenId>('sign-in');
  const [history, setHistory] = useState<ScreenId[]>(['sign-in']);
  const [userRole, setUserRole] = useState<'buyer' | 'admin' | 'supplier' | null>(null);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_registered_users');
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

  const [currency, setCurrency] = useState<CurrencyCode>('USD');

  const [diamonds, setDiamonds] = useState<DiamondItem[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_diamonds_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_DIAMONDS;
  });
  const [gemstones, setGemstones] = useState<GemstoneItem[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_gemstones_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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
  const [kycApplicants, setKycApplicants] = useState<KycApplicantRecord[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_kyc_applicants');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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
  const [stockBatches, setStockBatches] = useState<StockBatchRecord[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_stock_batches_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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

  const [selectedDiamondId, setSelectedDiamondId] = useState<string>('KGK-88421');
  const [selectedGemId, setSelectedGemId] = useState<string>('DDEAL-G1042');
  const [selectedJewelleryId, setSelectedJewelleryId] = useState<string>('DDEAL-J5012');

  const [diamondCriteria, setDiamondCriteria] = useState<DiamondSearchCriteria>(DEFAULT_DIAMOND_CRITERIA);
  const [gemCriteria, setGemCriteria] = useState<GemSearchCriteria>(DEFAULT_GEM_CRITERIA);
  const [jewelleryCriteria, setJewelleryCriteria] = useState<JewellerySearchCriteria>(DEFAULT_JEWELLERY_CRITERIA);

  const [watchlistIds, setWatchlistIds] = useState<string[]>(['KGK-91044', 'DDEAL-G2190', 'DDEAL-J5188']);
  const [activeHolds, setActiveHolds] = useState<ActiveHold[]>(INITIAL_HOLDS);
  const [holdTarget, setHoldTarget] = useState<HoldTarget | null>(null);
  const [memos, setMemos] = useState<MemoRecord[]>(INITIAL_MEMOS);
  const [offers, setOffers] = useState<OfferRecord[]>(INITIAL_OFFERS);
  const [orders, setOrders] = useState<OrderRecord[]>(INITIAL_ORDERS);
  const [bagIds, setBagIds] = useState<string[]>(['KGK-65118']);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [kycDocs, setKycDocs] = useState<KycDocument[]>(INITIAL_KYC_DOCS);
  const [supplierKycDocs, setSupplierKycDocs] = useState<KycDocument[]>(INITIAL_SUPPLIER_KYC_DOCS);
  const [blindMode, setBlindMode] = useState<boolean>(true);
  const [adminMediationOnly, setAdminMediationOnly] = useState<boolean>(true);
  const [supplierUploadAccess, setSupplierUploadAccess] = useState<'diamonds' | 'all'>('diamonds');
  const [supplierFeeds, setSupplierFeeds] = useState<SupplierFeedRecord[]>(INITIAL_SUPPLIER_FEEDS);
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

  const [supplierStock, setSupplierStock] = useState<SupplierStockItem[]>(INITIAL_SUPPLIER_STOCK);
  const [supplierTransactions, setSupplierTransactions] = useState<SupplierTransactionRecord[]>(
    INITIAL_SUPPLIER_TRANSACTIONS
  );
  const [supplierInvoices, setSupplierInvoices] = useState<SupplierInvoiceRecord[]>(
    INITIAL_SUPPLIER_INVOICES
  );
  const [adminMasterStock, setAdminMasterStock] = useState<AdminMasterStockRow[]>(() => {
    try {
      const saved = localStorage.getItem('ddeal_admin_master_stock_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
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

  const [rapaportRoundSheet, setRapaportRoundSheet] = useState<RapaportSheetMeta | null>(() => {
    try {
      const saved = localStorage.getItem('ddeal_rapaport_round_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  const [rapaportPearSheet, setRapaportPearSheet] = useState<RapaportSheetMeta | null>(() => {
    try {
      const saved = localStorage.getItem('ddeal_rapaport_pear_v1');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      if (rapaportPearSheet) {
        localStorage.setItem('ddeal_rapaport_pear_v1', JSON.stringify(rapaportPearSheet));
      } else {
        localStorage.removeItem('ddeal_rapaport_pear_v1');
      }
    } catch {
      // ignore
    }
  }, [rapaportPearSheet]);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT);
  const [certPreview, setCertPreview] = useState<CertPreviewTarget | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
  };

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const navigateTo = (next: ScreenId) => {
    setScreen(next);
    setHistory((prev) => (prev[prev.length - 1] === next ? prev : [...prev, next]));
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

    if (matched) {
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
      setUserRole(matched.role);
      setCurrentUserId(matched.userId);
      if (matched.role === 'buyer') {
        const initials = matched.fullName
          .split(' ')
          .map((p) => p[0])
          .join('')
          .slice(0, 2)
          .toUpperCase();
        const isCustomer = matched.accountType === 'Customer';
        setProfile((prev) => ({
          ...prev,
          tradeId: matched.userId,
          accountType: isCustomer ? 'Customer' : 'Company',
          name: matched.fullName,
          initials: initials || 'AK',
          companyName: matched.companyName || (isCustomer ? 'Individual Buyer' : prev.companyName),
          email: matched.email,
          phone: matched.phone,
          gst: matched.gstNo || matched.tradeLicenseNo || (isCustomer ? 'Individual KYC' : prev.gst),
          pan: matched.panNo || (isCustomer ? '—' : prev.pan),
          bourseAddress: matched.address || matched.country || prev.bourseAddress,
        }));
      }
      if (matched.role === 'admin') {
        navigateTo('admin-profile');
      } else if (matched.role === 'supplier') {
        navigateTo('supplier-portal');
      } else {
        navigateTo('diamond-search-criteria');
      }
      return { ok: true, role: matched.role };
    }

    if (lower === 'admin') {
      setUserRole('admin');
      setCurrentUserId('admin');
      navigateTo('admin-profile');
      return { ok: true, role: 'admin' };
    }

    if (lower === 'supplier' || lower === 'sup-mum-02') {
      setUserRole('supplier');
      setCurrentUserId('SUP-MUM-02');
      navigateTo('supplier-portal');
      return { ok: true, role: 'supplier' };
    }

    // Allow trade buyer demo login (both Customer and Company share Buyer profile & same ID)
    setUserRole('buyer');
    setCurrentUserId(id);
    setProfile((prev) => ({
      ...prev,
      tradeId: id,
      accountType: lower === 'customer' ? 'Customer' : 'Company',
    }));
    navigateTo('diamond-search-criteria');
    return { ok: true, role: 'buyer' };
  };

  const signOut = () => {
    setUserRole(null);
    setCurrentUserId(null);
    setHistory(['sign-in']);
    setScreen('sign-in');
  };

  const registerKycUser = (data: Omit<RegisteredUser, 'id' | 'createdAt' | 'approved' | 'role'>) => {
    const exists = registeredUsers.some(
      (u) => u.userId.toLowerCase() === data.userId.trim().toLowerCase()
    );
    if (exists) {
      return { ok: false, error: 'This User ID is already registered. Please choose another.' };
    }
    const role: RegisteredUser['role'] = data.accountType === 'Supplier' ? 'supplier' : 'buyer';
    const newUser: RegisteredUser = {
      ...data,
      id: `u-${Date.now()}`,
      role,
      approved: false,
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

  const approveRegisteredUser = (id: string, approve: boolean) => {
    const targetUser = registeredUsers.find((u) => u.id === id);
    setRegisteredUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, approved: approve } : u))
    );
    if (approve && targetUser && targetUser.role === 'buyer') {
      setMarkupClients((prev) => {
        const exists = prev.some(
          (c) =>
            c.userId.toLowerCase() === targetUser.userId.toLowerCase() ||
            c.name.toLowerCase() === (targetUser.companyName || targetUser.fullName).toLowerCase()
        );
        if (exists) {
          return prev.map((c) =>
            c.userId.toLowerCase() === targetUser.userId.toLowerCase()
              ? { ...c, approved: true }
              : c
          );
        }
        return [
          {
            id: `c-${Date.now()}`,
            userId: targetUser.userId,
            name: targetUser.companyName || targetUser.fullName,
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
    showToast(approve ? 'Trade account approved' : 'Trade account paused');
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
      categories: [],
      metals: [],
      styles: [],
      caratFrom: '',
      caratTo: '',
      labs: [],
      certifiedOnly: false,
      statuses: [],
    });
    showToast('Jewellery filters cleared');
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
    const newMemo: MemoRecord = {
      id: `MEM-${Math.floor(9055 + Math.random() * 900)}`,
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
          totalPrice: applyBuyerPrice(g.totalPrice, 'gem'),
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
          totalPrice: applyBuyerPrice(j.totalPrice, 'jewellery'),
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
      const created: MemoRecord[] = items.map((i, idx) => ({
        id: `MEM-${Math.floor(9100 + Math.random() * 800) + idx}`,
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
      }));
      setMemos((prev) => [...created, ...prev]);
      setBagIds([]);
      showToast(`${created.length} memo request(s) submitted`);
      navigateTo('memos');
    }
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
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
    setSupplierFeeds((prev) =>
      prev.map((f) => (f.id === feedId ? { ...f, active: !f.active } : f))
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
    let targetCategory: AdminStockCategory = category || 'Diamonds';
    if (!category && csvText && supplierUploadAccess === 'all') {
      const firstLine = (csvText.split(/\r?\n/)[0] || '').toLowerCase();
      const fileLower = fileName.toLowerCase();
      if (/variety|colortone|cutshape/.test(firstLine) || fileLower.includes('gem')) {
        targetCategory = 'Gems';
      } else if (/hallmark|settingstyle|metal/.test(firstLine) || fileLower.includes('jewel')) {
        targetCategory = 'Jewellery';
      }
    } else if (supplierUploadAccess === 'diamonds') {
      targetCategory = 'Diamonds';
    }

    const res = publishCsvBatch(targetCategory, fileName, csvText, {
      ...options,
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

  const toggleAdminMasterMemo = (rowId: string) => {
    setAdminMasterStock((prev) =>
      prev.map((r) => {
        if (r.id !== rowId) return r;
        const nextMemo = !r.onMemo;
        return {
          ...r,
          onMemo: nextMemo,
          memoLabel: nextMemo ? `MEM-${Math.floor(9050 + Math.random() * 40)} · Admin` : 'None (In Stock)',
          statusBadge: nextMemo ? 'On Memo' : r.source === 'own' ? 'Own Stock' : 'Approved',
        };
      })
    );
  };

  const addAllAdminMasterMemo = () => {
    setAdminMasterStock((prev) =>
      prev.map((r) => ({
        ...r,
        onMemo: true,
        memoLabel: r.onMemo ? r.memoLabel : `MEM-${Math.floor(9060 + Math.random() * 30)} · Admin`,
        statusBadge: 'On Memo',
      }))
    );
    showToast('All listed stones added to Admin Memo');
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
      const newClient: ClientMarkupRule = {
        id: newClientId,
        userId: generatedUserId,
        name: applicant.name,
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

  const addClientMarkupRule = (input: {
    userId: string;
    name: string;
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

    if (existing) {
      setMarkupClients((prev) =>
        prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                userId: cleanUserId,
                name: cleanName,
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

  const matchedMarkupClient = (() => {
    const uid = (currentUserId || '').trim().toLowerCase();
    const pid = (profile.tradeId || '').trim().toLowerCase();
    const pCompany = (profile.companyName || '').trim().toLowerCase();
    const pName = (profile.name || '').trim().toLowerCase();
    const kapadiaDemoIds = new Set(['ak4092', 'ddeal-trd-4092', 'customer', 'company']);

    const findMatch = (pool: ClientMarkupRule[]) =>
      pool.find((c) => {
        const cid = c.userId.trim().toLowerCase();
        return (uid && cid === uid) || (pid && cid === pid);
      }) ||
      pool.find((c) => {
        const cname = c.name.trim().toLowerCase();
        return (pCompany && cname === pCompany) || (pName && cname === pName);
      }) ||
      (kapadiaDemoIds.has(uid) || kapadiaDemoIds.has(pid)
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

  const activeBuyerFeedPermission: CustomerFeedPermission = (() => {
    if (userRole !== 'buyer') {
      return {
        customerKey: 'staff',
        customerName: profile.companyName,
        userId: currentUserId || 'staff',
        ...DEFAULT_CUSTOMER_FEED_PERMISSION_FIELDS,
      };
    }
    const uid = matchedMarkupClient?.userId || currentUserId || profile.tradeId || 'AK4092';
    const cname = matchedMarkupClient?.name || profile.companyName || profile.name;
    return getCustomerFeedPermission(uid, cname);
  })();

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

  const isItemAllowedForBuyer = (params: {
    category: ItemCategory;
    stockId: string;
    origin?: 'Natural' | 'Lab-Grown';
    location?: string;
    badgeTag?: string;
  }): boolean => {
    if (userRole !== 'buyer') return true;
    const perm = activeBuyerFeedPermission;
    if (params.category === 'diamond') {
      if (params.origin === 'Lab-Grown' && !perm.allowLabGrownDiamonds) return false;
      if (params.origin !== 'Lab-Grown' && !perm.allowNaturalDiamonds) return false;
    } else if (params.category === 'gem') {
      if (!perm.allowGems) return false;
    } else if (params.category === 'jewellery') {
      if (!perm.allowJewellery) return false;
    }

    const src = getItemFeedSource(params.stockId, params.location, params.badgeTag);
    if (src.source === 'own') {
      return perm.allowOwnStock;
    }
    if (!perm.allowSupplierStock) return false;
    if (src.feedId && !perm.allowedFeedIds.includes(src.feedId)) return false;
    return true;
  };

  const applyBuyerPrice = (baseUsd: number, category: ItemCategory): number => {
    if (userRole !== 'buyer') return baseUsd;
    const pct =
      category === 'diamond'
        ? activeBuyerMarkup.diamonds
        : category === 'gem'
          ? activeBuyerMarkup.gems
          : activeBuyerMarkup.jewellery;
    if (!pct) return baseUsd;
    return Math.max(1, Math.round(baseUsd * (1 + pct / 100)));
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
    const markupPct = userRole === 'buyer' ? activeBuyerMarkup.diamonds : 0;
    if (!markupPct) {
      return {
        totalPrice: stone.totalPrice,
        pricePerCarat: stone.pricePerCarat,
        rapPct: isFancy ? undefined : stone.rapPct,
        rapListPrice,
        baseTotalPrice: stone.totalPrice,
        basePricePerCarat: stone.pricePerCarat,
        markupPct: 0,
      };
    }
    const factor = 1 + markupPct / 100;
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
    const cleanVideo = input.videoLink?.trim() || undefined;
    const cleanCertUrl = input.certLink?.trim() || undefined;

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
        /(Round|Oval|Princess|Emerald|Cushion|Pear|Marquise|Radiant|Asscher|Heart|Baguette)/i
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
        shade: input.shade?.trim() || 'None',
        bgm: input.bgm ?? false,
        lab: input.lab?.trim() || (isLab ? 'IGI' : 'GIA'),
        certNumber: cleanCert || `${Math.floor(6400000000 + Math.random() * 90000000)}`,
        status: input.status || 'Available',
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
        supplierName: lotSource === 'supplier' ? 'Mehta Sightholders' : 'DDEAL Own Stock',
        title: `${newDiamond.carat.toFixed(2)} ct ${newDiamond.shape} · ${newDiamond.color} · ${newDiamond.clarity} · $${newDiamond.totalPrice.toLocaleString()}`,
        onMemo: newDiamond.status === 'Memo',
        memoLabel: newDiamond.status === 'Memo' ? 'On Memo' : 'None (In Stock)',
        statusBadge: lotSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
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
        status: input.status || 'Available',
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
        supplierName: lotSource === 'supplier' ? 'Mehta Sightholders' : 'DDEAL Own Stock',
        title: `${newGem.carat.toFixed(2)} ct ${newGem.variety} · ${newGem.colorTone} · $${newGem.totalPrice.toLocaleString()}`,
        onMemo: newGem.status === 'Memo',
        memoLabel: newGem.status === 'Memo' ? 'On Memo' : 'None (In Stock)',
        statusBadge: lotSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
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
      ];
      const matchedCat =
        input.jewelleryCategory ||
        categories.find((c) => cleanSpec.toLowerCase().includes(c.toLowerCase())) ||
        'Bracelet';
      const imgMap: Record<JewelleryItem['category'], string> = {
        Ring: ASSETS.solitaireRing,
        Necklace: ASSETS.emeraldPendant,
        Earrings: ASSETS.studEarrings,
        Bracelet: ASSETS.tennisBracelet,
        Bangle: ASSETS.tennisBracelet,
        Pendant: ASSETS.emeraldPendant,
      };
      const newJewellery: JewelleryItem = {
        id: cleanId,
        stockId: cleanId,
        category: matchedCat,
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
        status: input.status || 'Available',
        location: input.location?.trim() || 'Mumbai',
        availabilityLabel: input.availabilityLabel?.trim() || 'In Vault · Ready to Ship',
        totalPrice: Math.round(price),
        image: cleanImage || imgMap[matchedCat],
        videoUrl: cleanVideo,
        certUrl: cleanCertUrl,
        badgeTag: input.badgeTag?.trim() || 'New Upload',
      };
      setJewellery((prev) => [newJewellery, ...prev.filter((j) => j.id !== cleanId)]);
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
        supplierName: lotSource === 'supplier' ? 'Mehta Sightholders' : 'DDEAL Own Stock',
        title: `${newJewellery.title} · $${newJewellery.totalPrice.toLocaleString()}`,
        onMemo: newJewellery.status === 'Memo',
        memoLabel: newJewellery.status === 'Memo' ? 'On Memo' : 'None (In Stock)',
        statusBadge: lotSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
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
        const imageLink = getCsvValue(rowMap, ['imagelink', 'image', 'imageurl', 'photolink', 'img']);
        const videoLink = getCsvValue(rowMap, ['videolink', 'video', 'videourl', '360link', '360url']);
        const certLink = getCsvValue(rowMap, ['certlink', 'certurl', 'certificatelink', 'certificateurl', 'pdflink']);
        const location = getCsvValue(rowMap, ['location', 'vault', 'city'], 'Mumbai');
        const statusRaw = getCsvValue(rowMap, ['status'], 'Available');
        const status: 'Available' | 'Memo' = statusRaw.toLowerCase().includes('memo')
          ? 'Memo'
          : 'Available';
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
          const shade = getCsvValue(rowMap, ['shade'], 'None');
          const bgm = parseCsvBool(getCsvValue(rowMap, ['bgm']), false);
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
            shade,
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
              batchSource === 'supplier' ? 'Mehta Sightholders (CSV)' : 'DDEAL Own Stock',
            title: `${item.carat.toFixed(2)} ct ${item.shape} · ${item.color} · ${item.clarity} · $${item.totalPrice.toLocaleString()}`,
            onMemo: item.status === 'Memo',
            memoLabel: item.status === 'Memo' ? 'On Memo' : 'None (In Stock)',
            statusBadge: batchSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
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
              batchSource === 'supplier' ? 'Mehta Sightholders (CSV)' : 'DDEAL Own Stock',
            title: `${item.carat.toFixed(2)} ct ${item.variety} · ${item.colorTone} · $${item.totalPrice.toLocaleString()}`,
            onMemo: item.status === 'Memo',
            memoLabel: item.status === 'Memo' ? 'On Memo' : 'None (In Stock)',
            statusBadge: batchSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
          });
          addedCount += 1;
        } else {
          const badgeTag = badgeTagRaw || 'CSV Batch';
          const catInput = getCsvValue(rowMap, ['category', 'type'], cols[1] || 'Ring');
          const jCategories: JewelleryItem['category'][] = [
            'Ring',
            'Necklace',
            'Earrings',
            'Bracelet',
            'Bangle',
            'Pendant',
          ];
          const jCat =
            jCategories.find((c) => catInput.toLowerCase().includes(c.toLowerCase())) || 'Ring';
          const imgMap: Record<JewelleryItem['category'], string> = {
            Ring: ASSETS.solitaireRing,
            Necklace: ASSETS.emeraldPendant,
            Earrings: ASSETS.studEarrings,
            Bracelet: ASSETS.tennisBracelet,
            Bangle: ASSETS.tennisBracelet,
            Pendant: ASSETS.emeraldPendant,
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
          const item: JewelleryItem = {
            id: stockId,
            stockId,
            category: jCat,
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
            image: imageLink || imgMap[jCat],
            videoUrl: videoLink || undefined,
            certUrl: certLink || undefined,
            badgeTag,
          };
          addedJewellery.push(item);
          setJewellery((prev) => [item, ...prev.filter((j) => j.id !== stockId)]);
          newMasterRows.push({
            id: `am-${stockId}`,
            stockId,
            lab: item.hallmarkLab,
            source: batchSource,
            supplierName:
              batchSource === 'supplier' ? 'Mehta Sightholders (CSV)' : 'DDEAL Own Stock',
            title: `${item.title} · $${item.totalPrice.toLocaleString()}`,
            onMemo: item.status === 'Memo',
            memoLabel: item.status === 'Memo' ? 'On Memo' : 'None (In Stock)',
            statusBadge: batchSource === 'supplier' ? 'Supplier Feed' : 'Own Stock',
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

  const clearRapaportSheet = (sheetType: RapaportSheetType) => {
    if (sheetType === 'round') {
      setRapaportRoundSheet(null);
      showToast('Cleared Round Rapaport PDF');
    } else {
      setRapaportPearSheet(null);
      showToast('Cleared Pear (Fancy Shapes) Rapaport PDF');
    }
  };

  const value: AppContextValue = {
    screen,
    navigateTo,
    goBack,
    userRole,
    currentUserId,
    signIn,
    signOut,
    registerKycUser,
    registeredUsers,
    approveRegisteredUser,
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
    updateSupplierStockPrice,
    uploadSupplierCsv,
    supplierTransactions,
    supplierInvoices,
    submitSupplierInvoice,
    approveSupplierPayout,
    adminMasterStock,
    toggleAdminMasterMemo,
    addAllAdminMasterMemo,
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
    kycApplicants,
    promoteKycApplicantToMarkup,
    rejectKycApplicant,
    markupClients,
    selectedMarkupClientId,
    setSelectedMarkupClientId,
    addClientMarkupRule,
    saveClientMarkup,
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
    clearRapaportSheet,
    allCustomerAccounts,
    customerFeedPermissions,
    getCustomerFeedPermission,
    updateCustomerFeedPermission,
    resetCustomerFeedPermission,
    activeBuyerFeedPermission,
    getItemFeedSource,
    isItemAllowedForBuyer,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

export { ASSETS };
