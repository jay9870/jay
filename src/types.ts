export type ScreenId =
  | 'sign-in'
  | 'kyc-verification'
  | 'contact-us'
  | 'diamond-search-criteria'
  | 'diamond-inventory'
  | 'diamond-detail'
  | 'gems-search-criteria'
  | 'gems-inventory'
  | 'gemstone-detail'
  | 'jewellery-search-criteria'
  | 'jewellery-inventory'
  | 'jewellery-detail'
  | 'memos'
  | 'customer-profile'
  | 'company-settings'
  | 'watchlist'
  | 'bag'
  | 'admin-profile'
  | 'admin-console'
  | 'admin-kyc'
  | 'admin-markup'
  | 'supplier-portal';

export type LanguageCode = 'en' | 'ar' | 'hi' | 'zh';
export type CurrencyCode = 'USD' | 'AED' | 'INR' | 'EUR';
export type PayoutCurrencyCode = 'USD' | 'EUR' | 'AED' | 'INR' | 'GBP';
export type ItemCategory = 'diamond' | 'gem' | 'jewellery';
export type AvailabilityStatus = 'Available' | 'Memo' | 'On Hold' | 'Sold';

export interface DiamondItem {
  id: string; // e.g. 'KGK-88421' or 'DDEAL-88421'
  stockId: string;
  origin: 'Natural' | 'Lab-Grown';
  shape: string;
  carat: number;
  color: string;
  fancyColor?: string;
  fancyIntensity?: string;
  fancyOvertone?: string;
  clarity: string;
  cut: string;
  polish: string;
  symmetry: string;
  fluorescence: string;
  shade: string;
  milky?: string;
  bgm: boolean;
  lab: string;
  certNumber: string;
  status: 'Available' | 'Memo';
  location: string;
  measurements: string;
  depthPct: number;
  tablePct: number;
  crownAngle: number;
  crownHeight: number;
  pavilionAngle: number;
  pavilionDepth: number;
  girdle: string;
  culet: string;
  blackInclusion: string;
  whiteInclusion: string;
  openInclusion: string;
  eyeClean: boolean;
  rapPct?: number;
  cashPct?: number;
  rapListPrice?: number;
  pricePerCarat: number;
  totalPrice: number;
  image: string;
  videoUrl?: string;
  certUrl?: string;
  badgeTag?: string;
}

export interface GemstoneItem {
  id: string;
  stockId: string;
  variety: string;
  carat: number;
  colorTone: string;
  origin: string;
  treatment: string;
  cutShape: string;
  measurements: string;
  transparency: string;
  lab: string;
  certNumber: string;
  status: 'Available' | 'Memo';
  location: string;
  pricePerCarat: number;
  totalPrice: number;
  image: string;
  videoUrl?: string;
  certUrl?: string;
  badgeTag?: string;
}

export interface JewelleryItem {
  id: string;
  stockId: string;
  category: string;
  origin?: 'Natural' | 'Lab-Grown';
  title: string;
  metal: string;
  settingStyle: string;
  totalCarat: number;
  centerStone: string;
  sideStones: string;
  grossWeight: string;
  sizing: string;
  hallmarkLab: string;
  certNumber: string;
  status: 'Available' | 'Memo';
  location: string;
  availabilityLabel: string;
  totalPrice: number;
  image: string;
  image2?: string;
  image3?: string;
  videoUrl?: string;
  certUrl?: string;
  badgeTag?: string;
}

export interface DiamondSearchCriteria {
  origin: 'Natural' | 'Lab-Grown';
  query: string;
  shapes: string[];
  caratFrom: string;
  caratTo: string;
  colorMode: 'white' | 'fancy';
  whiteColors: string[];
  fancyColors: string[];
  fancyIntensity: string[];
  fancyOvertone: string[];
  clarity: string[];
  finishPreset: string[];
  cut: string[];
  polish: string[];
  symmetry: string[];
  fluorescenceIntensity: string[];
  fluorescenceColor: string[];
  milky: string[];
  noBgm: boolean;
  shadeContains: string[];
  locations: string[];
  excludeLocations: boolean;
  certifiedOnly: boolean;
  labs: string[];
  treatment: 'none' | 'only-treated' | 'includes-treated';
  eyeClean: boolean | null;
}

export interface GemSearchCriteria {
  query: string;
  varieties: string[];
  cuts: string[];
  caratFrom: string;
  caratTo: string;
  colors: string[];
  origins: string[];
  treatments: string[];
  labs: string[];
  certifiedOnly: boolean;
  statuses: string[];
}

export interface JewellerySearchCriteria {
  query: string;
  origin: 'All' | 'Natural' | 'Lab-Grown';
  categories: string[];
  metals: string[];
  styles: string[];
  caratFrom: string;
  caratTo: string;
  labs: string[];
  certifiedOnly: boolean;
  statuses: string[];
  locations?: string[];
  priceFrom?: string;
  priceTo?: string;
}

export interface JewelleryCustomFilterOptions {
  categories: string[];
  metals: string[];
  styles: string[];
  labs: string[];
  locations: string[];
}

export interface ActiveHold {
  itemId: string;
  category: ItemCategory;
  stockId: string;
  title: string;
  subtitle: string;
  location: string;
  totalPrice: number;
  duration: string;
  expiresLabel: string;
  createdAt: number;
  status?: 'Pending Review' | 'Approved' | 'Declined';
}

export interface MemoRecord {
  id: string; // e.g. MEM-9041
  itemId: string;
  category: ItemCategory;
  stockId: string;
  title: string;
  subtitle: string;
  location: string;
  totalPrice: number;
  image: string;
  status:
    | 'Dispatched · Mumbai'
    | 'Active · Day 3 of 7'
    | 'Requested'
    | 'Approved'
    | 'Returned'
    | 'Declined'
    | 'Confirmed Purchase';
  dueLabel: string;
  courierLabel: string;
  memoName?: string;
  customerName?: string;
}

export interface OfferRecord {
  id: string;
  itemId: string;
  category: ItemCategory;
  stockId: string;
  title: string;
  subtitle: string;
  listPrice: number;
  offerPrice: number;
  counterPrice?: number;
  rapDeltaLabel?: string;
  status: 'Pending Review' | 'Counter Offer' | 'Accepted' | 'Declined' | 'Withdrawn';
  timestampLabel: string;
}

export interface OrderRecord {
  id: string;
  date: string;
  itemsSummary: string;
  totalPrice: number;
  paymentTerm: string;
  status: 'Delivered · Insured Air' | 'In Transit · Malca-Amit' | 'Processing';
}

export interface ChatMessage {
  id: string;
  sender: 'admin' | 'user';
  senderLabel: string;
  text: string;
  timestamp: string;
}

export type KycExpiryStatus = 'Valid' | 'Expiring Soon' | 'Expired';

export interface KycDocument {
  id: string;
  type: string;
  title: string;
  fileName: string;
  uploadedAt: string;
  status: 'Verified' | 'Pending';
  expiryDate?: string;
  expiryStatus?: KycExpiryStatus;
}

export interface RegisteredUser {
  id: string;
  userId: string;
  password?: string;
  accountType: 'Customer' | 'Company' | 'Supplier';
  fullName: string;
  companyName?: string;
  email: string;
  phone: string;
  country: string;
  role: 'buyer' | 'admin' | 'supplier';
  approved: boolean;
  blocked?: boolean;
  blockedAt?: string;
  tradeLicenseNo?: string;
  gstNo?: string;
  panNo?: string;
  address?: string;
  stockCategory?: string;
  feedMethod?: string;
  deskCode?: string;
  approvalLimit?: string;
  hubs?: string;
  adminTitle?: string;
  docExpiries?: Record<string, string>;
  docFiles?: Record<string, string>;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  initials: string;
  tradeId: string;
  accountType?: 'Customer' | 'Company';
  companyName: string;
  idNumber?: string;
  cityCountry?: string;
  creditLine: string;
  hubs: string;
  email: string;
  phone: string;
  gst: string;
  pan: string;
  bourseAddress: string;
  defaultQc: string;
}

export type KycApplicantStatus = 'Pending' | 'Approved' | 'Rejected';

export interface KycApplicantRecord {
  id: string;
  userId?: string;
  name: string;
  city: string;
  submittedLabel: string;
  gst: string;
  docs: string;
  status: KycApplicantStatus;
}

export interface ClientMarkupRule {
  id: string;
  userId: string;
  name: string;
  accountType?: 'Customer' | 'Company';
  city: string;
  diamonds: number;
  gems: number;
  jewellery: number;
  approved: boolean;
}

export interface SupplierMarkupRule {
  id: string;
  feedId?: string;
  supplierCode: string;
  name: string;
  region: string;
  diamonds: number;
  gems: number;
  jewellery: number;
  active: boolean;
}

export type AdminStockCategory = 'Diamonds' | 'Gems' | 'Jewellery';

export interface StockBatchRecord {
  id: string;
  category: AdminStockCategory;
  summary: string;
  timeLabel: string;
  status: 'Live';
}

export interface SupplierFeedRecord {
  id: string;
  code: string;
  name: string;
  region: string;
  protocol: string;
  markupLabel: string;
  countLabel: string;
  active: boolean;
  ftpUrl: string;
  sftpUrl: string;
  apiUrl: string;
  apiKey: string;
}

export interface CustomerFeedPermission {
  customerKey: string;
  customerName: string;
  userId: string;
  allowOwnStock: boolean;
  allowSupplierStock: boolean;
  allowedFeedIds: string[];
  allowNaturalDiamonds: boolean;
  allowLabGrownDiamonds: boolean;
  allowGems: boolean;
  allowJewellery: boolean;
  showPrice: boolean;
  showRapAndCash: boolean;
  showCertificates: boolean;
  showMedia: boolean;
  showSpecs: boolean;
  showLocation: boolean;
  allowTradeActions: boolean;
}

export interface SupplierUploadPermission {
  supplierKey: string;
  supplierName: string;
  supplierCode: string;
  allowNaturalDiamonds: boolean;
  allowLabGrownDiamonds: boolean;
  allowGems: boolean;
  allowJewellery: boolean;
  allowCsvUpload: boolean;
  allowSingleLot: boolean;
  allowApiFtpSync: boolean;
  allowPriceEdit: boolean;
  allowMediaAndCerts: boolean;
}

export interface SupplierUploadRequest {
  id: string;
  supplierKey: string;
  supplierName: string;
  supplierCode: string;
  requestedNaturalDiamonds: boolean;
  requestedLabGrownDiamonds: boolean;
  requestedGems: boolean;
  requestedJewellery: boolean;
  note: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  createdAtLabel: string;
}

export interface SupplierStockItem {
  id: string;
  stockId: string;
  category: 'diamonds' | 'gems' | 'jewellery';
  lab: string;
  status: 'Available' | 'On Memo' | 'Pending QC';
  live: boolean;
  title: string;
  specs: string;
  totalPrice: number;
  perCaratLabel: string;
  carat?: number;
  pricePerCarat?: number;
  rapListPrice?: number;
  rapPct?: number;
  cashPct?: number;
  certNumber?: string;
  location?: string;
  origin?: string;
  shape?: string;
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
  measurements?: string;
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
  image?: string;
  image2?: string;
  image3?: string;
  videoUrl?: string;
  certUrl?: string;
  badgeTag?: string;
  extraDetails?: Array<{ label: string; value: string }>;
}

export type SupplierTransactionType =
  | 'sale'
  | 'payment'
  | 'return'
  | 'invoice'
  | 'memo'
  | 'hold'
  | 'offer';

export interface SupplierTransactionRecord {
  id: string;
  refCode: string;
  type: SupplierTransactionType;
  typeLabel: string;
  title: string;
  subtitle: string;
  amountLabel: string;
  statusLabel: string;
}

export interface SupplierInvoiceRecord {
  id: string;
  saleRef: string;
  stockId: string;
  stoneTitle: string;
  supplierName: string;
  taxLabel: string;
  fileName: string;
  amountUsd: number;
  currency: PayoutCurrencyCode;
  status: 'Draft' | 'Submitted to Admin' | 'Approved & Paid';
  utrRef?: string;
}

export interface AdminMasterStockRow {
  id: string;
  stockId: string;
  lab: string;
  source: 'own' | 'supplier';
  supplierName: string;
  title: string;
  onMemo: boolean;
  memoLabel: string;
  memoName?: string;
  customerName?: string;
  statusBadge: string;
}

export type RapaportSheetType = 'round' | 'pear';

export interface RapaportGridEntry {
  minCarat: number;
  maxCarat: number;
  color: string;
  clarity: string;
  priceUsdPerCarat: number;
  source?: 'pdf' | 'baseline';
}

export interface RapaportSheetMeta {
  sheetType: RapaportSheetType;
  fileName: string;
  uploadedAt: string;
  parsedCells: number;
  updatedStones: number;
  parsedBrackets?: string[];
  detectedShape?: 'round' | 'pear' | 'mixed';
  entries: RapaportGridEntry[];
}

