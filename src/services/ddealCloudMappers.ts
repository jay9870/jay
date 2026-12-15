import { DocumentData } from 'firebase/firestore';
import {
  DiamondItem,
  GemstoneItem,
  JewelleryItem,
  RegisteredUser,
} from '../types';
import { canonicalize, clampStr, SyncDiffEntry, toSafeDocId } from './firestoreSync';
import { resolveDiamondShadeMilkyBgm } from '../utils/bgm';

export function diamondToSyncEntry(d: DiamondItem): SyncDiffEntry {
  const docId = toSafeDocId(d.id || d.stockId);
  const docData: Record<string, unknown> = {
    id: docId,
    stockId: clampStr(d.stockId || d.id || 'LOT', 80),
    origin: d.origin === 'Lab-Grown' ? 'Lab-Grown' : 'Natural',
    shape: clampStr(d.shape || 'Round', 60),
    carat: Number.isFinite(d.carat) && d.carat >= 0 ? d.carat : 0,
    color: clampStr(d.color || 'D', 80),
    clarity: clampStr(d.clarity || 'VS1', 30),
    status: d.status === 'Memo' ? 'Memo' : 'Available',
    totalPrice: Number.isFinite(d.totalPrice) && d.totalPrice >= 0 ? d.totalPrice : 0,
    visibility: 'catalog',
  };
  if (d.fancyColor) docData.fancyColor = clampStr(d.fancyColor, 60);
  if (d.fancyIntensity) docData.fancyIntensity = clampStr(d.fancyIntensity, 60);
  if (d.fancyOvertone) docData.fancyOvertone = clampStr(d.fancyOvertone, 60);
  if (d.cut) docData.cut = clampStr(d.cut, 30);
  if (d.polish) docData.polish = clampStr(d.polish, 30);
  if (d.symmetry) docData.symmetry = clampStr(d.symmetry, 30);
  if (d.fluorescence) docData.fluorescence = clampStr(d.fluorescence, 60);
  if (d.shade) docData.shade = clampStr(d.shade, 60);
  if (d.milky) docData.milky = clampStr(d.milky, 60);
  if (typeof d.bgm === 'boolean') docData.bgm = d.bgm;
  if (d.lab) docData.lab = clampStr(d.lab, 40);
  if (d.certNumber) docData.certNumber = clampStr(d.certNumber, 80);
  if (d.location) docData.location = clampStr(d.location, 80);
  if (d.measurements) docData.measurements = clampStr(d.measurements, 100);
  if (Number.isFinite(d.depthPct)) docData.depthPct = d.depthPct;
  if (Number.isFinite(d.tablePct)) docData.tablePct = d.tablePct;
  if (Number.isFinite(d.crownAngle)) docData.crownAngle = d.crownAngle;
  if (Number.isFinite(d.crownHeight)) docData.crownHeight = d.crownHeight;
  if (Number.isFinite(d.pavilionAngle)) docData.pavilionAngle = d.pavilionAngle;
  if (Number.isFinite(d.pavilionDepth)) docData.pavilionDepth = d.pavilionDepth;
  if (d.girdle) docData.girdle = clampStr(d.girdle, 60);
  if (d.culet) docData.culet = clampStr(d.culet, 40);
  if (d.blackInclusion) docData.blackInclusion = clampStr(d.blackInclusion, 60);
  if (d.whiteInclusion) docData.whiteInclusion = clampStr(d.whiteInclusion, 60);
  if (d.openInclusion) docData.openInclusion = clampStr(d.openInclusion, 60);
  if (typeof d.eyeClean === 'boolean') docData.eyeClean = d.eyeClean;
  if (Number.isFinite(d.rapPct)) docData.rapPct = d.rapPct;
  if (Number.isFinite(d.cashPct)) docData.cashPct = d.cashPct;
  if (Number.isFinite(d.rapListPrice)) docData.rapListPrice = d.rapListPrice;
  if (Number.isFinite(d.pricePerCarat)) docData.pricePerCarat = d.pricePerCarat;
  if (d.image) docData.image = clampStr(d.image, 500);
  if (d.videoUrl) docData.videoUrl = clampStr(d.videoUrl, 500);
  if (d.certUrl) docData.certUrl = clampStr(d.certUrl, 500);
  if (d.badgeTag) docData.badgeTag = clampStr(d.badgeTag, 80);

  return { docId, docData, canonical: canonicalize(docData) };
}

export function diamondFromFirestore(docId: string, d: DocumentData): DiamondItem {
  return {
    id: String(d.id || docId),
    stockId: String(d.stockId || d.id || docId),
    origin: d.origin === 'Lab-Grown' ? 'Lab-Grown' : 'Natural',
    shape: String(d.shape || 'Round'),
    carat: Number(d.carat || 0),
    color: String(d.color || 'D'),
    fancyColor: d.fancyColor,
    fancyIntensity: d.fancyIntensity,
    fancyOvertone: d.fancyOvertone,
    clarity: String(d.clarity || 'VS1'),
    cut: String(d.cut || 'EX'),
    polish: String(d.polish || 'EX'),
    symmetry: String(d.symmetry || 'EX'),
    fluorescence: String(d.fluorescence || 'None'),
    shade: resolveDiamondShadeMilkyBgm({ shade: d.shade, milky: d.milky }).shade,
    milky: resolveDiamondShadeMilkyBgm({ shade: d.shade, milky: d.milky }).milky,
    bgm:
      d.shade !== undefined || d.milky !== undefined
        ? resolveDiamondShadeMilkyBgm({ shade: d.shade, milky: d.milky }).bgm
        : Boolean(d.bgm),
    lab: String(d.lab || 'GIA'),
    certNumber: String(d.certNumber || ''),
    status: d.status === 'Memo' ? 'Memo' : 'Available',
    location: String(d.location || ''),
    measurements: String(d.measurements || ''),
    depthPct: Number(d.depthPct || 0),
    tablePct: Number(d.tablePct || 0),
    crownAngle: Number(d.crownAngle || 0),
    crownHeight: Number(d.crownHeight || 0),
    pavilionAngle: Number(d.pavilionAngle || 0),
    pavilionDepth: Number(d.pavilionDepth || 0),
    girdle: String(d.girdle || ''),
    culet: String(d.culet || ''),
    blackInclusion: String(d.blackInclusion || ''),
    whiteInclusion: String(d.whiteInclusion || ''),
    openInclusion: String(d.openInclusion || ''),
    eyeClean: typeof d.eyeClean === 'boolean' ? d.eyeClean : true,
    rapPct: typeof d.rapPct === 'number' ? d.rapPct : undefined,
    cashPct: typeof d.cashPct === 'number' ? d.cashPct : undefined,
    rapListPrice: typeof d.rapListPrice === 'number' ? d.rapListPrice : undefined,
    pricePerCarat: Number(d.pricePerCarat || 0),
    totalPrice: Number(d.totalPrice || 0),
    image: String(d.image || ''),
    videoUrl: d.videoUrl,
    certUrl: d.certUrl,
    badgeTag: d.badgeTag,
  };
}

export function gemToSyncEntry(g: GemstoneItem): SyncDiffEntry {
  const docId = toSafeDocId(g.id || g.stockId);
  const docData: Record<string, unknown> = {
    id: docId,
    stockId: clampStr(g.stockId || g.id || 'GEM', 80),
    variety: clampStr(g.variety || 'Emerald', 80),
    carat: Number.isFinite(g.carat) && g.carat >= 0 ? g.carat : 0,
    status: g.status === 'Memo' ? 'Memo' : 'Available',
    totalPrice: Number.isFinite(g.totalPrice) && g.totalPrice >= 0 ? g.totalPrice : 0,
    visibility: 'catalog',
  };
  if (g.colorTone) docData.colorTone = clampStr(g.colorTone, 80);
  if (g.origin) docData.origin = clampStr(g.origin, 80);
  if (g.treatment) docData.treatment = clampStr(g.treatment, 80);
  if (g.cutShape) docData.cutShape = clampStr(g.cutShape, 80);
  if (g.measurements) docData.measurements = clampStr(g.measurements, 100);
  if (g.transparency) docData.transparency = clampStr(g.transparency, 60);
  if (g.lab) docData.lab = clampStr(g.lab, 40);
  if (g.certNumber) docData.certNumber = clampStr(g.certNumber, 80);
  if (g.location) docData.location = clampStr(g.location, 80);
  if (Number.isFinite(g.pricePerCarat)) docData.pricePerCarat = g.pricePerCarat;
  if (g.image) docData.image = clampStr(g.image, 500);
  if (g.videoUrl) docData.videoUrl = clampStr(g.videoUrl, 500);
  if (g.certUrl) docData.certUrl = clampStr(g.certUrl, 500);
  if (g.badgeTag) docData.badgeTag = clampStr(g.badgeTag, 80);

  return { docId, docData, canonical: canonicalize(docData) };
}

export function gemFromFirestore(docId: string, d: DocumentData): GemstoneItem {
  return {
    id: String(d.id || docId),
    stockId: String(d.stockId || d.id || docId),
    variety: String(d.variety || 'Emerald'),
    carat: Number(d.carat || 0),
    colorTone: String(d.colorTone || ''),
    origin: String(d.origin || ''),
    treatment: String(d.treatment || ''),
    cutShape: String(d.cutShape || ''),
    measurements: String(d.measurements || ''),
    transparency: String(d.transparency || ''),
    lab: String(d.lab || ''),
    certNumber: String(d.certNumber || ''),
    status: d.status === 'Memo' ? 'Memo' : 'Available',
    location: String(d.location || ''),
    pricePerCarat: Number(d.pricePerCarat || 0),
    totalPrice: Number(d.totalPrice || 0),
    image: String(d.image || ''),
    videoUrl: d.videoUrl,
    certUrl: d.certUrl,
    badgeTag: d.badgeTag,
  };
}

export function jewelToSyncEntry(j: JewelleryItem): SyncDiffEntry {
  const docId = toSafeDocId(j.id || j.stockId);
  const docData: Record<string, unknown> = {
    id: docId,
    stockId: clampStr(j.stockId || j.id || 'JEW', 80),
    category: clampStr(j.category || 'Ring', 80),
    title: clampStr(j.title || j.stockId || 'Jewellery', 200),
    status: j.status === 'Memo' ? 'Memo' : 'Available',
    totalPrice: Number.isFinite(j.totalPrice) && j.totalPrice >= 0 ? j.totalPrice : 0,
    visibility: 'catalog',
  };
  if (j.origin === 'Natural' || j.origin === 'Lab-Grown') docData.origin = j.origin;
  if (j.metal) docData.metal = clampStr(j.metal, 80);
  if (j.settingStyle) docData.settingStyle = clampStr(j.settingStyle, 80);
  if (Number.isFinite(j.totalCarat)) docData.totalCarat = j.totalCarat;
  if (j.centerStone) docData.centerStone = clampStr(j.centerStone, 160);
  if (j.sideStones) docData.sideStones = clampStr(j.sideStones, 160);
  if (j.grossWeight) docData.grossWeight = clampStr(j.grossWeight, 60);
  if (j.sizing) docData.sizing = clampStr(j.sizing, 60);
  if (j.hallmarkLab) docData.hallmarkLab = clampStr(j.hallmarkLab, 60);
  if (j.certNumber) docData.certNumber = clampStr(j.certNumber, 80);
  if (j.location) docData.location = clampStr(j.location, 80);
  if (j.availabilityLabel) docData.availabilityLabel = clampStr(j.availabilityLabel, 120);
  if (j.image) docData.image = clampStr(j.image, 500);
  if (j.videoUrl) docData.videoUrl = clampStr(j.videoUrl, 500);
  if (j.certUrl) docData.certUrl = clampStr(j.certUrl, 500);
  if (j.badgeTag) docData.badgeTag = clampStr(j.badgeTag, 80);

  return { docId, docData, canonical: canonicalize(docData) };
}

export function jewelFromFirestore(docId: string, d: DocumentData): JewelleryItem {
  return {
    id: String(d.id || docId),
    stockId: String(d.stockId || d.id || docId),
    category: String(d.category || 'Ring'),
    origin: d.origin === 'Natural' || d.origin === 'Lab-Grown' ? d.origin : undefined,
    title: String(d.title || ''),
    metal: String(d.metal || ''),
    settingStyle: String(d.settingStyle || ''),
    totalCarat: Number(d.totalCarat || 0),
    centerStone: String(d.centerStone || ''),
    sideStones: String(d.sideStones || ''),
    grossWeight: String(d.grossWeight || ''),
    sizing: String(d.sizing || ''),
    hallmarkLab: String(d.hallmarkLab || ''),
    certNumber: String(d.certNumber || ''),
    status: d.status === 'Memo' ? 'Memo' : 'Available',
    location: String(d.location || ''),
    availabilityLabel: String(d.availabilityLabel || ''),
    totalPrice: Number(d.totalPrice || 0),
    image: String(d.image || ''),
    videoUrl: d.videoUrl,
    certUrl: d.certUrl,
    badgeTag: d.badgeTag,
  };
}

export function userToSyncEntry(u: RegisteredUser): SyncDiffEntry {
  const docId = toSafeDocId(u.id || u.userId);
  const cleanEmail = (u.email || '').trim().toLowerCase();
  const docData: Record<string, unknown> = {
    id: docId,
    userId: clampStr(u.userId || docId, 80),
    accountType:
      u.accountType === 'Customer' || u.accountType === 'Supplier' ? u.accountType : 'Company',
    fullName: clampStr(u.fullName || u.userId || '', 140),
    email: clampStr(u.email || '', 160),
    role: u.role === 'admin' || u.role === 'supplier' ? u.role : 'buyer',
    approved: Boolean(u.approved),
  };
  if (u.password !== undefined) docData.password = clampStr(u.password, 120);
  if (u.companyName !== undefined) docData.companyName = clampStr(u.companyName, 160);
  if (u.phone !== undefined) docData.phone = clampStr(u.phone, 40);
  if (u.country !== undefined) docData.country = clampStr(u.country, 80);
  if (typeof u.blocked === 'boolean') docData.blocked = u.blocked;
  if (u.blockedAt !== undefined) docData.blockedAt = clampStr(u.blockedAt, 60);
  if (u.tradeLicenseNo !== undefined) docData.tradeLicenseNo = clampStr(u.tradeLicenseNo, 80);
  if (u.gstNo !== undefined) docData.gstNo = clampStr(u.gstNo, 80);
  if (u.panNo !== undefined) docData.panNo = clampStr(u.panNo, 80);
  if (u.address !== undefined) docData.address = clampStr(u.address, 300);
  if (u.stockCategory !== undefined) docData.stockCategory = clampStr(u.stockCategory, 80);
  if (u.feedMethod !== undefined) docData.feedMethod = clampStr(u.feedMethod, 80);
  if (u.deskCode !== undefined) docData.deskCode = clampStr(u.deskCode, 60);
  if (u.approvalLimit !== undefined) docData.approvalLimit = clampStr(u.approvalLimit, 80);
  if (u.hubs !== undefined) docData.hubs = clampStr(u.hubs, 160);
  if (u.adminTitle !== undefined) docData.adminTitle = clampStr(u.adminTitle, 120);
  if (u.docExpiries !== undefined) docData.docExpiries = u.docExpiries;
  if (u.docFiles !== undefined) docData.docFiles = u.docFiles;
  if (u.createdAt !== undefined) docData.userCreatedAt = clampStr(u.createdAt, 60);

  return {
    docId,
    docData,
    canonical: canonicalize({ ...docData, ownerEmail: cleanEmail || undefined }),
    ownerEmail: cleanEmail || undefined,
  };
}

export function userFromFirestore(docId: string, d: DocumentData): RegisteredUser {
  return {
    id: String(d.id || docId),
    userId: String(d.userId || docId),
    password: typeof d.password === 'string' ? d.password : undefined,
    accountType:
      d.accountType === 'Customer' || d.accountType === 'Supplier' ? d.accountType : 'Company',
    fullName: String(d.fullName || ''),
    companyName: typeof d.companyName === 'string' ? d.companyName : undefined,
    email: String(d.email || ''),
    phone: String(d.phone || ''),
    country: String(d.country || ''),
    role: d.role === 'admin' || d.role === 'supplier' ? d.role : 'buyer',
    approved: Boolean(d.approved),
    blocked: typeof d.blocked === 'boolean' ? d.blocked : undefined,
    blockedAt: typeof d.blockedAt === 'string' ? d.blockedAt : undefined,
    tradeLicenseNo: typeof d.tradeLicenseNo === 'string' ? d.tradeLicenseNo : undefined,
    gstNo: typeof d.gstNo === 'string' ? d.gstNo : undefined,
    panNo: typeof d.panNo === 'string' ? d.panNo : undefined,
    address: typeof d.address === 'string' ? d.address : undefined,
    stockCategory: typeof d.stockCategory === 'string' ? d.stockCategory : undefined,
    feedMethod: typeof d.feedMethod === 'string' ? d.feedMethod : undefined,
    deskCode: typeof d.deskCode === 'string' ? d.deskCode : undefined,
    approvalLimit: typeof d.approvalLimit === 'string' ? d.approvalLimit : undefined,
    hubs: typeof d.hubs === 'string' ? d.hubs : undefined,
    adminTitle: typeof d.adminTitle === 'string' ? d.adminTitle : undefined,
    docExpiries: d.docExpiries && typeof d.docExpiries === 'object' ? d.docExpiries : undefined,
    docFiles: d.docFiles && typeof d.docFiles === 'object' ? d.docFiles : undefined,
    createdAt: String(d.userCreatedAt || ''),
  };
}

export function tradeRecordToSyncEntry<T>(
  rawId: string,
  item: T,
  opts?: { status?: string; ownerEmail?: string }
): SyncDiffEntry {
  const docId = toSafeDocId(rawId);
  const cleanEmail = (opts?.ownerEmail || '').trim().toLowerCase();
  const docData: Record<string, unknown> = {
    id: docId,
    payload: { item },
  };
  if (opts?.status) {
    docData.status = clampStr(opts.status, 60);
  }
  return {
    docId,
    docData,
    canonical: canonicalize({ ...docData, ownerEmail: cleanEmail || undefined }),
    ownerEmail: cleanEmail || undefined,
  };
}

export function tradeRecordFromFirestore<T>(d: DocumentData): T | null {
  if (d && d.payload && typeof d.payload === 'object' && 'item' in d.payload) {
    return d.payload.item as T;
  }
  return null;
}

export function appConfigToSyncEntry(
  configId: string,
  payload: Record<string, unknown>
): SyncDiffEntry {
  const docId = toSafeDocId(configId);
  const docData: Record<string, unknown> = {
    id: docId,
    visibility: 'catalog',
    payload,
  };
  return {
    docId,
    docData,
    canonical: canonicalize(docData),
  };
}
