import React, { useEffect, useMemo, useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { ASSETS, useApp } from '../context/AppContext';
import {
  AdminStockCategory,
  PayoutCurrencyCode,
  SupplierStockItem,
  SupplierTransactionType,
} from '../types';
import { getDirectCertUrl } from '../utils/certUrl';
import { readSpreadsheetAsCsvText } from '../utils/excelParser';
import { isRoundShape, lookupRapaportUsdPerCarat } from '../utils/rapaportParser';
import {
  extractFancyParts,
  FANCY_INTENSITY_OPTIONS,
  FANCY_MAIN_COLOR_OPTIONS,
  FANCY_OVERTONE_OPTIONS,
  resolveFancyDiamondColor,
} from '../utils/fancyColor';
import {
  DIAMOND_MILKY_OPTIONS,
  DIAMOND_SHADE_OPTIONS,
  resolveDiamondShadeMilkyBgm,
} from '../utils/bgm';

type SupplierTab = 'portal' | 'upload' | 'stock' | 'payout';
type UploadMethod = 'csv' | 'ftp' | 'sftp' | 'api';
type StockCatFilter = 'all' | 'diamonds' | 'gems' | 'jewellery';
type StockStatusFilter = 'all' | 'Available' | 'On Memo' | 'Pending QC';

const SUPPLIER_CSV_TEMPLATES: Record<
  AdminStockCategory,
  { fileName: string; headers: string; sample: string; note: string }
> = {
  Diamonds: {
    fileName: 'ddeal_supplier_diamonds_full_template.csv',
    headers:
      'StockID,Origin,Shape,Carat,Color,FancyColor,FancyIntensity,FancyOvertone,Clarity,Cut,Polish,Symmetry,Fluorescence,Shade,Milky,BGM,Lab,CertNumber,Status,Location,Measurements,DepthPct,TablePct,CrownAngle,CrownHeight,PavilionAngle,PavilionDepth,Girdle,Culet,BlackInclusion,WhiteInclusion,OpenInclusion,EyeClean,RapPct,CashPct,PricePerCarat,TotalPrice,ImageLink,VideoLink,CertLink,BadgeTag',
    sample:
      'SUP-88901,Natural,Round,1.55,D,,,,VVS1,EX,EX,EX,None,None,None,No,GIA,6492018999,Available,Mumbai,7.41 x 7.44 x 4.58 mm,61.6,57,34.5,15.0,40.8,43.0,Medium,None,None,None,None,Yes,-25,-2,8160,12650,https://cdn.ddeal.com/SUP-88901.jpg,https://cdn.ddeal.com/360/SUP-88901.mp4,https://www.gia.edu/report-check?reportno=6492018999,Supplier Stock\n' +
      'SUP-88902,Natural,Radiant,2.10,Fancy Intense Orangy Yellow,Yellow,Intense,Orangy,VS1,EX,EX,EX,Faint,None,None,No,GIA,6492019002,Available,Mumbai,8.35 x 6.42 x 4.38 mm,68.2,63,34.4,14.2,40.9,43.3,Medium,None,None,None,None,Yes,,-2,14500,30450,https://cdn.ddeal.com/SUP-88902.jpg,https://cdn.ddeal.com/360/SUP-88902.mp4,https://www.gia.edu/report-check?reportno=6492019002,Fancy Yellow',
    note: 'Includes Shade & Milky columns (Shade=None & Milky=None auto-sets No BGM; any other value marks BGM). White diamonds use RapPct or PricePerCarat; Fancy Color stones calculate from PricePerCarat.',
  },
  Gems: {
    fileName: 'ddeal_supplier_gems_full_template.csv',
    headers:
      'StockID,Variety,Carat,ColorTone,Origin,Treatment,CutShape,Measurements,Transparency,Lab,CertNumber,Status,Location,PricePerCarat,TotalPrice,ImageLink,VideoLink,CertLink,BadgeTag',
    sample:
      'SUP-G2042,Emerald,2.85,Vivid Muzo Green,Colombian,Minor Oil,Octagonal Step,9.4 x 7.2 x 5.3 mm,Eye Clean,SSEF,112948,Available,Mumbai,6386,18200,https://cdn.ddeal.com/SUP-G2042.jpg,https://cdn.ddeal.com/360/SUP-G2042.mp4,https://www.ssef.ch/cert/112948,Supplier Gem',
    note: 'Includes Variety, Origin, Treatment, CutShape, Measurements, Transparency, Lab, CertNumber & Media URLs.',
  },
  Jewellery: {
    fileName: 'ddeal_supplier_jewellery_full_template.csv',
    headers:
      'StockID,Category,Origin,Title,Metal,SettingStyle,TotalCarat,CenterStone,SideStones,GrossWeight,Sizing,HallmarkLab,CertNumber,Status,Location,AvailabilityLabel,TotalPrice,ImageLink,ImageLink2,ImageLink3,VideoLink,CertLink,BadgeTag',
    sample:
      'SUP-J5188,Bracelet,Natural,5.00 ctw Diamond Tennis Bracelet,18K White Gold,4-Prong Basket,5.00,E-F VS1 Natural Round,100% Natural EX Cut,11.4 g,7.0 inch,IGI,4920118,Available,Mumbai,In Vault · Ready to Ship,6850,https://cdn.ddeal.com/SUP-J5188-1.jpg,https://cdn.ddeal.com/SUP-J5188-2.jpg,https://cdn.ddeal.com/SUP-J5188-3.jpg,https://cdn.ddeal.com/360/SUP-J5188.mp4,https://www.igi.org/verify.php?r=4920118,Supplier Jewellery',
    note: 'Includes 3 Images (ImageLink, ImageLink2, ImageLink3), 1 Video (VideoLink) & Certificate (CertLink).',
  },
};

const PAYOUT_RATES: Record<PayoutCurrencyCode, { symbol: string; rate: number }> = {
  USD: { symbol: '$', rate: 1 },
  EUR: { symbol: '€', rate: 0.92 },
  AED: { symbol: 'AED ', rate: 3.67 },
  INR: { symbol: '₹', rate: 84.5 },
  GBP: { symbol: '£', rate: 0.79 },
};

export const SupplierPortalScreen: React.FC = () => {
  const {
    supplierKycDocs,
    renewSupplierKycDoc,
    activeSupplierUploadPermission,
    supplierUploadRequests,
    requestSupplierUploadAccess,
    supplierStock,
    toggleSupplierStockLive,
    removeSupplierStockItem,
    removeStockItems,
    updateSupplierStockPrice,
    uploadSupplierCsv,
    addSingleStockLot,
    rapaportRoundSheet,
    rapaportPearSheet,
    supplierTransactions,
    supplierInvoices,
    submitSupplierInvoice,
    setChatOpen,
    signOut,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<SupplierTab>('portal');
  const [uploadMethod, setUploadMethod] = useState<UploadMethod>('csv');
  const [uploadCategory, setUploadCategory] = useState<AdminStockCategory>('Diamonds');
  const [csvDiamondOrigin, setCsvDiamondOrigin] = useState<'auto' | 'Natural' | 'Lab-Grown'>('auto');
  const [csvDiamondPriceMode, setCsvDiamondPriceMode] = useState<'auto' | 'rap' | 'perct'>('auto');
  const [uploadStatusMsg, setUploadStatusMsg] = useState<string | null>(null);
  const [ftpStatus, setFtpStatus] = useState('Not synced yet');
  const [sftpStatus, setSftpStatus] = useState('Not synced yet');
  const [apiStatus, setApiStatus] = useState('Ready to sync');
  const [selectedSaleForInvoice, setSelectedSaleForInvoice] = useState('');
  const [invoiceAttachMsg, setInvoiceAttachMsg] = useState('Attach PDF/JPG for settled sales');

  const [stockCatFilter, setStockCatFilter] = useState<StockCatFilter>('all');
  const [stockStatusFilter, setStockStatusFilter] = useState<StockStatusFilter>('all');
  const [stockSearch, setStockSearch] = useState('');
  const [expandedStockId, setExpandedStockId] = useState<string | null>(null);
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [selectedRemoveIds, setSelectedRemoveIds] = useState<string[]>([]);
  const [draftPrice, setDraftPrice] = useState('');
  const [draftPerCarat, setDraftPerCarat] = useState('');
  const [draftRapPct, setDraftRapPct] = useState('');
  const [draftCashPct, setDraftCashPct] = useState('');
  const [draftRapListUsd, setDraftRapListUsd] = useState(0);

  // Supplier single-lot entry state (with all details)
  const [singleOpen, setSingleOpen] = useState(false);
  const [supStockId, setSupStockId] = useState('');
  const [supCert, setSupCert] = useState('');
  const [supSpec, setSupSpec] = useState('');
  const [supOrigin, setSupOrigin] = useState<'Natural' | 'Lab-Grown'>('Natural');
  const [supShape, setSupShape] = useState('Round');
  const [supCarat, setSupCarat] = useState('');
  const [supColor, setSupColor] = useState('D');
  const [supFancyColor, setSupFancyColor] = useState('');
  const [supFancyIntensity, setSupFancyIntensity] = useState('');
  const [supFancyOvertone, setSupFancyOvertone] = useState('None');
  const [supClarity, setSupClarity] = useState('VVS1');
  const [supCut, setSupCut] = useState('EX');
  const [supPolish, setSupPolish] = useState('EX');
  const [supSymmetry, setSupSymmetry] = useState('EX');
  const [supFluor, setSupFluor] = useState('None');
  const [supShade, setSupShade] = useState('None');
  const [supMilky, setSupMilky] = useState('None');
  const supAutoBgm = resolveDiamondShadeMilkyBgm({ shade: supShade, milky: supMilky });
  const [supLab, setSupLab] = useState('GIA');
  const [supLocation, setSupLocation] = useState('Mumbai');
  const [supMeasurements, setSupMeasurements] = useState('');
  const [supDepthPct, setSupDepthPct] = useState('');
  const [supTablePct, setSupTablePct] = useState('');
  const [supCrownAngle, setSupCrownAngle] = useState('');
  const [supCrownHeight, setSupCrownHeight] = useState('');
  const [supPavAngle, setSupPavAngle] = useState('');
  const [supPavDepth, setSupPavDepth] = useState('');
  const [supGirdle, setSupGirdle] = useState('Medium');
  const [supCulet, setSupCulet] = useState('None');
  const [supBlackInc, setSupBlackInc] = useState('None');
  const [supWhiteInc, setSupWhiteInc] = useState('None');
  const [supOpenInc, setSupOpenInc] = useState('None');
  const [supEyeClean, setSupEyeClean] = useState(true);
  const [supRapPct, setSupRapPct] = useState('');
  const [supPerCt, setSupPerCt] = useState('');
  const [supTotalPrice, setSupTotalPrice] = useState('');
  const [supCashPct, setSupCashPct] = useState('');
  const [supImageLink, setSupImageLink] = useState('');
  const [supImageLink2, setSupImageLink2] = useState('');
  const [supImageLink3, setSupImageLink3] = useState('');
  const [supVideoLink, setSupVideoLink] = useState('');
  const [supCertLink, setSupCertLink] = useState('');
  const [supShowFullSpecs, setSupShowFullSpecs] = useState(false);
  const [supSingleError, setSupSingleError] = useState<string | null>(null);
  const [supSingleSuccess, setSupSingleSuccess] = useState<string | null>(null);

  const [txnFilter, setTxnFilter] = useState<'all' | SupplierTransactionType>('all');
  const [payoutCurrency, setPayoutCurrency] = useState<PayoutCurrencyCode>('USD');
  const [invoiceFileLabel, setInvoiceFileLabel] = useState('INV-2026-319.pdf');

  // Ask Admin What Items to Upload request state
  const [reqNatural, setReqNatural] = useState(true);
  const [reqLabGrown, setReqLabGrown] = useState(true);
  const [reqGems, setReqGems] = useState(true);
  const [reqJewellery, setReqJewellery] = useState(true);
  const [reqNote, setReqNote] = useState('');
  const [reqError, setReqError] = useState<string | null>(null);
  const [askAdminOpenInUpload, setAskAdminOpenInUpload] = useState(false);

  const canUploadDiamonds =
    activeSupplierUploadPermission.allowNaturalDiamonds ||
    activeSupplierUploadPermission.allowLabGrownDiamonds;
  const canUploadGems = activeSupplierUploadPermission.allowGems;
  const canUploadJewellery = activeSupplierUploadPermission.allowJewellery;

  const isCategoryAllowedForSupplier = (cat: AdminStockCategory): boolean => {
    if (cat === 'Diamonds') return canUploadDiamonds;
    if (cat === 'Gems') return canUploadGems;
    return canUploadJewellery;
  };

  const firstPermittedCategory: AdminStockCategory | null = canUploadDiamonds
    ? 'Diamonds'
    : canUploadGems
      ? 'Gems'
      : canUploadJewellery
        ? 'Jewellery'
        : null;

  const effectiveUploadCategory: AdminStockCategory = isCategoryAllowedForSupplier(uploadCategory)
    ? uploadCategory
    : firstPermittedCategory || 'Diamonds';

  useEffect(() => {
    if (
      !activeSupplierUploadPermission.allowNaturalDiamonds &&
      activeSupplierUploadPermission.allowLabGrownDiamonds
    ) {
      setSupOrigin('Lab-Grown');
      setSupLab('IGI');
      setCsvDiamondOrigin('Lab-Grown');
    } else if (
      activeSupplierUploadPermission.allowNaturalDiamonds &&
      !activeSupplierUploadPermission.allowLabGrownDiamonds
    ) {
      setSupOrigin('Natural');
      setSupLab('GIA');
      setCsvDiamondOrigin('Natural');
    }
  }, [
    activeSupplierUploadPermission.allowNaturalDiamonds,
    activeSupplierUploadPermission.allowLabGrownDiamonds,
  ]);

  const approvedCategoryLabels = [
    activeSupplierUploadPermission.allowNaturalDiamonds ? 'Natural Diamonds' : null,
    activeSupplierUploadPermission.allowLabGrownDiamonds ? 'Lab-Grown' : null,
    activeSupplierUploadPermission.allowGems ? 'Gemstones' : null,
    activeSupplierUploadPermission.allowJewellery ? 'Jewellery' : null,
  ].filter(Boolean) as string[];

  const supplierOwnRequests = supplierUploadRequests.filter(
    (r) => r.supplierKey === activeSupplierUploadPermission.supplierKey
  );

  const handleSubmitUploadRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setReqError(null);
    const res = requestSupplierUploadAccess({
      requestedNaturalDiamonds: reqNatural,
      requestedLabGrownDiamonds: reqLabGrown,
      requestedGems: reqGems,
      requestedJewellery: reqJewellery,
      note: reqNote,
    });
    if (!res.ok) {
      setReqError(res.error || 'Select at least one category.');
      return;
    }
    setReqNote('');
    setAskAdminOpenInUpload(false);
  };

  const supEffectiveCarat = Math.max(
    0.01,
    supCarat && Number.isFinite(parseFloat(supCarat)) && parseFloat(supCarat) > 0
      ? parseFloat(supCarat)
      : (() => {
          const m = supSpec.match(/(\d+(?:\.\d+)?)/);
          return m ? Math.max(0.01, parseFloat(m[1])) : 1.5;
        })()
  );
  const isSupFancyInput =
    effectiveUploadCategory === 'Diamonds' &&
    extractFancyParts({
      color: supColor,
      fancyColor: supFancyColor,
      fancyIntensity: supFancyIntensity,
      fancyOvertone: supFancyOvertone,
    }).isFancy;

  const supIsRound = isRoundShape(supShape);
  const supLiveRapUsd = useMemo(
    () =>
      isSupFancyInput
        ? 0
        : lookupRapaportUsdPerCarat(
            supEffectiveCarat,
            supColor || 'D',
            supClarity || 'VVS1',
            supIsRound ? 'round' : 'pear',
            (supIsRound ? rapaportRoundSheet : rapaportPearSheet)?.entries
          ),
    [
      isSupFancyInput,
      supEffectiveCarat,
      supColor,
      supClarity,
      supIsRound,
      rapaportRoundSheet,
      rapaportPearSheet,
    ]
  );

  useEffect(() => {
    if (effectiveUploadCategory !== 'Diamonds') return;
    if (isSupFancyInput) {
      setSupRapPct('');
      setSupCashPct('');
      const perCt = parseFloat(supPerCt);
      if (supPerCt.trim() !== '' && Number.isFinite(perCt) && perCt > 0) {
        setSupTotalPrice(String(Math.max(1, Math.round(perCt * supEffectiveCarat))));
      } else {
        const total = parseFloat(supTotalPrice);
        if (supTotalPrice.trim() !== '' && Number.isFinite(total) && total > 0) {
          setSupPerCt(String(Math.max(1, Math.round(total / supEffectiveCarat))));
        }
      }
    }
  }, [effectiveUploadCategory, isSupFancyInput, supEffectiveCarat]);

  const expiredDoc = supplierKycDocs.find((d) => d.expiryStatus === 'Expired');
  const expiredCount = supplierKycDocs.filter((d) => d.expiryStatus === 'Expired').length;

  const allowedStock = supplierStock.filter((s) => {
    if (s.category === 'diamonds') {
      if (s.origin === 'Lab-Grown') return activeSupplierUploadPermission.allowLabGrownDiamonds;
      return activeSupplierUploadPermission.allowNaturalDiamonds;
    }
    if (s.category === 'gems') return activeSupplierUploadPermission.allowGems;
    return activeSupplierUploadPermission.allowJewellery;
  });

  const visibleStock = allowedStock.filter((s) => {
    if (stockCatFilter !== 'all' && s.category !== stockCatFilter) return false;
    if (stockStatusFilter !== 'all' && s.status !== stockStatusFilter) return false;
    const q = stockSearch.trim().toLowerCase();
    if (!q) return true;
    return `${s.stockId} ${s.title} ${s.specs} ${s.lab} ${s.certNumber || ''} ${s.location || ''} ${s.color || ''} ${s.fancyColor || ''} ${s.fancyIntensity || ''} ${s.fancyOvertone || ''}`
      .toLowerCase()
      .includes(q);
  });

  const visibleTxns = supplierTransactions.filter((t) =>
    txnFilter === 'all' ? true : t.type === txnFilter
  );

  const activeInvoice =
    supplierInvoices.find((i) => i.id === 'INV-2026-319') || supplierInvoices[0];
  const approvedInvoices = supplierInvoices.filter((i) => i.status === 'Approved & Paid');
  const rateInfo = PAYOUT_RATES[payoutCurrency];
  const convertedTotal = ((activeInvoice?.amountUsd || 11950) * rateInfo.rate).toLocaleString(
    undefined,
    { minimumFractionDigits: 2, maximumFractionDigits: 2 }
  );

  const handleDownloadTemplate = (cat: AdminStockCategory = effectiveUploadCategory) => {
    const fmt = SUPPLIER_CSV_TEMPLATES[cat];
    const csvContent = `${fmt.headers}\n${fmt.sample}\n`;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fmt.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${cat} CSV template`);
  };

  const handleCopyTemplate = async (cat: AdminStockCategory = effectiveUploadCategory) => {
    const fmt = SUPPLIER_CSV_TEMPLATES[cat];
    try {
      await navigator.clipboard.writeText(`${fmt.headers}\n${fmt.sample}`);
      showToast(`Copied full ${cat} CSV template`);
    } catch {
      showToast(`${cat} CSV template ready`);
    }
  };

  const handleCsvFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    let text = '';
    try {
      text = await readSpreadsheetAsCsvText(file);
    } catch {
      text = '';
    }
    const res = uploadSupplierCsv(
      file.name,
      text,
      effectiveUploadCategory,
      effectiveUploadCategory === 'Diamonds'
        ? {
            diamondPriceMode: csvDiamondPriceMode,
            defaultDiamondOrigin: csvDiamondOrigin === 'auto' ? undefined : csvDiamondOrigin,
          }
        : undefined
    );
    if (res.error) {
      setUploadStatusMsg(res.error);
    } else {
      setUploadStatusMsg(
        `Published ${res.addedCount} ${res.category || effectiveUploadCategory} lots with full details from ${file.name}`
      );
    }
    e.target.value = '';
  };

  const handlePublishSampleBatch = () => {
    const fmt = SUPPLIER_CSV_TEMPLATES[effectiveUploadCategory];
    const baseNum = Math.floor(89100 + Math.random() * 800);
    let idxOffset = 0;
    const sampleLines = fmt.sample
      .split('\n')
      .map((line) => line.replace(/SUP-[A-Z0-9]+/g, () => `SUP-${baseNum + idxOffset++}`))
      .join('\n');
    const csvText = `${fmt.headers}\n${sampleLines}`;
    const res = uploadSupplierCsv(
      fmt.fileName,
      csvText,
      effectiveUploadCategory,
      effectiveUploadCategory === 'Diamonds'
        ? {
            diamondPriceMode: csvDiamondPriceMode,
            defaultDiamondOrigin: csvDiamondOrigin === 'auto' ? undefined : csvDiamondOrigin,
          }
        : undefined
    );
    if (res.error) {
      setUploadStatusMsg(res.error);
    } else {
      setUploadStatusMsg(
        `Published ${res.addedCount} ${res.category || effectiveUploadCategory} lots with all details`
      );
    }
  };

  const handleSupSpecChange = (val: string) => {
    setSupSpec(val);
    if (effectiveUploadCategory !== 'Diamonds') return;
    const ctMatch = val.match(/(\d+(?:\.\d+)?)/);
    if (ctMatch) setSupCarat(ctMatch[1]);
    const shMatch = val.match(
      /(Cir\.\s*Bril\.|Circular|Round|Oval|Princess|Emerald|Cushion|Cus\.\s*Mod\.|Cus\.\s*Bril\.|Pear|Marquise|Radiant|Sq\.\s*Rad\.|Sq\.\s*Emer\.|Asscher|Heart|Baguette|Tap\.\s*Bag\.|Tap\.\s*Bul\.|Trilliant|Briolette|Bullets|Calf|Flanders|Half\s*Moon|Hexagonal|Kite|Lozenge|Octagonal|Pentagonal|Rose|Shield|Square|Star|Trapezoid|Triangular|Epaulette|Eur\.\s*Cut\.|Old\s*Min\.)/i
    );
    if (shMatch) {
      setSupShape(shMatch[1].charAt(0).toUpperCase() + shMatch[1].slice(1));
    }
    const specFancyMatch = val.match(
      /(?:(?:Fancy|Faint|Very\s+Light|Light)\s+)?(?:Intense|Vivid|Deep|Dark|Light)?\s*(?:Brownish|Grayish|Greyish|Greenish|Orangy|Pinkish|Purplish|Yellowish|Bluish)?\s*(?:Yellow|Pink|Blue|Green|Brown|Orange|Champagne|Cognac|Chameleon|Red|Gray|Black)/i
    );
    if (specFancyMatch) {
      const resolved = resolveFancyDiamondColor({ color: specFancyMatch[0] });
      if (resolved.isFancy) {
        setSupColor(resolved.color);
        setSupFancyColor(resolved.fancyColor || 'Yellow');
        setSupFancyIntensity(resolved.fancyIntensity || 'Fancy');
        setSupFancyOvertone(resolved.fancyOvertone || 'None');
        setSupRapPct('');
        setSupCashPct('');
      }
    } else {
      const cMatch = val.match(/\b([D-Z])\b/i);
      if (cMatch) {
        setSupColor(cMatch[1].toUpperCase());
        setSupFancyColor('');
        setSupFancyIntensity('');
        setSupFancyOvertone('None');
      }
    }
    const clMatch = val.match(/\b(FL|IF|VVS1|VVS2|VS1|VS2|SI1|SI2|SI3|I1|I2|I3)\b/i);
    if (clMatch) setSupClarity(clMatch[1].toUpperCase());
  };

  const handleSupRapPctChange = (raw: string) => {
    if (isSupFancyInput) return;
    setSupRapPct(raw);
    const pct = parseFloat(raw);
    if (raw.trim() === '' || !Number.isFinite(pct)) {
      setSupPerCt('');
      setSupTotalPrice('');
      return;
    }
    const perCt = Math.max(1, Math.round(supLiveRapUsd * Math.max(0.005, 1 + pct / 100)));
    const total = Math.max(1, Math.round(perCt * supEffectiveCarat));
    setSupPerCt(String(perCt));
    setSupTotalPrice(String(total));
  };

  const handleSupPerCtChange = (raw: string) => {
    setSupPerCt(raw);
    const perCt = parseFloat(raw);
    if (raw.trim() === '' || !Number.isFinite(perCt) || perCt <= 0) {
      setSupTotalPrice('');
      setSupRapPct('');
      return;
    }
    const total = Math.max(1, Math.round(perCt * supEffectiveCarat));
    setSupTotalPrice(String(total));
    if (isSupFancyInput) {
      setSupRapPct('');
    } else {
      const pct = Number((((perCt / Math.max(1, supLiveRapUsd)) - 1) * 100).toFixed(2));
      setSupRapPct(String(pct));
    }
  };

  const handleSupTotalPriceChange = (raw: string) => {
    setSupTotalPrice(raw);
    if (effectiveUploadCategory !== 'Diamonds') return;
    const total = parseFloat(raw);
    if (raw.trim() === '' || !Number.isFinite(total) || total <= 0) {
      setSupPerCt('');
      setSupRapPct('');
      return;
    }
    const perCt = Math.max(1, Math.round(total / supEffectiveCarat));
    setSupPerCt(String(perCt));
    if (isSupFancyInput) {
      setSupRapPct('');
    } else {
      const pct = Number((((perCt / Math.max(1, supLiveRapUsd)) - 1) * 100).toFixed(2));
      setSupRapPct(String(pct));
    }
  };

  const handleAddSupplierSingleLot = (e: React.FormEvent) => {
    e.preventDefault();
    setSupSingleError(null);
    setSupSingleSuccess(null);
    const cleanId = supStockId.trim().toUpperCase();
    const res = addSingleStockLot(effectiveUploadCategory, {
      stockId: cleanId,
      cert: supCert,
      spec: supSpec,
      basePrice: Number(supTotalPrice),
      imageLink: supImageLink,
      imageLink2: effectiveUploadCategory === 'Jewellery' ? supImageLink2 : undefined,
      imageLink3: effectiveUploadCategory === 'Jewellery' ? supImageLink3 : undefined,
      videoLink: supVideoLink,
      certLink: supCertLink,
      location: supLocation,
      lab: supLab,
      measurements: supMeasurements,
      origin: supOrigin,
      shape: supShape,
      carat: supCarat ? parseFloat(supCarat) : undefined,
      color: supColor,
      fancyColor: supFancyColor || undefined,
      fancyIntensity: supFancyIntensity || undefined,
      fancyOvertone: supFancyColor || supFancyIntensity ? supFancyOvertone : undefined,
      clarity: supClarity,
      cut: supCut,
      polish: supPolish,
      symmetry: supSymmetry,
      fluorescence: supFluor,
      shade: supAutoBgm.shade,
      milky: supAutoBgm.milky,
      bgm: supAutoBgm.bgm,
      depthPct: supDepthPct ? parseFloat(supDepthPct) : undefined,
      tablePct: supTablePct ? parseFloat(supTablePct) : undefined,
      crownAngle: supCrownAngle ? parseFloat(supCrownAngle) : undefined,
      crownHeight: supCrownHeight ? parseFloat(supCrownHeight) : undefined,
      pavilionAngle: supPavAngle ? parseFloat(supPavAngle) : undefined,
      pavilionDepth: supPavDepth ? parseFloat(supPavDepth) : undefined,
      girdle: supGirdle,
      culet: supCulet,
      blackInclusion: supBlackInc,
      whiteInclusion: supWhiteInc,
      openInclusion: supOpenInc,
      eyeClean: supEyeClean,
      rapPct: !isSupFancyInput && supRapPct.trim() !== '' ? parseFloat(supRapPct) : undefined,
      pricePerCarat: supPerCt.trim() !== '' ? parseFloat(supPerCt) : undefined,
      cashPct: !isSupFancyInput && supCashPct.trim() !== '' ? parseFloat(supCashPct) : undefined,
      title: supSpec || undefined,
      source: 'supplier',
    });
    if (!res.ok) {
      setSupSingleError(res.error || 'Enter a valid Stock ID and price details.');
      return;
    }
    setSupSingleSuccess(`Added ${cleanId} with full details to My Supplier Stock & Live Feed.`);
    setSupStockId('');
    setSupCert('');
    setSupSpec('');
    setSupCarat('');
    setSupMeasurements('');
    setSupRapPct('');
    setSupPerCt('');
    setSupTotalPrice('');
    setSupCashPct('');
    setSupImageLink('');
    setSupImageLink2('');
    setSupImageLink3('');
    setSupVideoLink('');
    setSupCertLink('');
    setSupFancyColor('');
    setSupFancyIntensity('');
    setSupFancyOvertone('None');
    setSupShade('None');
    setSupMilky('None');
  };

  const openPriceEditor = (item: SupplierStockItem) => {
    setEditingStockId(item.id);
    setDraftPrice(String(item.totalPrice));
    const carat = item.carat && item.carat > 0 ? item.carat : 0;
    const perCt =
      item.pricePerCarat ||
      (carat > 0 ? Math.round(item.totalPrice / carat) : 0);
    setDraftPerCarat(perCt > 0 ? String(perCt) : '');
    const isFancy =
      item.category === 'diamonds' &&
      extractFancyParts({
        color: item.color || '',
        fancyColor: item.fancyColor,
        fancyIntensity: item.fancyIntensity,
        fancyOvertone: item.fancyOvertone,
      }).isFancy;
    if (isFancy) {
      setDraftRapListUsd(0);
      setDraftRapPct('');
      setDraftCashPct('');
      return;
    }
    let rapRef = item.rapListPrice || 0;
    if (!rapRef && item.category === 'diamonds' && carat > 0) {
      const round = isRoundShape(item.shape || 'Round');
      rapRef = lookupRapaportUsdPerCarat(
        carat,
        item.color || 'D',
        item.clarity || 'VVS1',
        round ? 'round' : 'pear',
        (round ? rapaportRoundSheet : rapaportPearSheet)?.entries
      );
    }
    setDraftRapListUsd(rapRef);
    const rapPct =
      item.rapPct !== undefined
        ? item.rapPct
        : rapRef > 0 && perCt > 0
          ? Number((((perCt / rapRef) - 1) * 100).toFixed(2))
          : 0;
    setDraftRapPct(item.category === 'diamonds' ? String(rapPct) : '');
    setDraftCashPct(item.cashPct !== undefined ? String(item.cashPct) : '');
  };

  const handleRenewUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const targetId = expiredDoc?.id || supplierKycDocs[0]?.id;
    if (targetId) {
      renewSupplierKycDoc(targetId, file.name);
    }
    e.target.value = '';
  };

  const handleSplitInvoiceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setInvoiceFileLabel(file.name);
    showToast(`Attached ${file.name}`);
    e.target.value = '';
  };

  const handleQuickInvoiceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setInvoiceFileLabel(file.name);
    setInvoiceAttachMsg(`Attached ${file.name} for ${selectedSaleForInvoice}`);
    if (activeInvoice) {
      submitSupplierInvoice(activeInvoice.id, file.name, payoutCurrency);
    }
    e.target.value = '';
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin pt-3 pb-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-2 min-w-0">
          <AssetImage src={ASSETS.logo} alt="DDEAL logo" className="w-8 h-8 object-contain shrink-0" />
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight truncate">
              DDEAL
            </h1>
            <span className="font-label text-label-sm text-light-on-surface-variant truncate">
              Supplier Portal
            </span>
          </div>
        </div>
        <div className="flex items-center gap-gutter-xs shrink-0">
          <button
            type="button"
            onClick={() => setChatOpen(true)}
            aria-label="Open DDEAL Admin Desk Chat"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              support_agent
            </span>
          </button>
          <button
            type="button"
            onClick={signOut}
            aria-label="Sign Out"
            className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low"
          >
            Sign Out
          </button>
        </div>
      </header>

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {/* PORTAL TAB */}
        {activeTab === 'portal' && (
          <>
            {/* Supplier Account Overview Card */}
            <section
              aria-label="Supplier account overview"
              className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-md"
            >
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary font-title text-title-md flex items-center justify-center shrink-0">
                    {(activeSupplierUploadPermission.supplierName || 'SP')
                      .split(' ')
                      .filter(Boolean)
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h2 className="font-title text-title-md text-light-on-surface truncate">
                        {activeSupplierUploadPermission.supplierName || 'Supplier Account'}
                      </h2>
                      <span
                        className="material-symbols-outlined text-body-md text-light-primary shrink-0"
                        aria-label="Verified supplier"
                      >
                        verified
                      </span>
                    </div>
                    <span className="font-body text-label-sm text-light-on-surface-variant truncate">
                      Blind Feed Partner
                    </span>
                    <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                      ID: {activeSupplierUploadPermission.supplierCode || 'SUPPLIER'}
                    </span>
                  </div>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-label-sm ${
                    expiredCount > 0
                      ? 'bg-light-error-container text-light-on-error-container'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  {expiredCount > 0 ? 'KYC Expired' : 'KYC Active'}
                </span>
              </div>

              {/* Blind Mode Notice */}
              <div className="rounded bg-light-surface-container-low px-3 py-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  visibility_off
                </span>
                <span className="font-body text-label-sm text-light-on-surface-variant">
                  Admin-Mediated Blind Mode: all holds, memos, approvals &amp; offers are issued by DDEAL Admin only.
                </span>
              </div>

              {/* Supplier KPI Strip */}
              <div className="grid grid-cols-4 gap-gutter-xs pt-2 border-t border-light-surface-container text-center">
                <button
                  type="button"
                  onClick={() => setActiveTab('stock')}
                  className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container"
                >
                  <div className="font-mono text-mono-md text-light-on-surface tabular-nums">
                    {allowedStock.length}
                  </div>
                  <div className="font-label text-label-sm text-light-on-surface-variant">Listed</div>
                </button>
                <button
                  type="button"
                  onClick={() => setTxnFilter('memo')}
                  className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container"
                >
                  <div className="font-mono text-mono-md text-light-primary tabular-nums">
                    {supplierTransactions.filter((tx) => tx.type === 'memo').length}
                  </div>
                  <div className="font-label text-label-sm text-light-on-surface-variant">On Memo</div>
                </button>
                <button
                  type="button"
                  onClick={() => setTxnFilter('hold')}
                  className="rounded bg-light-surface-container-low py-2 px-1 hover:bg-light-surface-container"
                >
                  <div className="font-mono text-mono-md text-light-tertiary tabular-nums">
                    {supplierTransactions.filter((tx) => tx.type === 'hold').length}
                  </div>
                  <div className="font-label text-label-sm text-light-on-surface-variant">Holds</div>
                </button>
                <div className="rounded bg-light-surface-container-low py-2 px-1">
                  <div className="font-mono text-mono-md text-light-primary tabular-nums">
                    {allowedStock.filter((s) => s.live).length}
                  </div>
                  <div className="font-label text-label-sm text-light-on-surface-variant">Live</div>
                </div>
              </div>
            </section>

            {/* Ask Admin What Items to Upload */}
            <section
              aria-label="Supplier data permissions and upload item request"
              className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h2 className="font-title text-title-sm text-light-on-surface">
                    Ask Admin What Items to Upload
                  </h2>
                  <p className="font-body text-[11px] text-light-on-surface-variant">
                    Supplier uploads require Admin data permission before going live
                  </p>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[11px]">
                  {approvedCategoryLabels.length > 0
                    ? `${approvedCategoryLabels.length} Approved`
                    : 'Locked'}
                </span>
              </div>

              <div className="rounded bg-light-surface-container-low px-3 py-2 flex flex-col gap-1">
                <span className="font-label text-[11px] text-light-on-surface-variant">
                  Admin Approved Upload Categories
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    {
                      label: 'Natural Diamonds',
                      ok: activeSupplierUploadPermission.allowNaturalDiamonds,
                    },
                    {
                      label: 'Lab-Grown',
                      ok: activeSupplierUploadPermission.allowLabGrownDiamonds,
                    },
                    { label: 'Gemstones', ok: activeSupplierUploadPermission.allowGems },
                    { label: 'Jewellery', ok: activeSupplierUploadPermission.allowJewellery },
                  ].map((item) => (
                    <span
                      key={item.label}
                      className={`px-2 py-0.5 rounded-sm font-label text-[11px] border ${
                        item.ok
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-light-surface text-light-on-surface-variant border-light-outline-variant'
                      }`}
                    >
                      {item.ok ? '✓ ' : '🔒 '}
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>

              <form onSubmit={handleSubmitUploadRequest} className="flex flex-col gap-2">
                <span className="font-label text-[11px] text-light-on-surface-variant">
                  Select items you want to upload and ask Admin:
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'Natural Diamonds', checked: reqNatural, toggle: () => setReqNatural((p) => !p) },
                    { label: 'Lab-Grown', checked: reqLabGrown, toggle: () => setReqLabGrown((p) => !p) },
                    { label: 'Gemstones', checked: reqGems, toggle: () => setReqGems((p) => !p) },
                    { label: 'Jewellery', checked: reqJewellery, toggle: () => setReqJewellery((p) => !p) },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      aria-pressed={opt.checked}
                      onClick={opt.toggle}
                      className={`px-2.5 py-1.5 rounded border font-label text-[11px] flex items-center justify-between gap-1 ${
                        opt.checked
                          ? 'border-light-primary bg-light-secondary-container/40 text-light-on-surface'
                          : 'border-light-outline-variant bg-light-surface text-light-on-surface-variant'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="font-mono text-[10px]">
                        {opt.checked ? 'YES' : 'NO'}
                      </span>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={reqNote}
                  onChange={(e) => setReqNote(e.target.value)}
                  placeholder="Note to Admin (e.g. 15 Burmese Rubies & IGI Jewellery ready)"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-body text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                {reqError && (
                  <p className="font-body text-[11px] text-light-error">{reqError}</p>
                )}
                <button
                  type="submit"
                  className="w-full py-2 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                >
                  Ask Admin for Upload Permission
                </button>
              </form>

              {supplierOwnRequests.length > 0 && (
                <div className="flex flex-col gap-1.5 pt-1 border-t border-light-surface-container">
                  <span className="font-label text-[11px] text-light-on-surface-variant">
                    Recent Requests to Admin ({supplierOwnRequests.length})
                  </span>
                  {supplierOwnRequests.slice(0, 3).map((req) => {
                    const summary = [
                      req.requestedNaturalDiamonds ? 'Natural' : null,
                      req.requestedLabGrownDiamonds ? 'Lab-Grown' : null,
                      req.requestedGems ? 'Gems' : null,
                      req.requestedJewellery ? 'Jewellery' : null,
                    ]
                      .filter(Boolean)
                      .join(', ');
                    return (
                      <div
                        key={req.id}
                        className="rounded border border-light-surface-container bg-light-surface-container-low px-2.5 py-1.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <div className="font-label text-[11px] text-light-on-surface truncate">
                            {summary}
                          </div>
                          <div className="font-body text-[10px] text-light-on-surface-variant truncate">
                            {req.createdAtLabel} · {req.note}
                          </div>
                        </div>
                        <span
                          className={`shrink-0 px-1.5 py-0.5 rounded-sm font-label text-[10px] ${
                            req.status === 'Approved'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : req.status === 'Rejected'
                                ? 'bg-light-error-container text-light-on-error-container'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {/* KYC Document Expiry & Admin Reminder */}
            <section
              aria-label="Supplier KYC expiry and admin reminder"
              className="rounded-md border border-light-tertiary bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-title-md text-light-tertiary shrink-0" aria-hidden="true">
                    notification_important
                  </span>
                  <h2 className="font-title text-label-lg text-light-on-surface truncate">
                    KYC Expiry &amp; Admin Reminder
                  </h2>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-label-sm ${
                    expiredCount > 0
                      ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                      : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  {expiredCount > 0 ? `${expiredCount} Expired` : 'All Valid'}
                </span>
              </div>

              <p className="font-body text-label-sm text-light-on-surface-variant">
                {expiredDoc
                  ? `Admin Reminder: ${expiredDoc.title} expired on ${expiredDoc.expiryDate}. Upload renewed document or send reminder.`
                  : 'All supplier compliance documents are verified and up to date.'}
              </p>

              <div className="rounded border border-light-outline-variant bg-light-surface-container-low divide-y divide-light-surface-container">
                {supplierKycDocs.map((doc) => (
                  <div key={doc.id} className="px-3 py-2 flex items-center justify-between gap-2">
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-md text-light-on-surface truncate">
                        {doc.title}
                      </span>
                      <span
                        className={`font-mono text-mono-sm ${
                          doc.expiryStatus === 'Expired'
                            ? 'text-light-tertiary'
                            : 'text-light-on-surface-variant'
                        }`}
                      >
                        Exp: {doc.expiryDate || '30 Jun 2027'}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-label-sm ${
                        doc.expiryStatus === 'Expired'
                          ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                          : doc.expiryStatus === 'Expiring Soon'
                            ? 'bg-light-surface-container text-light-on-surface-variant'
                            : 'bg-light-secondary-container text-light-on-secondary-container'
                      }`}
                    >
                      {doc.expiryStatus || 'Valid'}
                    </span>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm text-center cursor-pointer hover:bg-light-primary-container">
                  Upload Renewed Doc
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleRenewUpload}
                    className="sr-only"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => showToast('Renewal reminder dispatched to DDEAL Compliance Desk')}
                  className="px-3 py-2 rounded border border-light-tertiary text-light-tertiary font-label text-label-sm hover:bg-light-tertiary-container/20"
                >
                  Remind Supplier
                </button>
              </div>
            </section>

            {/* Sales, Invoices & Memos Section */}
            <section
              aria-label="Sales, payments, returns, invoices, memos and holds"
              className="flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">
                  Sales, Invoices &amp; Memos
                </h2>
                <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {visibleTxns.length} Items
                </span>
              </div>

              <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1 no-scrollbar">
                {(
                  [
                    { id: 'all', label: `All (${supplierTransactions.length})` },
                    { id: 'sale', label: 'Sale' },
                    { id: 'payment', label: 'Payment' },
                    { id: 'return', label: 'Sales Return' },
                    { id: 'invoice', label: 'Invoice' },
                    { id: 'memo', label: 'Admin Memo' },
                    { id: 'hold', label: 'Admin Hold' },
                    { id: 'offer', label: 'Admin Offer' },
                  ] as const
                ).map((chip) => {
                  const active = txnFilter === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      onClick={() => setTxnFilter(chip.id)}
                      className={`px-3 py-1 rounded-full font-label text-label-md shrink-0 transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'border border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary'
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-gutter-sm">
                {visibleTxns.map((txn) => (
                  <article
                    key={txn.id}
                    className="rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex items-center justify-between gap-gutter-sm"
                  >
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {txn.refCode}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-sm font-label text-label-sm ${
                            txn.type === 'return'
                              ? 'bg-light-error-container text-light-on-error-container'
                              : txn.type === 'memo'
                                ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                                : txn.type === 'hold' || txn.type === 'invoice'
                                  ? 'bg-light-surface-container text-light-on-surface-variant'
                                  : 'bg-light-secondary-container text-light-on-secondary-container'
                          }`}
                        >
                          {txn.typeLabel}
                        </span>
                      </div>
                      <span className="font-title text-label-md text-light-on-surface truncate">
                        {txn.title}
                      </span>
                      <span className="font-body text-label-sm text-light-on-surface-variant">
                        {txn.subtitle}
                      </span>
                    </div>
                    <div className="flex flex-col items-end shrink-0">
                      <span
                        className={`font-mono text-mono-md tabular-nums ${
                          txn.type === 'return'
                            ? 'text-light-tertiary'
                            : txn.type === 'payment' || txn.type === 'offer'
                              ? 'text-light-primary'
                              : 'text-light-on-surface'
                        }`}
                      >
                        {txn.amountLabel}
                      </span>
                      <span
                        className={`font-label text-label-sm ${
                          txn.type === 'return'
                            ? 'text-light-tertiary'
                            : txn.type === 'hold'
                              ? 'text-light-on-surface-variant'
                              : 'text-light-primary'
                        }`}
                      >
                        {txn.statusLabel}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        )}

        {/* UPLOAD TAB */}
        {activeTab === 'upload' && (
          <section aria-label="Upload stock" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">Upload Stock</h2>
              <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm">
                CSV · FTP · SFTP · API
              </span>
            </div>

            <div className="rounded bg-light-secondary-container text-light-on-secondary-container px-3 py-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="font-label text-label-sm block truncate">
                  Admin Approved:{' '}
                  {approvedCategoryLabels.length > 0
                    ? approvedCategoryLabels.join(' · ')
                    : 'No Categories Approved'}
                </span>
                <span className="font-body text-[11px] opacity-80 block">
                  Need another category? Ask Admin for permission
                </span>
              </div>
              <button
                type="button"
                onClick={() => setAskAdminOpenInUpload((p) => !p)}
                className="shrink-0 px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-[11px]"
              >
                {askAdminOpenInUpload ? 'Close' : 'Ask Admin'}
              </button>
            </div>

            {askAdminOpenInUpload && (
              <form
                onSubmit={handleSubmitUploadRequest}
                className="rounded-md border border-light-primary/40 bg-light-surface p-3 flex flex-col gap-2"
              >
                <span className="font-title text-label-md text-light-on-surface">
                  Ask Admin What Items You Can Upload
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {[
                    { label: 'Natural Diamonds', checked: reqNatural, toggle: () => setReqNatural((p) => !p) },
                    { label: 'Lab-Grown', checked: reqLabGrown, toggle: () => setReqLabGrown((p) => !p) },
                    { label: 'Gemstones', checked: reqGems, toggle: () => setReqGems((p) => !p) },
                    { label: 'Jewellery', checked: reqJewellery, toggle: () => setReqJewellery((p) => !p) },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      aria-pressed={opt.checked}
                      onClick={opt.toggle}
                      className={`px-2.5 py-1.5 rounded border font-label text-[11px] flex items-center justify-between ${
                        opt.checked
                          ? 'border-light-primary bg-light-secondary-container/40 text-light-on-surface'
                          : 'border-light-outline-variant bg-light-surface text-light-on-surface-variant'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="font-mono text-[10px]">{opt.checked ? 'YES' : 'NO'}</span>
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={reqNote}
                  onChange={(e) => setReqNote(e.target.value)}
                  placeholder="Optional note to Admin..."
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-body text-label-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                {reqError && <p className="font-body text-[11px] text-light-error">{reqError}</p>}
                <button
                  type="submit"
                  className="py-1.5 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                >
                  Send Request to Admin
                </button>
              </form>
            )}

            <div className="rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-sm">
              {/* 4-Method Selector Tabs */}
              <div
                role="tablist"
                aria-label="Supplier stock upload methods"
                className="grid grid-cols-4 gap-1 rounded-md bg-light-surface-container-low p-1 border border-light-outline-variant"
              >
                {(['csv', 'ftp', 'sftp', 'api'] as UploadMethod[]).map((method) => {
                  const active = uploadMethod === method;
                  return (
                    <button
                      key={method}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setUploadMethod(method)}
                      className={`py-1.5 rounded font-label text-label-sm text-center uppercase transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {method}
                    </button>
                  );
                })}
              </div>

              {uploadMethod === 'csv' && (
                <div className="flex flex-col gap-gutter-sm">
                  <div className="grid grid-cols-3 gap-1.5">
                    {(['Diamonds', 'Gems', 'Jewellery'] as AdminStockCategory[]).map((cat) => {
                      const permitted = isCategoryAllowedForSupplier(cat);
                      const active = permitted && effectiveUploadCategory === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            if (!permitted) {
                              if (cat === 'Gems') setReqGems(true);
                              if (cat === 'Jewellery') setReqJewellery(true);
                              if (cat === 'Diamonds') setReqNatural(true);
                              setAskAdminOpenInUpload(true);
                              showToast(`${cat} upload requires Admin approval — ask Admin above`);
                              return;
                            }
                            setUploadCategory(cat);
                            setSupLab(cat === 'Diamonds' ? 'GIA' : cat === 'Gems' ? 'SSEF' : 'IGI');
                          }}
                          className={`py-1.5 px-2 rounded-full border font-label text-label-sm transition-colors ${
                            !permitted
                              ? 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant opacity-80'
                              : active
                                ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                                : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                          }`}
                        >
                          {!permitted ? `🔒 ${cat}` : cat}
                        </button>
                      );
                    })}
                  </div>

                  {!activeSupplierUploadPermission.allowCsvUpload || !firstPermittedCategory ? (
                    <div className="rounded border border-amber-200 bg-amber-50 p-3 text-center flex flex-col gap-2">
                      <p className="font-body text-label-sm text-amber-950">
                        {!firstPermittedCategory
                          ? 'No upload item categories are currently approved for your account.'
                          : 'Bulk CSV upload is currently restricted by Admin.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => setAskAdminOpenInUpload(true)}
                        className="mx-auto px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                      >
                        Ask Admin for Permission
                      </button>
                    </div>
                  ) : (
                    <>
                      {effectiveUploadCategory === 'Diamonds' && (
                        <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-2.5 flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-[11px] text-light-on-surface-variant">
                              Origin (if missing)
                            </span>
                            <div className="grid grid-cols-3 gap-1 p-0.5 rounded bg-light-surface border border-light-outline-variant">
                              {(
                                [
                                  { id: 'auto', label: 'Auto', ok: activeSupplierUploadPermission.allowNaturalDiamonds || activeSupplierUploadPermission.allowLabGrownDiamonds },
                                  { id: 'Natural', label: 'Natural', ok: activeSupplierUploadPermission.allowNaturalDiamonds },
                                  { id: 'Lab-Grown', label: 'Lab-Grown', ok: activeSupplierUploadPermission.allowLabGrownDiamonds },
                                ] as const
                              ).map((orig) => (
                                <button
                                  key={orig.id}
                                  type="button"
                                  disabled={!orig.ok}
                                  onClick={() => setCsvDiamondOrigin(orig.id)}
                                  className={`px-2 py-0.5 rounded font-label text-[10px] transition-colors ${
                                    !orig.ok
                                      ? 'opacity-40 cursor-not-allowed text-light-on-surface-variant'
                                      : csvDiamondOrigin === orig.id
                                        ? 'bg-light-primary text-light-on-primary'
                                        : 'text-light-on-surface-variant'
                                  }`}
                                >
                                  {orig.label}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-[11px] text-light-on-surface-variant">
                              Calculate By
                            </span>
                            <div className="grid grid-cols-3 gap-1 p-0.5 rounded bg-light-surface border border-light-outline-variant">
                              {(
                                [
                                  { id: 'auto', label: 'Auto' },
                                  { id: 'rap', label: 'Rap %' },
                                  { id: 'perct', label: '$/ct' },
                                ] as const
                              ).map((mode) => (
                                <button
                                  key={mode.id}
                                  type="button"
                                  onClick={() => setCsvDiamondPriceMode(mode.id)}
                                  className={`px-2 py-0.5 rounded font-label text-[10px] transition-colors ${
                                    csvDiamondPriceMode === mode.id
                                      ? 'bg-light-primary text-light-on-primary'
                                      : 'text-light-on-surface-variant'
                                  }`}
                                >
                                  {mode.label}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="rounded border border-dashed border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col items-center text-center gap-gutter-sm">
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                            cloud_upload
                          </span>
                        </span>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-title text-label-lg text-light-on-surface">
                            Bulk {effectiveUploadCategory} CSV (All Details)
                          </span>
                          <span className="font-body text-label-sm text-light-on-surface-variant">
                            Upload .csv with full specs, Fancy Yellow, proportions, inclusions, Rap%, Cash%, $/ct &amp; media links
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-gutter-sm w-full pt-1">
                          <button
                            type="button"
                            onClick={() => handleDownloadTemplate(effectiveUploadCategory)}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container"
                          >
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              download
                            </span>
                            <span>Template CSV</span>
                          </button>
                          <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer">
                            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                              upload_file
                            </span>
                            <span>Upload CSV</span>
                            <input
                              type="file"
                              accept=".csv,.xlsx,.xls,.txt"
                              onChange={handleCsvFileChange}
                              className="sr-only"
                            />
                          </label>
                        </div>
                        <button
                          type="button"
                          onClick={handlePublishSampleBatch}
                          className="w-full py-1.5 px-3 rounded border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-secondary-container/30"
                        >
                          Quick Test: Publish Full-Detail {effectiveUploadCategory} Sample Batch
                        </button>
                        {uploadStatusMsg && (
                          <div className="w-full rounded border border-emerald-200 bg-emerald-50 px-3 py-2 flex items-center justify-between gap-2 text-left">
                            <span className="font-body text-label-sm text-emerald-900">
                              {uploadStatusMsg}
                            </span>
                            <button
                              type="button"
                              onClick={() => setActiveTab('stock')}
                              className="shrink-0 px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                            >
                              View Stock
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}

                  {/* Full-Detail CSV Column Template Preview */}
                  <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-title text-label-md text-light-on-surface">
                        {effectiveUploadCategory} Full CSV Columns
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopyTemplate(effectiveUploadCategory)}
                        className="px-2 py-0.5 rounded border border-light-outline-variant bg-light-surface font-label text-[11px] text-light-on-surface hover:border-light-primary"
                      >
                        Copy Header &amp; Sample
                      </button>
                    </div>
                    <pre className="rounded bg-light-surface border border-light-surface-container p-2 font-mono text-[10px] text-light-on-surface overflow-x-auto whitespace-pre-wrap break-all">
                      {SUPPLIER_CSV_TEMPLATES[effectiveUploadCategory].headers}
                      {'\n'}
                      {SUPPLIER_CSV_TEMPLATES[effectiveUploadCategory].sample}
                    </pre>
                    <p className="font-body text-[11px] text-light-on-surface-variant">
                      {SUPPLIER_CSV_TEMPLATES[effectiveUploadCategory].note}
                    </p>
                  </div>
                </div>
              )}

              {uploadMethod === 'ftp' && (
                !activeSupplierUploadPermission.allowApiFtpSync ? (
                  <p className="font-body text-label-sm text-light-on-surface-variant py-2">
                    FTP feed sync requires Admin permission in Supplier Data Permissions.
                  </p>
                ) : (
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                        dns
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-label-md text-light-on-surface truncate">
                          FTP · {activeSupplierUploadPermission.supplierName || 'Supplier Feed'}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                          ftp://feeds.ddeal.trade:21
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                      Ready
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-gutter-sm rounded bg-light-surface-container-low px-3 py-2">
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Username</span>
                      <span className="font-mono text-mono-sm text-light-on-surface truncate">
                        {(activeSupplierUploadPermission.supplierCode || 'supplier').toLowerCase()}_ftp
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Feed Path</span>
                      <span className="font-mono text-mono-sm text-light-on-surface truncate">/stock_feed.csv</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {ftpStatus}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setFtpStatus('Checked · Just now');
                        showToast('FTP feed checked');
                      }}
                      className="shrink-0 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                    >
                      Test &amp; Pull FTP
                    </button>
                  </div>
                </div>
                )
              )}

              {uploadMethod === 'sftp' && (
                !activeSupplierUploadPermission.allowApiFtpSync ? (
                  <p className="font-body text-label-sm text-light-on-surface-variant py-2">
                    SFTP encrypted sync requires Admin permission in Supplier Data Permissions.
                  </p>
                ) : (
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                        encrypted
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-label-md text-light-on-surface truncate">
                          SFTP · {activeSupplierUploadPermission.supplierName || 'Supplier Feed'}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                          sftp://feeds.ddeal.trade:2222
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                      SSH Key
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-gutter-sm rounded bg-light-surface-container-low px-3 py-2">
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Username</span>
                      <span className="font-mono text-mono-sm text-light-on-surface truncate">
                        {(activeSupplierUploadPermission.supplierCode || 'supplier').toLowerCase()}_sftp
                      </span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Feed Path</span>
                      <span className="font-mono text-mono-sm text-light-on-surface truncate">/sftp/stock_feed.csv</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {sftpStatus}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSftpStatus('SSH checked · Just now');
                        showToast('SFTP connection checked');
                      }}
                      className="shrink-0 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                    >
                      Test &amp; Pull SFTP
                    </button>
                  </div>
                </div>
                )
              )}

              {uploadMethod === 'api' && (
                !activeSupplierUploadPermission.allowApiFtpSync ? (
                  <p className="font-body text-label-sm text-light-on-surface-variant py-2">
                    REST API inventory sync requires Admin permission in Supplier Data Permissions.
                  </p>
                ) : (
                <div className="flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                        api
                      </span>
                      <div className="flex flex-col min-w-0">
                        <span className="font-title text-label-md text-light-on-surface truncate">
                          API · {activeSupplierUploadPermission.supplierName || 'Supplier Feed'}
                        </span>
                        <span className="font-mono text-mono-sm text-light-on-surface-variant truncate">
                          https://api.ddeal.trade/v2/supplier
                        </span>
                      </div>
                    </div>
                    <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                      Ready
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-gutter-sm rounded bg-light-surface-container-low px-3 py-2">
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant">API Key</span>
                      <span className="font-mono text-mono-sm text-light-on-surface truncate">Assigned by Admin</span>
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Supplier ID</span>
                      <span className="font-mono text-mono-sm text-light-on-surface truncate">
                        {activeSupplierUploadPermission.supplierCode || 'SUPPLIER'}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                      {apiStatus}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setApiStatus(`Synced just now · ${allowedStock.length} active`);
                        showToast('REST API inventory synchronized');
                      }}
                      className="shrink-0 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                    >
                      Sync API Now
                    </button>
                  </div>
                </div>
                )
              )}
            </div>

            {/* Sales Invoice Upload Card */}
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                    receipt_long
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-label-md text-light-on-surface truncate">
                      Sales Invoice Upload
                    </span>
                    <span className="font-body text-label-sm text-light-on-surface-variant truncate">
                      {invoiceAttachMsg}
                    </span>
                  </div>
                </div>
                <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-surface-container text-light-on-surface-variant font-mono text-label-sm">
                  PDF · JPG
                </span>
              </div>
              <div className="flex items-center gap-gutter-sm">
                <select
                  aria-label="Select sale order for invoice"
                  value={selectedSaleForInvoice}
                  onChange={(e) => setSelectedSaleForInvoice(e.target.value)}
                  className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  <option value="SAL-4410">SAL-4410 · $11,950</option>
                  <option value="SAL-4398">SAL-4398 · $8,420</option>
                </select>
                <label className="shrink-0 px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container cursor-pointer">
                  Upload Invoice
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleQuickInvoiceUpload}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            {/* Single Lot Add With All Details (Supplier) */}
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => setSingleOpen((prev) => !prev)}
                className="flex items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                    add_circle
                  </span>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-label-md text-light-on-surface truncate">
                      Add Single Lot (All Details)
                    </span>
                    <span className="font-body text-label-sm text-light-on-surface-variant truncate">
                      Enter {effectiveUploadCategory} lot with Fancy Color, Proportions, Rap% &amp; Media
                    </span>
                  </div>
                </div>
                <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                  {singleOpen ? 'expand_less' : 'expand_more'}
                </span>
              </button>

              {singleOpen && !activeSupplierUploadPermission.allowSingleLot && (
                <p className="font-body text-label-sm text-light-on-surface-variant pt-2 border-t border-light-surface-container">
                  Single lot entry is disabled by Admin. Ask Admin in Supplier Portal to enable it.
                </p>
              )}

              {singleOpen && activeSupplierUploadPermission.allowSingleLot && (
                <form onSubmit={handleAddSupplierSingleLot} className="grid grid-cols-2 gap-2 pt-2 border-t border-light-surface-container">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Stock ID</span>
                    <input
                      type="text"
                      placeholder="SUP-99105"
                      value={supStockId}
                      onChange={(e) => setSupStockId(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">Cert #</span>
                    <input
                      type="text"
                      placeholder="6492018412"
                      value={supCert}
                      onChange={(e) => setSupCert(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                    />
                  </label>
                  <label className="col-span-2 flex flex-col gap-1">
                    <span className="font-label text-[11px] text-light-on-surface-variant">
                      {effectiveUploadCategory === 'Diamonds'
                        ? 'Quick Spec (e.g. 2.10 Radiant Fancy Intense Yellow VS1)'
                        : 'Title / Specs'}
                    </span>
                    <input
                      type="text"
                      placeholder={
                        effectiveUploadCategory === 'Diamonds'
                          ? '2.10 Radiant Fancy Intense Orangy Yellow VS1'
                          : 'Emerald 2.85 ct Vivid Green Colombian'
                      }
                      value={supSpec}
                      onChange={(e) => handleSupSpecChange(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                    />
                  </label>

                  {effectiveUploadCategory === 'Diamonds' ? (
                    <>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] text-light-on-surface-variant">Origin</span>
                        <select
                          value={supOrigin}
                          onChange={(e) => {
                            const o = e.target.value as 'Natural' | 'Lab-Grown';
                            setSupOrigin(o);
                            setSupLab(o === 'Lab-Grown' ? 'IGI' : 'GIA');
                          }}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                        >
                          {activeSupplierUploadPermission.allowNaturalDiamonds && (
                            <option value="Natural">Natural</option>
                          )}
                          {activeSupplierUploadPermission.allowLabGrownDiamonds && (
                            <option value="Lab-Grown">Lab-Grown</option>
                          )}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] text-light-on-surface-variant">Carat</span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="1.52"
                          value={supCarat}
                          onChange={(e) => setSupCarat(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                      </label>

                      <div className="col-span-2 rounded border border-light-outline-variant bg-light-surface-container-low p-2 grid grid-cols-2 gap-1.5">
                        <div className="col-span-2 flex items-center justify-between">
                          <span className="font-label text-[11px] text-light-on-surface-variant">
                            {isSupFancyInput
                              ? 'Fancy Color · Per-Carat Pricing (No Rapaport)'
                              : `Pricing (Rap $${supLiveRapUsd.toLocaleString('en-US')}/ct)`}
                          </span>
                          <span className="font-mono text-[11px] text-light-primary tabular-nums">
                            {supEffectiveCarat.toFixed(2)} ct
                          </span>
                        </div>
                        {!isSupFancyInput && (
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Rap %</span>
                            <input
                              type="number"
                              step="0.5"
                              placeholder="-28"
                              value={supRapPct}
                              onChange={(e) => handleSupRapPctChange(e.target.value)}
                              className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-label-sm"
                            />
                          </label>
                        )}
                        <label className="flex flex-col gap-0.5">
                          <span className="font-label text-[10px] text-light-on-surface-variant">Price / ct ($)</span>
                          <input
                            type="number"
                            step="1"
                            placeholder={isSupFancyInput ? '14500' : '12600'}
                            value={supPerCt}
                            onChange={(e) => handleSupPerCtChange(e.target.value)}
                            className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-label-sm"
                          />
                        </label>
                        <label className="flex flex-col gap-0.5">
                          <span className="font-label text-[10px] text-light-on-surface-variant">Total USD ($)</span>
                          <input
                            type="number"
                            step="1"
                            placeholder={isSupFancyInput ? '30450' : '19152'}
                            value={supTotalPrice}
                            onChange={(e) => handleSupTotalPriceChange(e.target.value)}
                            className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-label-sm"
                          />
                        </label>
                        {!isSupFancyInput && (
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Cash %</span>
                            <input
                              type="number"
                              step="0.5"
                              placeholder="-2"
                              value={supCashPct}
                              onChange={(e) => setSupCashPct(e.target.value)}
                              className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-label-sm"
                            />
                          </label>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] text-light-on-surface-variant">Carat</span>
                        <input
                          type="number"
                          step="0.01"
                          placeholder="2.85"
                          value={supCarat}
                          onChange={(e) => setSupCarat(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] text-light-on-surface-variant">Total Price ($)</span>
                        <input
                          type="number"
                          placeholder="18200"
                          value={supTotalPrice}
                          onChange={(e) => setSupTotalPrice(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                      </label>
                    </>
                  )}

                  {activeSupplierUploadPermission.allowMediaAndCerts ? (
                    <>
                      <label className="col-span-2 flex flex-col gap-1">
                        <span className="font-label text-[11px] text-light-on-surface-variant">
                          {effectiveUploadCategory === 'Jewellery' ? 'Image 1 Link (Primary URL)' : 'Image Link (URL)'}
                        </span>
                        <input
                          type="url"
                          placeholder="https://cdn.ddeal.com/media/SUP-99105-1.jpg"
                          value={supImageLink}
                          onChange={(e) => setSupImageLink(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                      </label>
                      {effectiveUploadCategory === 'Jewellery' && (
                        <>
                          <label className="flex flex-col gap-1">
                            <span className="font-label text-[11px] text-light-on-surface-variant">Image 2 Link (URL)</span>
                            <input
                              type="url"
                              placeholder="https://cdn.ddeal.com/media/SUP-99105-2.jpg"
                              value={supImageLink2}
                              onChange={(e) => setSupImageLink2(e.target.value)}
                              className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                            />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="font-label text-[11px] text-light-on-surface-variant">Image 3 Link (URL)</span>
                            <input
                              type="url"
                              placeholder="https://cdn.ddeal.com/media/SUP-99105-3.jpg"
                              value={supImageLink3}
                              onChange={(e) => setSupImageLink3(e.target.value)}
                              className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                            />
                          </label>
                        </>
                      )}
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] text-light-on-surface-variant">Video 360° URL</span>
                        <input
                          type="url"
                          placeholder="https://cdn.ddeal.com/360/lot.mp4"
                          value={supVideoLink}
                          onChange={(e) => setSupVideoLink(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] text-light-on-surface-variant">Cert PDF URL</span>
                        <input
                          type="url"
                          placeholder="https://gia.edu/report-check..."
                          value={supCertLink}
                          onChange={(e) => setSupCertLink(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                      </label>
                    </>
                  ) : (
                    <p className="col-span-2 font-body text-[11px] text-light-on-surface-variant">
                      Cert &amp; media URL uploads are disabled by Admin.
                    </p>
                  )}

                  {effectiveUploadCategory === 'Diamonds' && (
                    <>
                      <div className="col-span-2 grid grid-cols-3 gap-1.5 items-end rounded border border-light-outline-variant bg-light-surface-container-low p-2">
                        <label className="flex flex-col gap-0.5">
                          <span className="font-label text-[10px] text-light-on-surface-variant">Shade</span>
                          <select
                            value={supShade}
                            onChange={(e) => setSupShade(e.target.value)}
                            className="rounded border border-light-outline-variant bg-light-surface px-1.5 py-1 font-body text-label-sm"
                          >
                            {DIAMOND_SHADE_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </label>
                        <label className="flex flex-col gap-0.5">
                          <span className="font-label text-[10px] text-light-on-surface-variant">Milky</span>
                          <select
                            value={supMilky}
                            onChange={(e) => setSupMilky(e.target.value)}
                            className="rounded border border-light-outline-variant bg-light-surface px-1.5 py-1 font-body text-label-sm"
                          >
                            {DIAMOND_MILKY_OPTIONS.map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </label>
                        <div className="flex flex-col gap-0.5">
                          <span className="font-label text-[10px] text-light-on-surface-variant">Auto BGM</span>
                          <div
                            className={`rounded border px-1.5 py-1 font-label text-label-sm text-center ${
                              supAutoBgm.isNoBgm
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                : 'border-amber-300 bg-amber-50 text-amber-800'
                            }`}
                          >
                            {supAutoBgm.isNoBgm ? 'No BGM' : 'Has BGM'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSupShowFullSpecs((p) => !p)}
                        className="col-span-2 flex items-center justify-between px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-primary"
                      >
                        <span>Fancy Color, Proportions, Inclusions &amp; Vault</span>
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          {supShowFullSpecs ? 'expand_less' : 'expand_more'}
                        </span>
                      </button>

                      {supShowFullSpecs && (
                        <div className="col-span-2 grid grid-cols-2 gap-1.5 pt-1">
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Shape</span>
                            <input
                              type="text"
                              value={supShape}
                              onChange={(e) => setSupShape(e.target.value)}
                              className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1 font-body text-label-sm"
                            />
                          </label>
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Color / Clarity</span>
                            <div className="grid grid-cols-2 gap-1">
                              <input
                                type="text"
                                value={supColor}
                                onChange={(e) => setSupColor(e.target.value)}
                                className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-label-sm"
                              />
                              <input
                                type="text"
                                value={supClarity}
                                onChange={(e) => setSupClarity(e.target.value)}
                                className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-label-sm"
                              />
                            </div>
                          </label>
                          <label className="col-span-2 flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">
                              Fancy Color / Intensity / Overtone
                            </span>
                            <div className="grid grid-cols-3 gap-1">
                              <select
                                value={supFancyColor}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setSupFancyColor(v);
                                  if (v && !supFancyIntensity) setSupFancyIntensity('Fancy');
                                }}
                                className="rounded border border-light-outline-variant bg-light-surface-container-low px-1 py-1 font-body text-label-sm"
                              >
                                <option value="">White (None)</option>
                                {FANCY_MAIN_COLOR_OPTIONS.map((fc) => (
                                  <option key={fc} value={fc}>{fc}</option>
                                ))}
                              </select>
                              <select
                                value={supFancyIntensity}
                                onChange={(e) => setSupFancyIntensity(e.target.value)}
                                className="rounded border border-light-outline-variant bg-light-surface-container-low px-1 py-1 font-body text-label-sm"
                              >
                                <option value="">Intensity</option>
                                {FANCY_INTENSITY_OPTIONS.map((fi) => (
                                  <option key={fi} value={fi}>{fi}</option>
                                ))}
                              </select>
                              <select
                                value={supFancyOvertone}
                                onChange={(e) => setSupFancyOvertone(e.target.value)}
                                className="rounded border border-light-outline-variant bg-light-surface-container-low px-1 py-1 font-body text-label-sm"
                              >
                                {FANCY_OVERTONE_OPTIONS.map((fo) => (
                                  <option key={fo} value={fo}>
                                    {fo === 'None' ? 'No Overtone' : fo}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </label>
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Cut / Pol / Sym</span>
                            <div className="grid grid-cols-3 gap-1">
                              <input type="text" value={supCut} onChange={(e) => setSupCut(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1 py-1 font-mono text-[11px]" />
                              <input type="text" value={supPolish} onChange={(e) => setSupPolish(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1 py-1 font-mono text-[11px]" />
                              <input type="text" value={supSymmetry} onChange={(e) => setSupSymmetry(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1 py-1 font-mono text-[11px]" />
                            </div>
                          </label>
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Fluorescence</span>
                            <input type="text" value={supFluor} onChange={(e) => setSupFluor(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-body text-label-sm" />
                          </label>
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Shade / Milky</span>
                            <div className="grid grid-cols-2 gap-1">
                              <select value={supShade} onChange={(e) => setSupShade(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-body text-label-sm">
                                {DIAMOND_SHADE_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                              <select value={supMilky} onChange={(e) => setSupMilky(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-body text-label-sm">
                                {DIAMOND_MILKY_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>{opt}</option>
                                ))}
                              </select>
                            </div>
                          </label>
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Lab / Vault City</span>
                            <div className="grid grid-cols-2 gap-1">
                              <input type="text" value={supLab} onChange={(e) => setSupLab(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-label-sm" />
                              <input type="text" value={supLocation} onChange={(e) => setSupLocation(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-body text-label-sm" />
                            </div>
                          </label>
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Measurements</span>
                            <input type="text" placeholder="7.38 × 7.41 × 4.54 mm" value={supMeasurements} onChange={(e) => setSupMeasurements(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-label-sm" />
                          </label>
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Depth % / Table %</span>
                            <div className="grid grid-cols-2 gap-1">
                              <input type="number" step="0.1" placeholder="61.5" value={supDepthPct} onChange={(e) => setSupDepthPct(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-label-sm" />
                              <input type="number" step="0.1" placeholder="57" value={supTablePct} onChange={(e) => setSupTablePct(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-label-sm" />
                            </div>
                          </label>
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Crown Ang / Ht</span>
                            <div className="grid grid-cols-2 gap-1">
                              <input type="number" step="0.1" placeholder="34.5" value={supCrownAngle} onChange={(e) => setSupCrownAngle(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-label-sm" />
                              <input type="number" step="0.1" placeholder="15.0" value={supCrownHeight} onChange={(e) => setSupCrownHeight(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-label-sm" />
                            </div>
                          </label>
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Pav Ang / Dep</span>
                            <div className="grid grid-cols-2 gap-1">
                              <input type="number" step="0.1" placeholder="40.8" value={supPavAngle} onChange={(e) => setSupPavAngle(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-label-sm" />
                              <input type="number" step="0.1" placeholder="43.0" value={supPavDepth} onChange={(e) => setSupPavDepth(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-mono text-label-sm" />
                            </div>
                          </label>
                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Girdle / Culet</span>
                            <div className="grid grid-cols-2 gap-1">
                              <input type="text" value={supGirdle} onChange={(e) => setSupGirdle(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-body text-label-sm" />
                              <input type="text" value={supCulet} onChange={(e) => setSupCulet(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-body text-label-sm" />
                            </div>
                          </label>
                          <label className="col-span-2 flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Inclusions (Black / White / Open)</span>
                            <div className="grid grid-cols-3 gap-1">
                              <input type="text" value={supBlackInc} onChange={(e) => setSupBlackInc(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-body text-label-sm" />
                              <input type="text" value={supWhiteInc} onChange={(e) => setSupWhiteInc(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-body text-label-sm" />
                              <input type="text" value={supOpenInc} onChange={(e) => setSupOpenInc(e.target.value)} className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1 font-body text-label-sm" />
                            </div>
                          </label>
                          <div className="col-span-2 flex items-center gap-4 pt-0.5">
                            <label className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
                              <input type="checkbox" checked={supEyeClean} onChange={(e) => setSupEyeClean(e.target.checked)} className="accent-light-primary" />
                              Eye Clean
                            </label>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-label text-label-sm ${
                                supAutoBgm.isNoBgm
                                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                                  : 'border-amber-300 bg-amber-50 text-amber-800'
                              }`}
                            >
                              {supAutoBgm.isNoBgm
                                ? 'Auto: No BGM (Shade & Milky None)'
                                : `Auto: BGM (${supAutoBgm.shade} / ${supAutoBgm.milky})`}
                            </span>
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {supSingleError && (
                    <p className="col-span-2 font-body text-label-sm text-light-error">{supSingleError}</p>
                  )}
                  {supSingleSuccess && (
                    <div className="col-span-2 rounded border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 flex items-center justify-between gap-2">
                      <span className="font-body text-label-sm text-emerald-900">{supSingleSuccess}</span>
                      <button
                        type="button"
                        onClick={() => setActiveTab('stock')}
                        className="shrink-0 px-2 py-0.5 rounded bg-light-primary text-light-on-primary font-label text-[11px]"
                      >
                        View Stock
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="col-span-2 py-2 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                  >
                    Publish Lot to Feed
                  </button>
                </form>
              )}
            </div>
          </section>
        )}

        {/* STOCK TAB */}
        {activeTab === 'stock' && (
          <section aria-label="My uploaded stock" className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">
                My Supplier Stock Only
              </h2>
              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                {visibleStock.length} Showing
              </span>
            </div>

            <div className="rounded bg-light-secondary-container text-light-on-secondary-container px-3 py-1.5 flex items-center justify-between gap-2">
              <span className="font-label text-label-sm truncate">
                Approved:{' '}
                {approvedCategoryLabels.length > 0
                  ? approvedCategoryLabels.join(' · ')
                  : 'None'}
              </span>
              <span className="font-mono text-mono-sm opacity-80 shrink-0">
                {activeSupplierUploadPermission.supplierCode}
              </span>
            </div>

            {/* Category Tabs */}
            {(() => {
              const tabs: Array<{ id: StockCatFilter; label: string }> = [
                { id: 'all', label: `All (${allowedStock.length})` },
                ...(canUploadDiamonds ? [{ id: 'diamonds' as const, label: 'Diamonds' }] : []),
                ...(canUploadGems ? [{ id: 'gems' as const, label: 'Gems' }] : []),
                ...(canUploadJewellery ? [{ id: 'jewellery' as const, label: 'Jewellery' }] : []),
              ];
              return (
                <div
                  role="tablist"
                  aria-label="Stock categories"
                  className={`grid gap-1 rounded-md bg-light-surface-container-low p-1 border border-light-outline-variant ${
                    tabs.length === 1
                      ? 'grid-cols-1'
                      : tabs.length === 2
                        ? 'grid-cols-2'
                        : tabs.length === 3
                          ? 'grid-cols-3'
                          : 'grid-cols-4'
                  }`}
                >
                  {tabs.map((tab) => {
                    const active = stockCatFilter === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setStockCatFilter(tab.id)}
                        className={`py-1.5 rounded font-label text-label-sm text-center transition-colors ${
                          active
                            ? 'bg-light-primary text-light-on-primary'
                            : 'text-light-on-surface-variant hover:text-light-on-surface'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              );
            })()}

            {/* Search & Status Filter */}
            <div className="flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface px-3 py-2">
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                search
              </span>
              <input
                type="text"
                value={stockSearch}
                onChange={(e) => setStockSearch(e.target.value)}
                placeholder="Search SUP ID, shape, lab..."
                aria-label="Search uploaded stock"
                className="flex-1 bg-transparent border-0 p-0 font-body text-label-md text-light-on-surface focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-gutter-xs overflow-x-auto pb-1 no-scrollbar">
              {(['all', 'Available', 'On Memo', 'Pending QC'] as const).map((st) => {
                const active = stockStatusFilter === st;
                return (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStockStatusFilter(st)}
                    className={`px-3 py-1 rounded-full font-label text-label-sm shrink-0 ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'border border-light-outline-variant bg-light-surface text-light-on-surface'
                    }`}
                  >
                    {st === 'all' ? 'All Status' : st}
                  </button>
                );
              })}
            </div>

            {/* Bulk Select & Remove Bar */}
            {visibleStock.length > 0 && (
              <div className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2">
                <button
                  type="button"
                  onClick={() => {
                    const visibleIds = visibleStock.map((s) => s.id);
                    const allSelected = visibleIds.every((id) => selectedRemoveIds.includes(id));
                    setSelectedRemoveIds(allSelected ? [] : visibleIds);
                  }}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  {visibleStock.every((s) => selectedRemoveIds.includes(s.id))
                    ? 'Clear Selection'
                    : `Select All (${visibleStock.length})`}
                </button>
                {selectedRemoveIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const targets = supplierStock
                        .filter((s) => selectedRemoveIds.includes(s.id))
                        .map((s) => ({
                          category: s.category,
                          id: s.id,
                          stockId: s.stockId,
                        }));
                      removeStockItems(targets);
                      setSelectedRemoveIds([]);
                      setConfirmRemoveId(null);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-error text-white font-label text-label-sm"
                  >
                    <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                      delete_outline
                    </span>
                    <span>Remove Selected ({selectedRemoveIds.length})</span>
                  </button>
                )}
              </div>
            )}

            {/* Stock Cards */}
            <div className="flex flex-col gap-gutter-sm">
              {visibleStock.length === 0 ? (
                <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center flex flex-col items-center gap-1.5">
                  <span className="material-symbols-outlined text-title-lg text-light-outline" aria-hidden="true">
                    inventory_2
                  </span>
                  <p className="font-title text-label-md text-light-on-surface">
                    No supplier stock items found
                  </p>
                  <p className="font-body text-label-sm text-light-on-surface-variant">
                    Upload new stock in the Upload tab or adjust your filters.
                  </p>
                </div>
              ) : (
                visibleStock.map((item) => {
                const isExpanded = expandedStockId === item.id;
                const isEditing = editingStockId === item.id;
                const fancyInfo =
                  item.category === 'diamonds' && item.color
                    ? extractFancyParts({
                        color: item.color,
                        fancyColor: item.fancyColor,
                        fancyIntensity: item.fancyIntensity,
                        fancyOvertone: item.fancyOvertone,
                      })
                    : null;
                const isFancyDiamond = Boolean(fancyInfo?.isFancy);
                const certHref = item.certNumber
                  ? getDirectCertUrl(item.lab, item.certNumber, item.certUrl)
                  : item.certUrl;

                return (
                  <article
                    key={item.id}
                    className="rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <input
                          type="checkbox"
                          aria-label={`Select ${item.stockId} for removal`}
                          checked={selectedRemoveIds.includes(item.id)}
                          onChange={(e) => {
                            setSelectedRemoveIds((prev) =>
                              e.target.checked
                                ? [...prev, item.id]
                                : prev.filter((id) => id !== item.id)
                            );
                          }}
                          className="accent-light-primary w-4 h-4 rounded"
                        />
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {item.stockId}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                          {item.lab}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-sm font-label text-label-sm ${
                            item.status === 'On Memo'
                              ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                              : item.status === 'Pending QC'
                                ? 'bg-light-surface-container-high text-light-on-surface-variant'
                                : 'bg-light-surface-container text-light-primary'
                          }`}
                        >
                          {item.status}
                        </span>
                        {item.location && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-surface-container-low font-label text-[10px] text-light-on-surface-variant">
                            {item.location}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.live}
                        aria-label={`Toggle listing ${item.stockId}`}
                        onClick={() => {
                          toggleSupplierStockLive(item.id);
                          showToast(`${item.stockId} ${item.live ? 'paused' : 'live on feed'}`);
                        }}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          item.live ? 'bg-light-primary' : 'bg-light-outline-variant'
                        }`}
                      >
                        <span
                          className={`pointer-events-none inline-block h-4 w-4 rounded-full shadow transition ${
                            item.live ? 'translate-x-4 bg-light-on-primary' : 'translate-x-0 bg-light-surface'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex items-start gap-2.5">
                      {item.image && (
                        <AssetImage
                          src={item.image}
                          alt={item.title}
                          className="w-12 h-12 rounded border border-light-outline-variant object-cover shrink-0 bg-light-surface-container-low"
                        />
                      )}
                      <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                        <h3 className="font-title text-title-md text-light-on-surface">
                          {item.title}
                        </h3>
                        <p className="font-body text-body-sm text-light-on-surface-variant">
                          {item.specs}
                        </p>
                      </div>
                    </div>

                    {/* Full Detail Toggle Bar */}
                    <button
                      type="button"
                      onClick={() => setExpandedStockId(isExpanded ? null : item.id)}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-primary hover:border-light-primary"
                    >
                      <span>{isExpanded ? 'Hide All Details' : 'View All Details'}</span>
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        {isExpanded ? 'expand_less' : 'expand_more'}
                      </span>
                    </button>

                    {/* Expanded Full Details Grid */}
                    {isExpanded && (
                      <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-2.5 flex flex-col gap-2">
                        <div className="grid grid-cols-2 gap-1.5 text-left">
                          {item.category === 'diamonds' ? (
                            [
                              { label: 'Origin / Vault', val: `${item.origin || 'Natural'} · ${item.location || 'Mumbai'}` },
                              { label: 'Cert #', val: `${item.lab} #${item.certNumber || '—'}` },
                              { label: 'Shape / Carat', val: `${item.shape || 'Round'} · ${item.carat ? `${item.carat.toFixed(2)} ct` : '—'}` },
                              { label: 'Color / Clarity', val: `${item.color || '—'} · ${item.clarity || '—'}` },
                              ...(fancyInfo?.isFancy
                                ? [
                                    { label: 'Fancy Color / Int.', val: `${fancyInfo.fancyColor || 'Yellow'} · ${fancyInfo.fancyIntensity || 'Fancy'}` },
                                    { label: 'Fancy Overtone', val: fancyInfo.fancyOvertone || 'None' },
                                  ]
                                : []),
                              { label: 'Cut / Pol / Sym', val: `${item.cut || 'EX'} / ${item.polish || 'EX'} / ${item.symmetry || 'EX'}` },
                              {
                                label: 'Fluor / Shade / Milky',
                                val: (() => {
                                  const sm = resolveDiamondShadeMilkyBgm({ shade: item.shade, milky: item.milky });
                                  return `${item.fluorescence || 'None'} · ${sm.isNoBgm && !item.bgm ? 'No BGM' : `BGM (${sm.shade}/${sm.milky})`}`;
                                })(),
                              },
                              { label: 'Measurements', val: item.measurements || '—' },
                              { label: 'Depth / Table', val: `${item.depthPct ?? '—'}% / ${item.tablePct ?? '—'}%` },
                              { label: 'Crown Ang / Ht', val: `${item.crownAngle ?? '—'}° / ${item.crownHeight ?? '—'}%` },
                              { label: 'Pavilion Ang / Dep', val: `${item.pavilionAngle ?? '—'}° / ${item.pavilionDepth ?? '—'}%` },
                              { label: 'Girdle / Culet', val: `${item.girdle || 'Medium'} / ${item.culet || 'None'}` },
                              { label: 'Inclusions (B/W/O)', val: `${item.blackInclusion || 'None'} / ${item.whiteInclusion || 'None'} / ${item.openInclusion || 'None'}` },
                              { label: 'Eye Clean', val: item.eyeClean === false ? 'No' : 'Yes' },
                              isFancyDiamond
                                ? {
                                    label: 'Pricing ($/ct · Total USD)',
                                    val: `${item.pricePerCarat ? `$${item.pricePerCarat.toLocaleString()}/ct` : item.perCaratLabel} · $${item.totalPrice.toLocaleString()} USD`,
                                  }
                                : {
                                    label: 'Rap List / Rap % / Cash %',
                                    val: `${item.rapListPrice ? `$${item.rapListPrice.toLocaleString()}/ct` : '—'} · ${item.rapPct !== undefined ? `${item.rapPct}%` : '—'} · ${item.cashPct !== undefined ? `Cash ${item.cashPct}%` : '—'}`,
                                  },
                            ].map((d) => (
                              <div key={d.label} className="rounded bg-light-surface px-2 py-1.5 border border-light-surface-container">
                                <div className="font-label text-[10px] text-light-on-surface-variant">
                                  {d.label}
                                </div>
                                <div className="font-mono text-[11px] text-light-on-surface break-words">
                                  {d.val}
                                </div>
                              </div>
                            ))
                          ) : (
                            [
                              { label: 'Lab / Cert #', val: `${item.lab} · ${item.certNumber || '—'}` },
                              { label: 'Vault City', val: item.location || 'Mumbai' },
                              ...(item.carat ? [{ label: 'Weight', val: `${item.carat.toFixed(2)} ct` }] : []),
                              ...(item.measurements ? [{ label: 'Measurements', val: item.measurements }] : []),
                              ...(item.extraDetails || []).map((ex) => ({ label: ex.label, val: ex.value })),
                            ].map((d) => (
                              <div key={d.label} className="rounded bg-light-surface px-2 py-1.5 border border-light-surface-container">
                                <div className="font-label text-[10px] text-light-on-surface-variant">
                                  {d.label}
                                </div>
                                <div className="font-mono text-[11px] text-light-on-surface break-words">
                                  {d.val}
                                </div>
                              </div>
                            ))
                          )}
                        </div>

                        {(certHref || item.videoUrl || item.image) && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            {certHref && (
                              <a
                                href={certHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-[11px] text-light-primary hover:border-light-primary"
                              >
                                {item.lab} Certificate ↗
                              </a>
                            )}
                            {item.videoUrl && (
                              <a
                                href={item.videoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-[11px] text-light-primary hover:border-light-primary"
                              >
                                360° Video ↗
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Inline Full Price Editor */}
                    {isEditing ? (
                      <div className="rounded border border-light-primary/40 bg-light-surface-container-low p-2.5 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-title text-label-md text-light-primary">
                            {isFancyDiamond ? 'Change Price ($/ct & Total USD)' : 'Change Wholesale Price'}
                          </span>
                          {item.category === 'diamonds' && !isFancyDiamond && draftRapListUsd > 0 && (
                            <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                              Rap: ${draftRapListUsd.toLocaleString('en-US')}/ct
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-1.5">
                          {item.category === 'diamonds' && !isFancyDiamond && (
                            <label className="flex flex-col gap-0.5">
                              <span className="font-label text-[10px] text-light-on-surface-variant">Rap %</span>
                              <input
                                type="number"
                                step="0.5"
                                value={draftRapPct}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  setDraftRapPct(raw);
                                  const pct = parseFloat(raw);
                                  const ct = item.carat && item.carat > 0 ? item.carat : 1;
                                  if (Number.isFinite(pct) && draftRapListUsd > 0) {
                                    const perCt = Math.max(
                                      1,
                                      Math.round(draftRapListUsd * Math.max(0.005, 1 + pct / 100))
                                    );
                                    setDraftPerCarat(String(perCt));
                                    setDraftPrice(String(Math.round(perCt * ct)));
                                  }
                                }}
                                aria-label="Rap percentage"
                                className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-mono-sm"
                              />
                            </label>
                          )}

                          {item.carat && item.carat > 0 && item.category !== 'jewellery' && (
                            <label className="flex flex-col gap-0.5">
                              <span className="font-label text-[10px] text-light-on-surface-variant">Price / ct ($)</span>
                              <input
                                type="number"
                                step="1"
                                value={draftPerCarat}
                                onChange={(e) => {
                                  const raw = e.target.value;
                                  setDraftPerCarat(raw);
                                  const perCt = parseFloat(raw);
                                  const ct = item.carat && item.carat > 0 ? item.carat : 1;
                                  if (Number.isFinite(perCt) && perCt > 0) {
                                    setDraftPrice(String(Math.round(perCt * ct)));
                                    if (!isFancyDiamond && draftRapListUsd > 0) {
                                      setDraftRapPct(
                                        String(Number((((perCt / draftRapListUsd) - 1) * 100).toFixed(2)))
                                      );
                                    }
                                  }
                                }}
                                aria-label="Price per carat"
                                className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-mono-sm"
                              />
                            </label>
                          )}

                          <label className="flex flex-col gap-0.5">
                            <span className="font-label text-[10px] text-light-on-surface-variant">Total Price ($)</span>
                            <input
                              type="number"
                              step="1"
                              value={draftPrice}
                              onChange={(e) => {
                                const raw = e.target.value;
                                setDraftPrice(raw);
                                const total = parseFloat(raw);
                                const ct = item.carat && item.carat > 0 ? item.carat : 0;
                                if (Number.isFinite(total) && total > 0 && ct > 0) {
                                  const perCt = Math.max(1, Math.round(total / ct));
                                  setDraftPerCarat(String(perCt));
                                  if (!isFancyDiamond && draftRapListUsd > 0) {
                                    setDraftRapPct(
                                      String(Number((((perCt / draftRapListUsd) - 1) * 100).toFixed(2)))
                                    );
                                  }
                                }
                              }}
                              aria-label="New wholesale total price"
                              className="rounded border border-light-primary bg-light-surface px-2 py-1 font-mono text-mono-sm"
                            />
                          </label>

                          {!isFancyDiamond && (
                            <label className="flex flex-col gap-0.5">
                              <span className="font-label text-[10px] text-light-on-surface-variant">Cash %</span>
                              <input
                                type="number"
                                step="0.5"
                                placeholder="-2"
                                value={draftCashPct}
                                onChange={(e) => setDraftCashPct(e.target.value)}
                                aria-label="Cash percentage"
                                className="rounded border border-light-outline-variant bg-light-surface px-2 py-1 font-mono text-mono-sm"
                              />
                            </label>
                          )}
                        </div>

                        <div className="flex items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setEditingStockId(null)}
                            className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm"
                          >
                            Cancel
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              updateSupplierStockPrice(item.id, {
                                totalPrice: Number(draftPrice),
                                pricePerCarat: draftPerCarat ? Number(draftPerCarat) : undefined,
                                rapPct: !isFancyDiamond && draftRapPct !== '' ? Number(draftRapPct) : undefined,
                                cashPct: !isFancyDiamond && draftCashPct !== '' ? Number(draftCashPct) : undefined,
                              });
                              setEditingStockId(null);
                            }}
                            className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                          >
                            Save Price
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-surface-container">
                        <div className="flex flex-col">
                          <div className="flex items-baseline gap-2 flex-wrap">
                            <span className="font-mono text-title-lg text-light-on-surface tabular-nums">
                              ${item.totalPrice.toLocaleString()}
                            </span>
                            <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                              {item.perCaratLabel}
                            </span>
                          </div>
                          {!isFancyDiamond && (item.rapPct !== undefined || item.cashPct !== undefined) && (
                            <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
                              {item.rapPct !== undefined && (
                                <span className="text-light-tertiary">{item.rapPct}% Rap</span>
                              )}
                              {item.cashPct !== undefined && (
                                <span className="text-emerald-700">Cash {item.cashPct}%</span>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                          {item.status === 'On Memo' && (
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTab('portal');
                                setTxnFilter('memo');
                              }}
                              className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low"
                            >
                              View Memo
                            </button>
                          )}
                          {activeSupplierUploadPermission.allowPriceEdit ? (
                            <button
                              type="button"
                              onClick={() => openPriceEditor(item)}
                              className="px-2.5 py-1.5 rounded border border-light-primary bg-light-surface font-label text-label-sm text-light-primary hover:bg-light-secondary-container/30"
                            >
                              Change Price
                            </button>
                          ) : (
                            <span className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-[11px] text-light-on-surface-variant">
                              Price Edit Locked
                            </span>
                          )}
                          {confirmRemoveId === item.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  removeSupplierStockItem(item.id);
                                  setConfirmRemoveId(null);
                                  setSelectedRemoveIds((prev) => prev.filter((id) => id !== item.id));
                                }}
                                className="px-2.5 py-1.5 rounded bg-light-error text-white font-label text-label-sm"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveId(null)}
                                className="px-2 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Remove stock ${item.stockId}`}
                              onClick={() => setConfirmRemoveId(item.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-light-error/40 bg-light-surface font-label text-label-sm text-light-error hover:bg-light-error-container/20"
                            >
                              <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                                delete_outline
                              </span>
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
              )}
            </div>
          </section>
        )}

        {/* PAYOUT TAB */}
        {activeTab === 'payout' && (
          <section aria-label="Supplier invoice and payout" className="flex flex-col gap-gutter-sm">
            {/* 2-Step Pipeline Pill Bar */}
            <div className="grid grid-cols-2 gap-1.5 rounded-md border border-light-outline-variant bg-light-surface-container-low p-1 text-center">
              <div className="rounded bg-light-primary text-light-on-primary py-1.5 px-1">
                <span className="font-label text-label-sm">1. Invoice Upload</span>
              </div>
              <div
                className={`rounded py-1.5 px-1 ${
                  activeInvoice?.status === 'Approved & Paid'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface text-light-on-surface-variant'
                }`}
              >
                <span className="font-label text-label-sm">2. Payment</span>
              </div>
            </div>

            {/* Step 1: Split Left (Invoice Upload) & Right (Details + Currency) */}
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-md">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">
                  1. Supplier Invoice Upload
                </h2>
                <span className="font-mono text-mono-sm text-light-primary">
                  {activeInvoice?.id || 'INV-2026-319'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm items-stretch">
                {/* Left Side: Invoice Upload */}
                <div className="rounded border border-dashed border-light-outline-variant bg-light-surface-container-low p-3 flex flex-col items-center justify-between text-center gap-gutter-sm">
                  <span className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-secondary-container text-light-on-secondary-container">
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      picture_as_pdf
                    </span>
                  </span>
                  <div className="flex flex-col gap-0.5 min-w-0 w-full">
                    <span className="font-title text-label-md text-light-on-surface truncate">
                      {invoiceFileLabel}
                    </span>
                    <span className="font-body text-label-sm text-light-on-surface-variant">
                      PDF / JPG · Max 10MB
                    </span>
                  </div>
                  <label className="w-full px-2.5 py-1.5 rounded border border-light-primary text-light-primary font-label text-label-md hover:bg-light-secondary-container/40 cursor-pointer">
                    Upload File
                    <input
                      type="file"
                      accept=".pdf,.jpg,.jpeg,.png"
                      onChange={handleSplitInvoiceUpload}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Right Side: All Details & Currency Select */}
                <div className="rounded border border-light-outline-variant bg-light-surface p-2.5 flex flex-col justify-between gap-gutter-sm">
                  <dl className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-1">
                      <dt className="font-label text-label-sm text-light-on-surface-variant">Sale Ref</dt>
                      <dd className="font-mono text-mono-sm text-light-on-surface">
                        {activeInvoice?.saleRef || '—'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <dt className="font-label text-label-sm text-light-on-surface-variant">Stock</dt>
                      <dd className="font-mono text-mono-sm text-light-on-surface">
                        {activeInvoice?.stockId || '—'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <dt className="font-label text-label-sm text-light-on-surface-variant">Stone</dt>
                      <dd className="font-label text-label-sm text-light-on-surface truncate">
                        {activeInvoice?.stoneTitle || 'No invoice selected'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <dt className="font-label text-label-sm text-light-on-surface-variant">Tax (LUT)</dt>
                      <dd className="font-mono text-mono-sm text-light-on-surface">
                        {activeInvoice?.taxLabel || '0%'}
                      </dd>
                    </div>
                  </dl>

                  <div className="flex flex-col gap-1 pt-1.5 border-t border-light-surface-container">
                    <label
                      htmlFor="sup-payout-currency"
                      className="font-label text-label-sm text-light-on-surface-variant"
                    >
                      Currency
                    </label>
                    <select
                      id="sup-payout-currency"
                      value={payoutCurrency}
                      onChange={(e) => setPayoutCurrency(e.target.value as PayoutCurrencyCode)}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="AED">AED (د.إ)</option>
                      <option value="INR">INR (₹)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>

                  <div className="flex items-baseline justify-between pt-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Total</span>
                    <span className="font-mono text-mono-md text-light-primary tabular-nums">
                      {rateInfo.symbol}
                      {convertedTotal}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (activeInvoice) {
                    submitSupplierInvoice(activeInvoice.id, invoiceFileLabel, payoutCurrency);
                  }
                }}
                className="w-full px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
              >
                Upload &amp; Send Direct to Admin
              </button>
              <p className="font-body text-label-sm text-light-on-surface-variant text-center">
                {activeInvoice?.status === 'Approved & Paid'
                  ? 'Approved & Paid by DDEAL Admin.'
                  : 'Goes direct to DDEAL Admin · Shows in Payment once approved'}
              </p>
            </div>

            {/* Step 2: Supplier Payment */}
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface">
                  2. Supplier Payment
                </h2>
                <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                  {approvedInvoices.length} Approved
                </span>
              </div>

              {supplierInvoices.map((inv) => {
                const paid = inv.status === 'Approved & Paid';
                return (
                  <div
                    key={inv.id}
                    className={`rounded px-3 py-2.5 flex items-center justify-between gap-2 ${
                      paid
                        ? 'bg-light-surface-container-low'
                        : 'border-t border-light-surface-container pt-2.5'
                    }`}
                  >
                    <div className="flex flex-col min-w-0">
                      <span
                        className={`font-mono text-mono-sm tabular-nums ${
                          paid ? 'text-light-on-surface' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {inv.saleRef} · {inv.id}
                      </span>
                      <span
                        className={`font-body text-label-sm ${
                          paid ? 'text-light-primary' : 'text-light-on-surface-variant'
                        }`}
                      >
                        {paid
                          ? `Approved by Admin · Paid (${inv.utrRef || 'UTR-90481274'})`
                          : 'Shows here once Admin approves'}
                      </span>
                    </div>
                    <span
                      className={`font-mono tabular-nums shrink-0 ${
                        paid
                          ? 'text-mono-md text-light-primary'
                          : 'text-title-lg text-light-on-surface-variant'
                      }`}
                    >
                      +${inv.amountUsd.toLocaleString()}.00
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>

      {/* Supplier 4-Tab Bottom Navigation */}
      <nav
        aria-label="Supplier navigation"
        className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto bg-light-surface border-t border-light-outline-variant grid grid-cols-4 py-1.5"
      >
        {(
          [
            { id: 'portal', label: 'Portal', icon: 'storefront' },
            { id: 'upload', label: 'Upload', icon: 'cloud_upload' },
            { id: 'stock', label: 'Stock', icon: 'inventory_2' },
            { id: 'payout', label: 'Payout', icon: 'receipt_long' },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center justify-center gap-0.5 py-1 ${
                active
                  ? 'text-light-primary'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span
                className="material-symbols-outlined text-title-lg"
                style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                {tab.icon}
              </span>
              <span className="font-label text-label-sm">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
