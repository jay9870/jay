import {
  AdminMasterStockRow,
  DiamondItem,
  GemstoneItem,
  JewelleryItem,
  KycDocument,
  MemoRecord,
  OfferRecord,
  OrderRecord,
  RegisteredUser,
  SupplierFeedRecord,
  SupplierInvoiceRecord,
  SupplierStockItem,
  SupplierTransactionRecord,
  UserProfile,
} from '../types';

export const ASSETS = {
  logo: '/assets/design/asset_60ef56667b.png',
  roundDiamond: '/assets/design/asset_93c59d4b91.png',
  cushionDiamond: '/assets/design/asset_bc0c4a0aa1.png',
  emeraldGem: '/assets/design/asset_46d25e7877.png',
  sapphireGem: '/assets/design/asset_12ffbd8e13.png',
  rubyGem: '/src/assets/images/burmese_oval_ruby_1796645031317.jpg',
  paraibaGem: '/src/assets/images/paraiba_pear_gem_1796645033311.jpg',
  tanzaniteGem: '/src/assets/images/tanzanite_cushion_gem_1797060012598.jpg',
  spinelGem: '/src/assets/images/pink_spinel_gem_1797060011216.jpg',
  alexandriteGem: '/src/assets/images/alexandrite_oval_gem_1797060012228.jpg',
  aquamarineGem: '/src/assets/images/aquamarine_emerald_gem_1797060011555.jpg',
  tourmalineGem: '/src/assets/images/tourmaline_pink_gem_1797060012224.jpg',
  citrineGem: '/src/assets/images/citrine_golden_gem_1797060012144.jpg',
  solitaireRing: '/src/assets/images/solitaire_diamond_ring_1796645032074.jpg',
  tennisBracelet: '/src/assets/images/diamond_tennis_bracelet_1796645048894.jpg',
  emeraldPendant: '/src/assets/images/emerald_halo_pendant_1796645033205.jpg',
  studEarrings: '/src/assets/images/diamond_stud_earrings_1796645034334.jpg',
  necklaceJewellery: '/src/assets/images/diamond_necklace_studio_1797060351850.jpg',
  bangleJewellery: '/src/assets/images/diamond_bangle_studio_1797060352293.jpg',
  otherJewellery: '/src/assets/images/other_brooch_studio_1797060352619.jpg',
  naturalDiamondStudio: '/src/assets/images/natural_diamond_studio_1797060352558.jpg',
  labGrownDiamondStudio: '/src/assets/images/lab_grown_diamond_studio_1797060353156.jpg',
};

export const INITIAL_DIAMONDS: DiamondItem[] = [];

export const INITIAL_GEMSTONES: GemstoneItem[] = [];

export const INITIAL_JEWELLERY: JewelleryItem[] = [];

export const INITIAL_MEMOS: MemoRecord[] = [];

export const INITIAL_OFFERS: OfferRecord[] = [];

export const INITIAL_ORDERS: OrderRecord[] = [];

export const INITIAL_PROFILE: UserProfile = {
  name: '',
  initials: '',
  tradeId: '',
  accountType: 'Company',
  companyName: '',
  creditLine: 'Standard',
  hubs: '',
  email: '',
  phone: '',
  gst: '',
  pan: '',
  bourseAddress: '',
  defaultQc: 'No BGM · Eye Clean · Certified',
};

export const INITIAL_KYC_DOCS: KycDocument[] = [];

export const INITIAL_INDIVIDUAL_KYC_DOCS: KycDocument[] = [];

export const INITIAL_INDIVIDUAL_PROFILE: UserProfile = {
  name: '',
  initials: '',
  tradeId: '',
  accountType: 'Customer',
  companyName: '',
  idNumber: '',
  cityCountry: '',
  creditLine: 'Individual Escrow',
  hubs: '',
  email: '',
  phone: '',
  gst: '',
  pan: '',
  bourseAddress: '',
  defaultQc: 'No BGM · Eye Clean · Certified',
};

export const INITIAL_SUPPLIER_KYC_DOCS: KycDocument[] = [];

export const DEFAULT_REGISTERED_USERS: RegisteredUser[] = [
  {
    id: 'u-2',
    userId: 'admin',
    accountType: 'Company',
    fullName: 'Rohan Shah',
    companyName: 'Diamond Deal LLC',
    email: 'rohan.shah@ddeal.trade',
    phone: '+91 98200 11420',
    country: 'India · UAE',
    role: 'admin',
    approved: true,
    tradeLicenseNo: 'DXB-DMCC-99104',
    address: '103 Hind Plaza 4B, Gold Souq, Deira, Dubai, UAE',
    deskCode: 'MUM-BKC-DESK-01',
    approvalLimit: '$1,000,000 / Memo',
    hubs: 'Mumbai · Surat · Antwerp',
    adminTitle: 'Super Admin',
    createdAt: '2024-01-10',
  },
];

export const INITIAL_SUPPLIER_FEEDS: SupplierFeedRecord[] = [];

export const INITIAL_SUPPLIER_STOCK: SupplierStockItem[] = [];

export const INITIAL_SUPPLIER_TRANSACTIONS: SupplierTransactionRecord[] = [];

export const INITIAL_SUPPLIER_INVOICES: SupplierInvoiceRecord[] = [];

export const INITIAL_ADMIN_MASTER_STOCK: AdminMasterStockRow[] = [];

