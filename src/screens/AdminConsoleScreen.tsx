import React, { useEffect, useRef, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { AdminMarkupManager } from '../components/AdminMarkupManager';
import { AdminUserManagementPanel } from '../components/AdminUserManagementPanel';
import { RapaportManagerPanel } from '../components/RapaportManagerPanel';
import { useApp } from '../context/AppContext';
import { AdminStockCategory } from '../types';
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

const SAMPLE_CSV_FORMATS: Record<
  AdminStockCategory,
  { fileName: string; headers: string; sample: string; note: string }
> = {
  Diamonds: {
    fileName: 'ddeal_diamonds_full_template.csv',
    headers:
      'StockID,Origin,Shape,Carat,Color,FancyColor,FancyIntensity,FancyOvertone,Clarity,Cut,Polish,Symmetry,Fluorescence,Shade,Milky,BGM,Lab,CertNumber,Status,Location,Measurements,DepthPct,TablePct,CrownAngle,CrownHeight,PavilionAngle,PavilionDepth,Girdle,Culet,BlackInclusion,WhiteInclusion,OpenInclusion,EyeClean,RapPct,CashPct,PricePerCarat,TotalPrice,ImageLink,VideoLink,CertLink,MemoName,CustomerName,BadgeTag',
    sample:
      'DDEAL-88421,Natural,Round,1.52,D,,,,VVS1,EX,EX,EX,None,None,None,No,GIA,6492018412,Available,Mumbai,7.38 x 7.41 x 4.54 mm,61.4,57,34.5,15.0,40.8,43.0,Medium,None,None,None,None,Yes,-26,-2,8210,12480,https://cdn.ddeal.com/media/DDEAL-88421.jpg,https://cdn.ddeal.com/360/DDEAL-88421.mp4,https://www.gia.edu/report-check?reportno=6492018412,MEM-DEL-01,Kapadia Jewels,New Upload\n' +
      'DDEAL-88422,Natural,Radiant,2.10,Fancy Intense Orangy Yellow,Yellow,Intense,Orangy,VS1,EX,EX,EX,Faint,None,None,No,GIA,6492018999,Available,Mumbai,8.35 x 6.42 x 4.38 mm,68.2,63,34.4,14.2,40.9,43.3,Medium,None,None,None,None,Yes,,-2,14500,30450,https://cdn.ddeal.com/media/DDEAL-88422.jpg,https://cdn.ddeal.com/360/DDEAL-88422.mp4,https://www.gia.edu/report-check?reportno=6492018999,,,Fancy Yellow',
    note: 'Includes Shade & Milky columns: Shade=None + Milky=None automatically sets No BGM; any other value marks BGM. Also supports White/Fancy Color, MemoName & CustomerName.',
  },
  Gems: {
    fileName: 'ddeal_gems_full_template.csv',
    headers:
      'StockID,Variety,Carat,ColorTone,Origin,Treatment,CutShape,Measurements,Transparency,Lab,CertNumber,Status,Location,PricePerCarat,TotalPrice,ImageLink,VideoLink,CertLink,MemoName,CustomerName,BadgeTag',
    sample:
      'DDEAL-G1042,Emerald,2.85,Vivid Muzo Green,Colombian,Minor Oil,Octagonal Step,9.4 x 7.2 x 5.3 mm,Eye Clean,SSEF,112948,Available,Mumbai,6386,18200,https://cdn.ddeal.com/media/DDEAL-G1042.jpg,https://cdn.ddeal.com/360/DDEAL-G1042.mp4,https://www.ssef.ch/cert/112948,MEM-GEM-02,Kapadia Jewels,New Upload',
    note: 'Includes Variety, Origin, Treatment, CutShape, Transparency, Lab, ImageLink, VideoLink, CertLink, MemoName & CustomerName.',
  },
  Jewellery: {
    fileName: 'ddeal_jewellery_full_template.csv',
    headers:
      'StockID,Category,Origin,Title,Metal,SettingStyle,TotalCarat,CenterStone,SideStones,GrossWeight,Sizing,HallmarkLab,CertNumber,Status,Location,AvailabilityLabel,TotalPrice,ImageLink,ImageLink2,ImageLink3,VideoLink,CertLink,MemoName,CustomerName,BadgeTag',
    sample:
      'DDEAL-J5188,Bracelet,Natural,5.00 ctw Diamond Tennis Bracelet,18K White Gold,4-Prong Basket,5.00,E-F VS1 Natural Round,100% Natural EX Cut,11.4 g,7.0 inch,IGI,4920118,Available,Mumbai,In Vault · Ready to Ship,6850,https://cdn.ddeal.com/media/DDEAL-J5188-1.jpg,https://cdn.ddeal.com/media/DDEAL-J5188-2.jpg,https://cdn.ddeal.com/media/DDEAL-J5188-3.jpg,https://cdn.ddeal.com/360/DDEAL-J5188.mp4,https://www.igi.org/verify.php?r=4920118,MEM-JW-01,Kapadia Jewels,New Upload',
    note: 'Includes 3 Images (ImageLink, ImageLink2, ImageLink3), 1 Video (VideoLink), Certificate (CertLink), MemoName & CustomerName.',
  },
};

export const AdminConsoleScreen: React.FC = () => {
  const {
    adminConsoleTab,
    setAdminConsoleTab,
    navigateTo,
    setChatOpen,
    kycApplicants,
    registeredUsers,
    promoteKycApplicantToMarkup,
    rejectKycApplicant,
    removeKycApplicant,
    stockBatches,
    addSingleStockLot,
    publishCsvBatch,
    exportAdminStockCsv,
    adminMasterStock,
    diamonds,
    gemstones,
    jewellery,
    removeStockItem,
    removeStockItems,
    removeStockBatch,
    setDiamondCriteria,
    setGemCriteria,
    setJewelleryCriteria,
    jewelleryCustomFilters,
    rapaportRoundSheet,
    rapaportPearSheet,
    showToast,
  } = useApp();

  const [selectedCategory, setSelectedCategory] = useState<AdminStockCategory>('Diamonds');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileLabel, setFileLabel] = useState('batch_diamonds.csv');
  const [uploadConfirmation, setUploadConfirmation] = useState<{
    message: string;
    category: AdminStockCategory;
    origin?: 'Natural' | 'Lab-Grown';
  } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [singleLotConfirmation, setSingleLotConfirmation] = useState<{
    message: string;
    category: AdminStockCategory;
    origin?: 'Natural' | 'Lab-Grown';
  } | null>(null);

  const [stockIdInput, setStockIdInput] = useState('');
  const [certInput, setCertInput] = useState('');
  const [specInput, setSpecInput] = useState('');
  const [priceInput, setPriceInput] = useState('');
  const [imageLinkInput, setImageLinkInput] = useState('');
  const [imageLink2Input, setImageLink2Input] = useState('');
  const [imageLink3Input, setImageLink3Input] = useState('');
  const [videoLinkInput, setVideoLinkInput] = useState('');
  const [certLinkInput, setCertLinkInput] = useState('');
  const [memoNameInput, setMemoNameInput] = useState('');
  const [customerNameInput, setCustomerNameInput] = useState('');
  const [showFullSpecs, setShowFullSpecs] = useState(false);

  // Full detail fields (Diamonds / Gems / Jewellery)
  const [originInput, setOriginInput] = useState<'Natural' | 'Lab-Grown'>('Natural');
  const [shapeInput, setShapeInput] = useState('Round');
  const [caratInput, setCaratInput] = useState('');
  const [colorInput, setColorInput] = useState('D');
  const [fancyColorInput, setFancyColorInput] = useState('');
  const [fancyIntensityInput, setFancyIntensityInput] = useState('');
  const [fancyOvertoneInput, setFancyOvertoneInput] = useState('None');
  const [clarityInput, setClarityInput] = useState('VVS1');
  const [cutInput, setCutInput] = useState('EX');
  const [polishInput, setPolishInput] = useState('EX');
  const [symmetryInput, setSymmetryInput] = useState('EX');
  const [fluorInput, setFluorInput] = useState('None');
  const [shadeInput, setShadeInput] = useState('None');
  const [milkyInput, setMilkyInput] = useState('None');
  const autoBgmInfo = resolveDiamondShadeMilkyBgm({ shade: shadeInput, milky: milkyInput });
  const [labInput, setLabInput] = useState('GIA');
  const [locationInput, setLocationInput] = useState('Mumbai');
  const [measurementsInput, setMeasurementsInput] = useState('');
  const [depthPctInput, setDepthPctInput] = useState('');
  const [tablePctInput, setTablePctInput] = useState('');
  const [crownAngleInput, setCrownAngleInput] = useState('');
  const [crownHeightInput, setCrownHeightInput] = useState('');
  const [pavilionAngleInput, setPavilionAngleInput] = useState('');
  const [pavilionDepthInput, setPavilionDepthInput] = useState('');
  const [girdleInput, setGirdleInput] = useState('Medium');
  const [culetInput, setCuletInput] = useState('None');
  const [blackIncInput, setBlackIncInput] = useState('None');
  const [whiteIncInput, setWhiteIncInput] = useState('None');
  const [openIncInput, setOpenIncInput] = useState('None');
  const [eyeCleanInput, setEyeCleanInput] = useState(true);
  const [rapPctInput, setRapPctInput] = useState('');
  const [pricePerCaratInput, setPricePerCaratInput] = useState('');
  const [cashPctInput, setCashPctInput] = useState('');
  const [priceMode, setPriceMode] = useState<'rap' | 'perct' | 'total'>('rap');
  const [csvDiamondPriceMode, setCsvDiamondPriceMode] = useState<'auto' | 'rap' | 'perct'>('auto');
  const [csvDiamondOrigin, setCsvDiamondOrigin] = useState<'auto' | 'Natural' | 'Lab-Grown'>('auto');

  // Gems specifics
  const [gemVarietyInput, setGemVarietyInput] = useState('Emerald');
  const [gemOriginInput, setGemOriginInput] = useState('Colombian');
  const [gemColorToneInput, setGemColorToneInput] = useState('Vivid Green');
  const [gemTreatmentInput, setGemTreatmentInput] = useState('Minor Oil');
  const [gemCutShapeInput, setGemCutShapeInput] = useState('Oval');
  const [gemTransparencyInput, setGemTransparencyInput] = useState('Eye Clean');

  // Jewellery specifics
  const [jewelCatInput, setJewelCatInput] = useState<string>('Bracelet');
  const [jewelMetalInput, setJewelMetalInput] = useState('18K White Gold');
  const [jewelSettingInput, setJewelSettingInput] = useState('4-Prong Basket');
  const [jewelCenterInput, setJewelCenterInput] = useState('');
  const [jewelSideInput, setJewelSideInput] = useState('F-G VVS Diamonds');
  const [jewelWeightInput, setJewelWeightInput] = useState('11.4 g');
  const [jewelSizingInput, setJewelSizingInput] = useState('7.0 inch');

  const [formError, setFormError] = useState<string | null>(null);

  // Admin Live Stock Manager (search + single/bulk remove)
  const [stockManageCat, setStockManageCat] = useState<'all' | 'diamonds' | 'gems' | 'jewellery'>('all');
  const [stockManageQuery, setStockManageQuery] = useState('');
  const [stockManageShowAll, setStockManageShowAll] = useState(false);
  const [confirmRemoveLotKey, setConfirmRemoveLotKey] = useState<string | null>(null);
  const [selectedLotKeys, setSelectedLotKeys] = useState<string[]>([]);
  const [kycConsoleView, setKycConsoleView] = useState<'users' | 'kyc'>('users');
  const [confirmRemoveConsoleKycId, setConfirmRemoveConsoleKycId] = useState<string | null>(null);

  const sampleSectionRef = useRef<HTMLElement | null>(null);

  const effectiveDiamondCarat = Math.max(
    0.01,
    caratInput && Number.isFinite(parseFloat(caratInput)) && parseFloat(caratInput) > 0
      ? parseFloat(caratInput)
      : (() => {
          const m = specInput.match(/(\d+(?:\.\d+)?)/);
          return m ? Math.max(0.01, parseFloat(m[1])) : 1.5;
        })()
  );
  const isAdminFancyInput =
    selectedCategory === 'Diamonds' &&
    extractFancyParts({
      color: colorInput,
      fancyColor: fancyColorInput,
      fancyIntensity: fancyIntensityInput,
      fancyOvertone: fancyOvertoneInput,
    }).isFancy;

  const effectiveIsRound = isRoundShape(shapeInput);
  const liveRapListUsd = isAdminFancyInput
    ? 0
    : lookupRapaportUsdPerCarat(
        effectiveDiamondCarat,
        colorInput || 'D',
        clarityInput || 'VVS1',
        effectiveIsRound ? 'round' : 'pear',
        (effectiveIsRound ? rapaportRoundSheet : rapaportPearSheet)?.entries
      );

  useEffect(() => {
    if (selectedCategory !== 'Diamonds') return;
    if (isAdminFancyInput) {
      setRapPctInput('');
      setCashPctInput('');
      if (priceMode === 'rap') {
        setPriceMode('perct');
      }
      if (priceMode === 'total') {
        const total = parseFloat(priceInput);
        if (priceInput.trim() === '' || !Number.isFinite(total) || total <= 0) return;
        const perCt = Math.max(1, Math.round(total / effectiveDiamondCarat));
        setPricePerCaratInput(String(perCt));
      } else {
        const perCt = parseFloat(pricePerCaratInput);
        if (pricePerCaratInput.trim() === '' || !Number.isFinite(perCt) || perCt <= 0) return;
        const total = Math.max(1, Math.round(perCt * effectiveDiamondCarat));
        setPriceInput(String(total));
      }
      return;
    }
    if (priceMode === 'rap') {
      const pct = parseFloat(rapPctInput);
      if (rapPctInput.trim() === '' || !Number.isFinite(pct)) return;
      const mult = Math.max(0.005, 1 + pct / 100);
      const perCt = Math.max(1, Math.round(liveRapListUsd * mult));
      const total = Math.max(1, Math.round(perCt * effectiveDiamondCarat));
      setPricePerCaratInput(String(perCt));
      setPriceInput(String(total));
    } else if (priceMode === 'perct') {
      const perCt = parseFloat(pricePerCaratInput);
      if (pricePerCaratInput.trim() === '' || !Number.isFinite(perCt) || perCt <= 0) return;
      const total = Math.max(1, Math.round(perCt * effectiveDiamondCarat));
      const pct = Number((((perCt / Math.max(1, liveRapListUsd)) - 1) * 100).toFixed(2));
      setPriceInput(String(total));
      setRapPctInput(String(pct));
    } else {
      const total = parseFloat(priceInput);
      if (priceInput.trim() === '' || !Number.isFinite(total) || total <= 0) return;
      const perCt = Math.max(1, Math.round(total / effectiveDiamondCarat));
      const pct = Number((((perCt / Math.max(1, liveRapListUsd)) - 1) * 100).toFixed(2));
      setPricePerCaratInput(String(perCt));
      setRapPctInput(String(pct));
    }
  }, [selectedCategory, effectiveDiamondCarat, liveRapListUsd, isAdminFancyInput]);

  const handleSpecChange = (val: string) => {
    setSpecInput(val);
    if (selectedCategory !== 'Diamonds') return;
    const caratMatch = val.match(/(\d+(?:\.\d+)?)/);
    if (caratMatch) {
      setCaratInput(caratMatch[1]);
    }
    const shapeMatch = val.match(
      /(Cir\.\s*Bril\.|Circular|Round|Oval|Princess|Emerald|Cushion|Cus\.\s*Mod\.|Cus\.\s*Bril\.|Pear|Marquise|Radiant|Sq\.\s*Rad\.|Sq\.\s*Emer\.|Asscher|Heart|Baguette|Tap\.\s*Bag\.|Tap\.\s*Bul\.|Trilliant|Briolette|Bullets|Calf|Flanders|Half\s*Moon|Hexagonal|Kite|Lozenge|Octagonal|Pentagonal|Rose|Shield|Square|Star|Trapezoid|Triangular|Epaulette|Eur\.\s*Cut\.|Old\s*Min\.)/i
    );
    if (shapeMatch) {
      setShapeInput(shapeMatch[1].charAt(0).toUpperCase() + shapeMatch[1].slice(1));
    }
    const specFancyMatch = val.match(
      /(?:(?:Fancy|Faint|Very\s+Light|Light)\s+)?(?:Intense|Vivid|Deep|Dark|Light)?\s*(?:Brownish|Grayish|Greyish|Greenish|Orangy|Pinkish|Purplish|Yellowish|Bluish)?\s*(?:Yellow|Pink|Blue|Green|Brown|Orange|Champagne|Cognac|Chameleon|Red|Gray|Black)/i
    );
    if (specFancyMatch) {
      const resolved = resolveFancyDiamondColor({ color: specFancyMatch[0] });
      if (resolved.isFancy) {
        setColorInput(resolved.color);
        setFancyColorInput(resolved.fancyColor || 'Yellow');
        setFancyIntensityInput(resolved.fancyIntensity || 'Fancy');
        setFancyOvertoneInput(resolved.fancyOvertone || 'None');
        setRapPctInput('');
        setCashPctInput('');
        setPriceMode('perct');
      }
    } else {
      const colorMatch = val.match(/\b([D-Z])\b/i);
      if (colorMatch) {
        setColorInput(colorMatch[1].toUpperCase());
        setFancyColorInput('');
        setFancyIntensityInput('');
        setFancyOvertoneInput('None');
      }
    }
    const clarityMatch = val.match(/\b(FL|IF|VVS1|VVS2|VS1|VS2|SI1|SI2|SI3|I1|I2|I3)\b/i);
    if (clarityMatch) {
      setClarityInput(clarityMatch[1].toUpperCase());
    }
  };

  const handleRapPctChange = (raw: string) => {
    if (isAdminFancyInput) return;
    setRapPctInput(raw);
    setPriceMode('rap');
    if (selectedCategory !== 'Diamonds') return;
    const pct = parseFloat(raw);
    if (raw.trim() === '' || !Number.isFinite(pct)) {
      setPricePerCaratInput('');
      setPriceInput('');
      return;
    }
    const mult = Math.max(0.005, 1 + pct / 100);
    const perCt = Math.max(1, Math.round(liveRapListUsd * mult));
    const total = Math.max(1, Math.round(perCt * effectiveDiamondCarat));
    setPricePerCaratInput(String(perCt));
    setPriceInput(String(total));
  };

  const handlePricePerCaratChange = (raw: string) => {
    setPricePerCaratInput(raw);
    setPriceMode('perct');
    const perCt = parseFloat(raw);
    if (raw.trim() === '' || !Number.isFinite(perCt) || perCt <= 0) {
      setPriceInput('');
      setRapPctInput('');
      return;
    }
    const total = Math.max(1, Math.round(perCt * effectiveDiamondCarat));
    setPriceInput(String(total));
    if (isAdminFancyInput) {
      setRapPctInput('');
    } else {
      const pct = Number((((perCt / Math.max(1, liveRapListUsd)) - 1) * 100).toFixed(2));
      setRapPctInput(String(pct));
    }
  };

  const handleTotalPriceChange = (raw: string) => {
    setPriceInput(raw);
    setPriceMode('total');
    if (selectedCategory !== 'Diamonds') return;
    const total = parseFloat(raw);
    if (raw.trim() === '' || !Number.isFinite(total) || total <= 0) {
      setPricePerCaratInput('');
      setRapPctInput('');
      return;
    }
    const perCt = Math.max(1, Math.round(total / effectiveDiamondCarat));
    setPricePerCaratInput(String(perCt));
    if (isAdminFancyInput) {
      setRapPctInput('');
    } else {
      const pct = Number((((perCt / Math.max(1, liveRapListUsd)) - 1) * 100).toFixed(2));
      setRapPctInput(String(pct));
    }
  };

  const pendingKycList = kycApplicants.filter((k) => k.status === 'Pending');

  const openUploadedInSearch = (cat: AdminStockCategory, diamondOrigin?: 'Natural' | 'Lab-Grown') => {
    if (cat === 'Diamonds') {
      setDiamondCriteria((prev) => ({
        ...prev,
        origin: diamondOrigin || prev.origin,
        query: '',
        shapes: [],
        caratFrom: '',
        caratTo: '',
        whiteColors: [],
        fancyColors: [],
        fancyIntensity: [],
        fancyOvertone: [],
        clarity: [],
        cut: [],
        polish: [],
        symmetry: [],
        locations: [],
        labs: [],
        certifiedOnly: false,
      }));
      navigateTo('diamond-inventory');
    } else if (cat === 'Gems') {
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
      navigateTo('gems-inventory');
    } else {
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
      });
      navigateTo('jewellery-inventory');
    }
  };

  const handleCategorySwitch = (cat: AdminStockCategory) => {
    setSelectedCategory(cat);
    if (!selectedFile) {
      setFileLabel(`batch_${cat.toLowerCase()}.csv`);
    }
    setLabInput(cat === 'Diamonds' ? 'GIA' : cat === 'Gems' ? 'SSEF' : 'IGI');
    setUploadConfirmation(null);
    setUploadError(null);
    setSingleLotConfirmation(null);
  };

  const handleUploadAndPublish = async () => {
    setUploadError(null);
    setUploadConfirmation(null);
    let csvText: string | undefined;
    let detectedOrigin: 'Natural' | 'Lab-Grown' | undefined =
      csvDiamondOrigin !== 'auto' ? csvDiamondOrigin : undefined;
    if (selectedFile) {
      const lowerName = selectedFile.name.toLowerCase();
      if (
        !lowerName.endsWith('.csv') &&
        !lowerName.endsWith('.txt') &&
        !lowerName.endsWith('.xlsx') &&
        !lowerName.endsWith('.xls')
      ) {
        setUploadError('Please upload a .xlsx, .xls, or .csv spreadsheet.');
        return;
      }
      try {
        csvText = await readSpreadsheetAsCsvText(selectedFile);
        if (!detectedOrigin && /lab-grown|cvd|hpht/i.test(csvText)) {
          detectedOrigin = 'Lab-Grown';
        }
      } catch {
        setUploadError('Could not read the selected Excel or CSV file.');
        return;
      }
    } else {
      const fmt = SAMPLE_CSV_FORMATS[selectedCategory];
      const baseIdNum = Math.floor(91000 + Math.random() * 800);
      let rowOffset = 0;
      const sampleLines = fmt.sample
        .split('\n')
        .map((line) => line.replace(/DDEAL-[A-Z0-9]+/g, () => `DDEAL-${baseIdNum + rowOffset++}`))
        .join('\n');
      csvText = `${fmt.headers}\n${sampleLines}`;
    }
    const res = publishCsvBatch(
      selectedCategory,
      fileLabel,
      csvText,
      selectedCategory === 'Diamonds'
        ? {
            diamondPriceMode: csvDiamondPriceMode,
            defaultDiamondOrigin: csvDiamondOrigin === 'auto' ? undefined : csvDiamondOrigin,
          }
        : undefined
    );
    if (!res.ok) {
      setUploadError('No valid rows found in CSV. Use the Sample CSV columns below.');
      return;
    }
    if (selectedCategory === 'Diamonds' && detectedOrigin) {
      setDiamondCriteria((prev) => ({ ...prev, origin: detectedOrigin! }));
    }
    setUploadConfirmation({
      message: `Published ${res.batchId}: ${res.addedCount} ${selectedCategory} lot${res.addedCount === 1 ? '' : 's'} live in Search & Inventory.`,
      category: selectedCategory,
      origin: detectedOrigin,
    });
    setSelectedFile(null);
  };

  const handleAddSingleLot = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSingleLotConfirmation(null);
    const parsedCarat = caratInput ? parseFloat(caratInput) : undefined;
    const cleanStockId = stockIdInput.trim().toUpperCase();
    const res = addSingleStockLot(selectedCategory, {
      stockId: stockIdInput,
      cert: certInput,
      spec: specInput,
      basePrice: Number(priceInput),
      imageLink: imageLinkInput,
      imageLink2: selectedCategory === 'Jewellery' ? imageLink2Input : undefined,
      imageLink3: selectedCategory === 'Jewellery' ? imageLink3Input : undefined,
      videoLink: videoLinkInput,
      certLink: certLinkInput,
      memoName: memoNameInput || undefined,
      customerName: customerNameInput || undefined,
      location: locationInput,
      lab: labInput,
      measurements: measurementsInput,
      origin: originInput,
      shape: shapeInput,
      carat: parsedCarat,
      color: colorInput,
      fancyColor: fancyColorInput || undefined,
      fancyIntensity: fancyIntensityInput || undefined,
      fancyOvertone: fancyColorInput || fancyIntensityInput ? fancyOvertoneInput : undefined,
      clarity: clarityInput,
      cut: cutInput,
      polish: polishInput,
      symmetry: symmetryInput,
      fluorescence: fluorInput,
      shade: autoBgmInfo.shade,
      milky: autoBgmInfo.milky,
      bgm: autoBgmInfo.bgm,
      depthPct: depthPctInput ? parseFloat(depthPctInput) : undefined,
      tablePct: tablePctInput ? parseFloat(tablePctInput) : undefined,
      crownAngle: crownAngleInput ? parseFloat(crownAngleInput) : undefined,
      crownHeight: crownHeightInput ? parseFloat(crownHeightInput) : undefined,
      pavilionAngle: pavilionAngleInput ? parseFloat(pavilionAngleInput) : undefined,
      pavilionDepth: pavilionDepthInput ? parseFloat(pavilionDepthInput) : undefined,
      girdle: girdleInput,
      culet: culetInput,
      blackInclusion: blackIncInput,
      whiteInclusion: whiteIncInput,
      openInclusion: openIncInput,
      eyeClean: eyeCleanInput,
      rapPct: !isAdminFancyInput && rapPctInput.trim() !== '' ? parseFloat(rapPctInput) : undefined,
      pricePerCarat: pricePerCaratInput.trim() !== '' ? parseFloat(pricePerCaratInput) : undefined,
      cashPct: !isAdminFancyInput && cashPctInput.trim() !== '' ? parseFloat(cashPctInput) : undefined,
      variety: gemVarietyInput,
      colorTone: gemColorToneInput,
      gemOrigin: gemOriginInput,
      treatment: gemTreatmentInput,
      cutShape: gemCutShapeInput,
      transparency: gemTransparencyInput,
      jewelleryCategory: jewelCatInput,
      title: specInput || undefined,
      metal: jewelMetalInput,
      settingStyle: jewelSettingInput,
      totalCarat: parsedCarat,
      centerStone: jewelCenterInput || undefined,
      sideStones: jewelSideInput,
      grossWeight: jewelWeightInput,
      sizing: jewelSizingInput,
      hallmarkLab: labInput,
    });
    if (!res.ok) {
      setFormError(res.error || 'Please check lot details.');
      return;
    }
    const resolvedOrigin: 'Natural' | 'Lab-Grown' | undefined =
      selectedCategory === 'Diamonds'
        ? originInput || (/lab|cvd|hpht/i.test(specInput) ? 'Lab-Grown' : 'Natural')
        : undefined;
    if (selectedCategory === 'Diamonds' && resolvedOrigin) {
      setDiamondCriteria((prev) => ({ ...prev, origin: resolvedOrigin }));
    }
    setSingleLotConfirmation({
      message: `${cleanStockId} is now live in ${selectedCategory} Search for Admin & Buyers.`,
      category: selectedCategory,
      origin: resolvedOrigin,
    });
    setStockIdInput('');
    setCertInput('');
    setSpecInput('');
    setPriceInput('');
    setImageLinkInput('');
    setImageLink2Input('');
    setImageLink3Input('');
    setVideoLinkInput('');
    setCertLinkInput('');
    setMemoNameInput('');
    setCustomerNameInput('');
    setCaratInput('');
    setMeasurementsInput('');
    setRapPctInput('');
    setPricePerCaratInput('');
    setCashPctInput('');
    setFancyColorInput('');
    setFancyIntensityInput('');
    setFancyOvertoneInput('None');
    setShadeInput('None');
    setMilkyInput('None');
  };

  const handleCopySample = async (cat: AdminStockCategory) => {
    const fmt = SAMPLE_CSV_FORMATS[cat];
    const content = `${fmt.headers}\n${fmt.sample}`;
    try {
      await navigator.clipboard.writeText(content);
      showToast(`Copied full ${cat} CSV format`);
    } catch {
      showToast(`Sample ${cat} CSV ready`);
    }
  };

  const handleDownloadSample = (cat: AdminStockCategory) => {
    const fmt = SAMPLE_CSV_FORMATS[cat];
    const content = `${fmt.headers}\n${fmt.sample}\n`;
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fmt.fileName);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Downloaded ${fmt.fileName}`);
  };

  const certLabel =
    selectedCategory === 'Jewellery' ? 'Cert / Hallmark' : 'Lab Cert #';
  const certPlaceholder =
    selectedCategory === 'Jewellery'
      ? 'IGI-4920118'
      : selectedCategory === 'Gems'
        ? 'SSEF-112948'
        : '6492018412';
  const specLabel =
    selectedCategory === 'Diamonds'
      ? 'Carat / Spec'
      : selectedCategory === 'Gems'
        ? 'Variety / Color Tone'
        : 'Title / Spec';
  const specPlaceholder =
    selectedCategory === 'Diamonds'
      ? '1.52 ct Round D VVS1'
      : selectedCategory === 'Gems'
        ? 'Emerald · 2.85 ct Vivid Green'
        : '5.00 ctw Diamond Tennis Bracelet';

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      {/* Contextual Top App Bar */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin pt-3 pb-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={() => navigateTo('admin-profile')}
            aria-label="Back to Admin Profile"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface truncate">
            Admin Console
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          aria-label="Live Buyer Chats"
          className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            support_agent
          </span>
        </button>
      </header>

      {/* Primary Section Switcher */}
      <div className="bg-light-surface border-b border-light-outline-variant px-page-margin py-2.5">
        <div className="grid grid-cols-4 gap-1 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant">
          <button
            type="button"
            onClick={() => setAdminConsoleTab('stock')}
            className={`py-2 px-1 rounded font-label text-[11px] leading-tight transition-colors ${
              adminConsoleTab === 'stock'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface hover:bg-light-surface'
            }`}
          >
            Stock
          </button>
          <button
            type="button"
            onClick={() => setAdminConsoleTab('rapaport')}
            className={`py-2 px-1 rounded font-label text-[11px] leading-tight transition-colors ${
              adminConsoleTab === 'rapaport'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface hover:bg-light-surface'
            }`}
          >
            Rapaport
          </button>
          <button
            type="button"
            onClick={() => setAdminConsoleTab('markup')}
            className={`py-2 px-1 rounded font-label text-[11px] leading-tight transition-colors ${
              adminConsoleTab === 'markup'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface hover:bg-light-surface'
            }`}
          >
            Markup
          </button>
          <button
            type="button"
            onClick={() => setAdminConsoleTab('kyc')}
            className={`py-2 px-1 rounded font-label text-[11px] leading-tight transition-colors ${
              adminConsoleTab === 'kyc'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface hover:bg-light-surface'
            }`}
          >
            KYC ({pendingKycList.length})
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {/* TAB 1: UPLOAD STOCK */}
        {adminConsoleTab === 'stock' && (
          <div className="flex flex-col gap-gutter-lg">
            {/* Category Selector */}
            <div className="grid grid-cols-3 gap-2">
              {(['Diamonds', 'Gems', 'Jewellery'] as AdminStockCategory[]).map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategorySwitch(cat)}
                    className={`py-2 px-2 rounded-full border font-label text-label-sm transition-colors ${
                      active
                        ? 'border-light-primary bg-light-secondary-container text-light-on-secondary-container'
                        : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {/* Bulk CSV / Excel Upload Box */}
            <section className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface">
                  Bulk CSV / Excel Upload
                </h2>
                <span className="px-2 py-0.5 rounded-sm bg-light-surface-container-low font-label text-label-sm text-light-primary">
                  {selectedCategory} · CSV / XLSX
                </span>
              </div>

              <label className="rounded-md border-2 border-dashed border-light-outline-variant bg-light-surface-container-low p-4 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer hover:border-light-primary transition-colors">
                <span className="material-symbols-outlined text-headline-lg-mobile text-light-primary" aria-hidden="true">
                  upload_file
                </span>
                <span className="font-title text-label-md text-light-on-surface">
                  Drop stock CSV/Excel or tap to select
                </span>
                <span className="font-mono text-mono-sm text-light-on-surface-variant">
                  {fileLabel}
                </span>
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setSelectedFile(f);
                      if (f) {
                        setFileLabel(f.name);
                        setUploadConfirmation(null);
                        setUploadError(null);
                      }
                    }}
                  className="hidden"
                />
              </label>

              {selectedCategory === 'Diamonds' && (
                <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-2.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-[11px] text-light-on-surface-variant">
                      Origin (if missing in CSV)
                    </span>
                    <div className="grid grid-cols-3 gap-1 p-0.5 rounded bg-light-surface border border-light-outline-variant">
                      {(['auto', 'Natural', 'Lab-Grown'] as const).map((orig) => (
                        <button
                          key={orig}
                          type="button"
                          onClick={() => setCsvDiamondOrigin(orig)}
                          className={`px-2 py-0.5 rounded font-label text-[10px] transition-colors ${
                            csvDiamondOrigin === orig
                              ? 'bg-light-primary text-light-on-primary'
                              : 'text-light-on-surface-variant hover:text-light-on-surface'
                          }`}
                        >
                          {orig === 'auto' ? 'Auto' : orig}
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
                              : 'text-light-on-surface-variant hover:text-light-on-surface'
                          }`}
                        >
                          {mode.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {uploadError && (
                <div
                  role="alert"
                  className="rounded border border-light-error/40 bg-light-error-container/20 px-3 py-2 font-body text-label-sm text-light-error"
                >
                  {uploadError}
                </div>
              )}

              {uploadConfirmation && (
                <div
                  role="status"
                  className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 flex items-center justify-between gap-2 font-body text-label-sm text-emerald-900"
                >
                  <span>{uploadConfirmation.message}</span>
                  <button
                    type="button"
                    onClick={() =>
                      openUploadedInSearch(uploadConfirmation.category, uploadConfirmation.origin)
                    }
                    className="shrink-0 px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    View in Search
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() =>
                    sampleSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }
                  className="py-2.5 px-3 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
                >
                  Sample CSV
                </button>
                <button
                  type="button"
                  onClick={handleUploadAndPublish}
                  className="py-2.5 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Upload &amp; Publish
                </button>
              </div>
            </section>

            {/* Quick Single-Lot Entry Form */}
            <section className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface">
                  Quick Single-Lot Entry
                </h2>
                <span className="font-label text-label-sm text-light-primary">
                  {selectedCategory}
                </span>
              </div>

              <form onSubmit={handleAddSingleLot} className="grid grid-cols-2 gap-2.5">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Stock ID</span>
                  <input
                    type="text"
                    placeholder="DDEAL-90421"
                    value={stockIdInput}
                    onChange={(e) => setStockIdInput(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-label-md text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">{certLabel}</span>
                  <input
                    type="text"
                    placeholder={certPlaceholder}
                    value={certInput}
                    onChange={(e) => setCertInput(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-label-md text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">{specLabel}</span>
                  <input
                    type="text"
                    placeholder={specPlaceholder}
                    value={specInput}
                    onChange={(e) => handleSpecChange(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-md text-light-on-surface"
                  />
                </label>

                {selectedCategory === 'Diamonds' ? (
                  <>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Carat</span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="1.52"
                        value={caratInput}
                        onChange={(e) => setCaratInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-label-md text-light-on-surface"
                      />
                    </label>
                    <div className="col-span-2 flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5">
                      <span className="font-label text-[11px] text-light-on-surface-variant">
                        Diamond Type
                      </span>
                      <div className="grid grid-cols-2 gap-1 p-0.5 rounded bg-light-surface border border-light-outline-variant">
                        {(['Natural', 'Lab-Grown'] as const).map((orig) => (
                          <button
                            key={orig}
                            type="button"
                            onClick={() => {
                              setOriginInput(orig);
                              setLabInput(orig === 'Lab-Grown' ? 'IGI' : 'GIA');
                            }}
                            className={`px-2.5 py-1 rounded font-label text-[11px] transition-colors ${
                              originInput === orig
                                ? 'bg-light-primary text-light-on-primary'
                                : 'text-light-on-surface-variant hover:text-light-on-surface'
                            }`}
                          >
                            {orig}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="col-span-2 rounded border border-light-outline-variant bg-light-surface-container-low p-2.5 flex flex-col gap-2">
                      {isAdminFancyInput ? (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-label text-[11px] text-light-primary">
                              Fancy Color · Per-Carat Pricing (No Rapaport)
                            </span>
                            <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                              {effectiveDiamondCarat.toFixed(2)} ct
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-[11px] text-light-on-surface-variant">Price / ct ($)</span>
                              <input
                                type="number"
                                step="1"
                                placeholder="14500"
                                value={pricePerCaratInput}
                                onChange={(e) => handlePricePerCaratChange(e.target.value)}
                                className={`rounded border bg-light-surface px-2 py-1.5 font-mono text-label-sm text-light-on-surface tabular-nums ${
                                  priceMode === 'perct' ? 'border-light-primary' : 'border-light-outline-variant'
                                }`}
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-[11px] text-light-on-surface-variant">Total USD ($)</span>
                              <input
                                type="number"
                                step="1"
                                placeholder="30450"
                                value={priceInput}
                                onChange={(e) => handleTotalPriceChange(e.target.value)}
                                className={`rounded border bg-light-surface px-2 py-1.5 font-mono text-label-sm text-light-on-surface tabular-nums ${
                                  priceMode === 'total' ? 'border-light-primary' : 'border-light-outline-variant'
                                }`}
                              />
                            </label>
                          </div>
                          <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                            {pricePerCaratInput && priceInput
                              ? `$${Number(pricePerCaratInput).toLocaleString('en-US')}/ct × ${effectiveDiamondCarat.toFixed(2)} = $${Number(priceInput).toLocaleString('en-US')} USD`
                              : 'Enter Price / ct ($) to compute Total USD'}
                          </p>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1 p-0.5 rounded bg-light-surface border border-light-outline-variant">
                              <button
                                type="button"
                                onClick={() => setPriceMode('rap')}
                                className={`px-2 py-0.5 rounded font-label text-[10px] transition-colors ${
                                  priceMode === 'rap'
                                    ? 'bg-light-primary text-light-on-primary'
                                    : 'text-light-on-surface-variant'
                                }`}
                              >
                                By Rap %
                              </button>
                              <button
                                type="button"
                                onClick={() => setPriceMode('perct')}
                                className={`px-2 py-0.5 rounded font-label text-[10px] transition-colors ${
                                  priceMode === 'perct'
                                    ? 'bg-light-primary text-light-on-primary'
                                    : 'text-light-on-surface-variant'
                                }`}
                              >
                                By $/ct
                              </button>
                            </div>
                            <span className="font-mono text-[11px] text-light-primary tabular-nums">
                              Rap ({effectiveIsRound ? 'Round' : 'Pear/Fancy'}): ${liveRapListUsd.toLocaleString('en-US')}/ct · {effectiveDiamondCarat.toFixed(2)} ct
                            </span>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-[11px] text-light-on-surface-variant">Rap %</span>
                              <input
                                type="number"
                                step="0.5"
                                placeholder={originInput === 'Lab-Grown' ? '-85' : '-40'}
                                value={rapPctInput}
                                onChange={(e) => handleRapPctChange(e.target.value)}
                                className={`rounded border bg-light-surface px-2 py-1.5 font-mono text-label-sm text-light-on-surface tabular-nums ${
                                  priceMode === 'rap' ? 'border-light-primary' : 'border-light-outline-variant'
                                }`}
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-[11px] text-light-on-surface-variant">Price / ct ($)</span>
                              <input
                                type="number"
                                step="1"
                                placeholder={originInput === 'Lab-Grown' ? '450' : '9840'}
                                value={pricePerCaratInput}
                                onChange={(e) => handlePricePerCaratChange(e.target.value)}
                                className={`rounded border bg-light-surface px-2 py-1.5 font-mono text-label-sm text-light-on-surface tabular-nums ${
                                  priceMode === 'perct' ? 'border-light-primary' : 'border-light-outline-variant'
                                }`}
                              />
                            </label>
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-[11px] text-light-on-surface-variant">Total USD ($)</span>
                              <input
                                type="number"
                                step="1"
                                placeholder="14760"
                                value={priceInput}
                                onChange={(e) => handleTotalPriceChange(e.target.value)}
                                className={`rounded border bg-light-surface px-2 py-1.5 font-mono text-label-sm text-light-on-surface tabular-nums ${
                                  priceMode === 'total' ? 'border-light-primary' : 'border-light-outline-variant'
                                }`}
                              />
                            </label>
                          </div>
                          <div className="grid grid-cols-2 gap-2 items-center">
                            <label className="flex flex-col gap-1">
                              <span className="font-label text-[11px] text-light-on-surface-variant">Cash %</span>
                              <input
                                type="number"
                                step="0.5"
                                placeholder="-2"
                                value={cashPctInput}
                                onChange={(e) => setCashPctInput(e.target.value)}
                                className="rounded border border-light-outline-variant bg-light-surface px-2 py-1.5 font-mono text-label-sm text-light-on-surface tabular-nums"
                              />
                            </label>
                            <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums pt-4">
                              {pricePerCaratInput && priceInput
                                ? `$${Number(pricePerCaratInput).toLocaleString('en-US')}/ct × ${effectiveDiamondCarat.toFixed(2)} = $${Number(priceInput).toLocaleString('en-US')}`
                                : `Enter ${originInput} Rap % or $/ct`}
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="col-span-2 grid grid-cols-3 gap-2 items-end rounded border border-light-outline-variant bg-light-surface-container-low p-2.5">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] text-light-on-surface-variant">Shade</span>
                        <select
                          value={shadeInput}
                          onChange={(e) => setShadeInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface px-2 py-1.5 font-body text-label-sm text-light-on-surface"
                        >
                          {DIAMOND_SHADE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11px] text-light-on-surface-variant">Milky</span>
                        <select
                          value={milkyInput}
                          onChange={(e) => setMilkyInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface px-2 py-1.5 font-body text-label-sm text-light-on-surface"
                        >
                          {DIAMOND_MILKY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </label>
                      <div className="flex flex-col gap-1">
                        <span className="font-label text-[11px] text-light-on-surface-variant">Auto BGM</span>
                        <div
                          className={`rounded border px-2 py-1.5 font-label text-label-sm text-center ${
                            autoBgmInfo.isNoBgm
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                              : 'border-amber-300 bg-amber-50 text-amber-800'
                          }`}
                        >
                          {autoBgmInfo.isNoBgm ? 'No BGM' : 'Has BGM'}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Base Price ($)</span>
                    <input
                      type="number"
                      placeholder="12400"
                      value={priceInput}
                      onChange={(e) => handleTotalPriceChange(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-label-md text-light-on-surface"
                    />
                  </label>
                )}

                {/* Media & Certificate Links */}
                <label className="col-span-2 flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {selectedCategory === 'Jewellery' ? 'Image 1 Link (Primary URL)' : 'Image Link (URL)'}
                  </span>
                  <input
                    type="url"
                    placeholder="https://cdn.ddeal.com/media/lot-photo-1.jpg"
                    value={imageLinkInput}
                    onChange={(e) => setImageLinkInput(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-label-sm text-light-on-surface"
                  />
                </label>
                {selectedCategory === 'Jewellery' && (
                  <>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Image 2 Link (URL)</span>
                      <input
                        type="url"
                        placeholder="https://cdn.ddeal.com/media/lot-photo-2.jpg"
                        value={imageLink2Input}
                        onChange={(e) => setImageLink2Input(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-label-sm text-light-on-surface"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Image 3 Link (URL)</span>
                      <input
                        type="url"
                        placeholder="https://cdn.ddeal.com/media/lot-photo-3.jpg"
                        value={imageLink3Input}
                        onChange={(e) => setImageLink3Input(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-label-sm text-light-on-surface"
                      />
                    </label>
                  </>
                )}
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Video Link (360° URL)</span>
                  <input
                    type="url"
                    placeholder="https://cdn.ddeal.com/360/lot.mp4"
                    value={videoLinkInput}
                    onChange={(e) => setVideoLinkInput(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-label-sm text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Cert Link (PDF URL)</span>
                  <input
                    type="url"
                    placeholder="https://www.gia.edu/report-check..."
                    value={certLinkInput}
                    onChange={(e) => setCertLinkInput(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-label-sm text-light-on-surface"
                  />
                </label>

                <datalist id="admin-console-customers">
                  {Array.from(
                    new Set(
                      registeredUsers
                        .filter((u) => u.role === 'buyer')
                        .map((u) => u.companyName || u.fullName)
                    )
                  )
                    .filter(Boolean)
                    .map((name) => (
                      <option key={name} value={name} />
                    ))}
                </datalist>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Memo Name (Optional)</span>
                  <input
                    type="text"
                    placeholder="MEM-2026-01"
                    value={memoNameInput}
                    onChange={(e) => setMemoNameInput(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-mono text-label-sm text-light-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Customer Name (Optional)</span>
                  <input
                    type="text"
                    list="admin-console-customers"
                    placeholder="Kapadia Jewels"
                    value={customerNameInput}
                    onChange={(e) => setCustomerNameInput(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2 font-body text-label-sm text-light-on-surface"
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setShowFullSpecs((prev) => !prev)}
                  className="col-span-2 flex items-center justify-between px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-primary"
                >
                  <span>Full Specs, Proportions &amp; Vault Details ({selectedCategory})</span>
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showFullSpecs ? 'expand_less' : 'expand_more'}
                  </span>
                </button>

                {showFullSpecs && selectedCategory === 'Diamonds' && (
                  <div className="col-span-2 grid grid-cols-2 gap-2 pt-1">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Origin</span>
                      <select
                        value={originInput}
                        onChange={(e) => setOriginInput(e.target.value as 'Natural' | 'Lab-Grown')}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      >
                        <option value="Natural">Natural</option>
                        <option value="Lab-Grown">Lab-Grown</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Shape</span>
                      <input
                        type="text"
                        value={shapeInput}
                        onChange={(e) => setShapeInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Carat</span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="1.52"
                        value={caratInput}
                        onChange={(e) => setCaratInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Color / Clarity</span>
                      <div className="grid grid-cols-2 gap-1">
                        <input
                          type="text"
                          value={colorInput}
                          onChange={(e) => setColorInput(e.target.value)}
                          placeholder="D or Fancy Intense Yellow"
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                        <input
                          type="text"
                          value={clarityInput}
                          onChange={(e) => setClarityInput(e.target.value)}
                          placeholder="VVS1"
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                      </div>
                    </label>
                    <label className="col-span-2 flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Fancy Color / Intensity / Overtone
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        <select
                          value={fancyColorInput}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFancyColorInput(val);
                            if (val && !fancyIntensityInput) {
                              setFancyIntensityInput('Fancy');
                            }
                          }}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1.5 font-body text-label-sm"
                        >
                          <option value="">White (None)</option>
                          {FANCY_MAIN_COLOR_OPTIONS.map((fc) => (
                            <option key={fc} value={fc}>
                              {fc}
                            </option>
                          ))}
                        </select>
                        <select
                          value={fancyIntensityInput}
                          onChange={(e) => setFancyIntensityInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1.5 font-body text-label-sm"
                        >
                          <option value="">Intensity</option>
                          {FANCY_INTENSITY_OPTIONS.map((fi) => (
                            <option key={fi} value={fi}>
                              {fi}
                            </option>
                          ))}
                        </select>
                        <select
                          value={fancyOvertoneInput}
                          onChange={(e) => setFancyOvertoneInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1.5 font-body text-label-sm"
                        >
                          {FANCY_OVERTONE_OPTIONS.map((fo) => (
                            <option key={fo} value={fo}>
                              {fo === 'None' ? 'No Overtone' : fo}
                            </option>
                          ))}
                        </select>
                      </div>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Cut / Pol / Sym</span>
                      <div className="grid grid-cols-3 gap-1">
                        <input
                          type="text"
                          value={cutInput}
                          onChange={(e) => setCutInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1.5 font-mono text-label-sm"
                        />
                        <input
                          type="text"
                          value={polishInput}
                          onChange={(e) => setPolishInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1.5 font-mono text-label-sm"
                        />
                        <input
                          type="text"
                          value={symmetryInput}
                          onChange={(e) => setSymmetryInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-1.5 py-1.5 font-mono text-label-sm"
                        />
                      </div>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Fluorescence</span>
                      <input
                        type="text"
                        value={fluorInput}
                        onChange={(e) => setFluorInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Shade / Milky</span>
                      <div className="grid grid-cols-2 gap-1">
                        <select
                          value={shadeInput}
                          onChange={(e) => setShadeInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                        >
                          {DIAMOND_SHADE_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                        <select
                          value={milkyInput}
                          onChange={(e) => setMilkyInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                        >
                          {DIAMOND_MILKY_OPTIONS.map((opt) => (
                            <option key={opt} value={opt}>{opt}</option>
                          ))}
                        </select>
                      </div>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Lab / Vault City</span>
                      <div className="grid grid-cols-2 gap-1">
                        <input
                          type="text"
                          value={labInput}
                          onChange={(e) => setLabInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                        <input
                          type="text"
                          value={locationInput}
                          onChange={(e) => setLocationInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                        />
                      </div>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Measurements</span>
                      <input
                        type="text"
                        placeholder="7.38 × 7.41 × 4.54 mm"
                        value={measurementsInput}
                        onChange={(e) => setMeasurementsInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Depth % / Table %</span>
                      <div className="grid grid-cols-2 gap-1">
                        <input
                          type="number"
                          step="0.1"
                          placeholder="61.5"
                          value={depthPctInput}
                          onChange={(e) => setDepthPctInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                        <input
                          type="number"
                          step="0.1"
                          placeholder="57"
                          value={tablePctInput}
                          onChange={(e) => setTablePctInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                      </div>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Crown Ang / Ht</span>
                      <div className="grid grid-cols-2 gap-1">
                        <input
                          type="number"
                          step="0.1"
                          placeholder="34.5"
                          value={crownAngleInput}
                          onChange={(e) => setCrownAngleInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                        <input
                          type="number"
                          step="0.1"
                          placeholder="15.0"
                          value={crownHeightInput}
                          onChange={(e) => setCrownHeightInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                      </div>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Pavilion Ang / Dep</span>
                      <div className="grid grid-cols-2 gap-1">
                        <input
                          type="number"
                          step="0.1"
                          placeholder="40.8"
                          value={pavilionAngleInput}
                          onChange={(e) => setPavilionAngleInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                        <input
                          type="number"
                          step="0.1"
                          placeholder="43.0"
                          value={pavilionDepthInput}
                          onChange={(e) => setPavilionDepthInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                        />
                      </div>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Girdle / Culet</span>
                      <div className="grid grid-cols-2 gap-1">
                        <input
                          type="text"
                          value={girdleInput}
                          onChange={(e) => setGirdleInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                        />
                        <input
                          type="text"
                          value={culetInput}
                          onChange={(e) => setCuletInput(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                        />
                      </div>
                    </label>
                    <label className="col-span-2 flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Inclusions (Black / White / Open)</span>
                      <div className="grid grid-cols-3 gap-1">
                        <input
                          type="text"
                          value={blackIncInput}
                          onChange={(e) => setBlackIncInput(e.target.value)}
                          placeholder="Black"
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                        />
                        <input
                          type="text"
                          value={whiteIncInput}
                          onChange={(e) => setWhiteIncInput(e.target.value)}
                          placeholder="White"
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                        />
                        <input
                          type="text"
                          value={openIncInput}
                          onChange={(e) => setOpenIncInput(e.target.value)}
                          placeholder="Open"
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                        />
                      </div>
                    </label>
                    {!isAdminFancyInput && (
                      <>
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-light-on-surface-variant">Rap %</span>
                          <input
                            type="number"
                            step="0.5"
                            placeholder="-40"
                            value={rapPctInput}
                            onChange={(e) => handleRapPctChange(e.target.value)}
                            className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                          />
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-label-sm text-light-on-surface-variant">Cash %</span>
                          <input
                            type="number"
                            step="0.5"
                            placeholder="-2"
                            value={cashPctInput}
                            onChange={(e) => setCashPctInput(e.target.value)}
                            className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                          />
                        </label>
                      </>
                    )}
                    <div className="col-span-2 flex items-center gap-4 pt-1">
                      <label className="inline-flex items-center gap-1.5 font-label text-label-sm text-light-on-surface">
                        <input
                          type="checkbox"
                          checked={eyeCleanInput}
                          onChange={(e) => setEyeCleanInput(e.target.checked)}
                          className="accent-light-primary"
                        />
                        Eye Clean
                      </label>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded border font-label text-label-sm ${
                          autoBgmInfo.isNoBgm
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : 'border-amber-300 bg-amber-50 text-amber-800'
                        }`}
                      >
                        {autoBgmInfo.isNoBgm
                          ? 'Auto: No BGM (Shade & Milky None)'
                          : `Auto: BGM (${autoBgmInfo.shade} / ${autoBgmInfo.milky})`}
                      </span>
                    </div>
                  </div>
                )}

                {showFullSpecs && selectedCategory === 'Gems' && (
                  <div className="col-span-2 grid grid-cols-2 gap-2 pt-1">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Variety</span>
                      <select
                        value={gemVarietyInput}
                        onChange={(e) => setGemVarietyInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      >
                        {[
                          'Emerald', 'Ruby', 'Sapphire', 'Paraiba', 'Tanzanite', 'Spinel',
                          'Alexandrite', 'Aquamarine', 'Tourmaline', 'Morganite', 'Garnet',
                          'Tsavorite', 'Amethyst', 'Citrine', 'Peridot', 'Topaz', 'Opal',
                          'Zircon', 'Kunzite', 'Chrysoberyl', 'Jadeite', 'Pearl', 'Turquoise',
                          'Moonstone', 'Lapis Lazuli', 'Onyx', 'Iolite',
                        ].map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Carat</span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="2.85"
                        value={caratInput}
                        onChange={(e) => setCaratInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Color Tone</span>
                      <input
                        type="text"
                        value={gemColorToneInput}
                        onChange={(e) => setGemColorToneInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Origin</span>
                      <input
                        type="text"
                        value={gemOriginInput}
                        onChange={(e) => setGemOriginInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Treatment</span>
                      <input
                        type="text"
                        value={gemTreatmentInput}
                        onChange={(e) => setGemTreatmentInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Cut / Shape</span>
                      <input
                        type="text"
                        value={gemCutShapeInput}
                        onChange={(e) => setGemCutShapeInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Measurements</span>
                      <input
                        type="text"
                        placeholder="9.2 × 7.1 × 5.2 mm"
                        value={measurementsInput}
                        onChange={(e) => setMeasurementsInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Transparency</span>
                      <input
                        type="text"
                        value={gemTransparencyInput}
                        onChange={(e) => setGemTransparencyInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Lab</span>
                      <input
                        type="text"
                        value={labInput}
                        onChange={(e) => setLabInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Vault City</span>
                      <input
                        type="text"
                        value={locationInput}
                        onChange={(e) => setLocationInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                  </div>
                )}

                {showFullSpecs && selectedCategory === 'Jewellery' && (
                  <div className="col-span-2 grid grid-cols-2 gap-2 pt-1">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Category</span>
                      <select
                        value={jewelCatInput}
                        onChange={(e) => setJewelCatInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      >
                        {Array.from(
                          new Set([
                            'Ring',
                            'Necklace',
                            'Earrings',
                            'Bracelet',
                            'Bangle',
                            'Pendant',
                            'Other',
                            ...(jewelleryCustomFilters.categories || []),
                          ])
                        ).map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Diamond Origin</span>
                      <select
                        value={originInput}
                        onChange={(e) => setOriginInput(e.target.value as 'Natural' | 'Lab-Grown')}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      >
                        <option value="Natural">Natural</option>
                        <option value="Lab-Grown">Lab-Grown</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Total Carat</span>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="5.00"
                        value={caratInput}
                        onChange={(e) => setCaratInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Metal / Purity</span>
                      <input
                        type="text"
                        value={jewelMetalInput}
                        onChange={(e) => setJewelMetalInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Setting Style</span>
                      <input
                        type="text"
                        value={jewelSettingInput}
                        onChange={(e) => setJewelSettingInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Center Stone</span>
                      <input
                        type="text"
                        placeholder="E-F VS1 Natural"
                        value={jewelCenterInput}
                        onChange={(e) => setJewelCenterInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Side Stones</span>
                      <input
                        type="text"
                        value={jewelSideInput}
                        onChange={(e) => setJewelSideInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Gross Weight</span>
                      <input
                        type="text"
                        value={jewelWeightInput}
                        onChange={(e) => setJewelWeightInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Sizing / Length</span>
                      <input
                        type="text"
                        value={jewelSizingInput}
                        onChange={(e) => setJewelSizingInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Hallmark Lab</span>
                      <input
                        type="text"
                        value={labInput}
                        onChange={(e) => setLabInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Vault City</span>
                      <input
                        type="text"
                        value={locationInput}
                        onChange={(e) => setLocationInput(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-body text-label-sm"
                      />
                    </label>
                  </div>
                )}

                {formError && (
                  <p className="col-span-2 font-body text-label-sm text-light-error">{formError}</p>
                )}

                {singleLotConfirmation && (
                  <div
                    role="status"
                    className="col-span-2 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 flex items-center justify-between gap-2 font-body text-label-sm text-emerald-900"
                  >
                    <span>{singleLotConfirmation.message}</span>
                    <button
                      type="button"
                      onClick={() =>
                        openUploadedInSearch(
                          singleLotConfirmation.category,
                          singleLotConfirmation.origin
                        )
                      }
                      className="shrink-0 px-2.5 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                    >
                      View in Search
                    </button>
                  </div>
                )}

                <button
                  type="submit"
                  className="col-span-2 mt-1 py-2.5 px-4 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Add &amp; Publish Lot
                </button>
              </form>
            </section>

            {/* Live Inventory Manager (Remove Single or Bulk Stock) */}
            {(() => {
              const allLiveLots: Array<{
                key: string;
                category: 'diamonds' | 'gems' | 'jewellery';
                id: string;
                stockId: string;
                title: string;
                subtitle: string;
                totalPrice: number;
              }> = [
                ...diamonds.map((d) => ({
                  key: `diamonds:${d.id}`,
                  category: 'diamonds' as const,
                  id: d.id,
                  stockId: d.stockId,
                  title: `${d.carat.toFixed(2)} ct ${d.shape} · ${d.color} ${d.clarity}`,
                  subtitle: `${d.origin} · ${d.lab} #${d.certNumber} · ${d.location}`,
                  totalPrice: d.totalPrice,
                })),
                ...gemstones.map((g) => ({
                  key: `gems:${g.id}`,
                  category: 'gems' as const,
                  id: g.id,
                  stockId: g.stockId,
                  title: `${g.carat.toFixed(2)} ct ${g.variety} · ${g.colorTone}`,
                  subtitle: `${g.origin} · ${g.lab} #${g.certNumber} · ${g.location}`,
                  totalPrice: g.totalPrice,
                })),
                ...jewellery.map((j) => ({
                  key: `jewellery:${j.id}`,
                  category: 'jewellery' as const,
                  id: j.id,
                  stockId: j.stockId,
                  title: j.title,
                  subtitle: `${j.category} · ${j.hallmarkLab} · ${j.location}`,
                  totalPrice: j.totalPrice,
                })),
              ];
              const q = stockManageQuery.trim().toLowerCase();
              const filteredLots = allLiveLots.filter((lot) => {
                if (stockManageCat !== 'all' && lot.category !== stockManageCat) return false;
                if (!q) return true;
                const masterInfo = adminMasterStock.find(
                  (m) => m.stockId.trim().toLowerCase() === lot.stockId.trim().toLowerCase()
                );
                return `${lot.stockId} ${lot.title} ${lot.subtitle} ${masterInfo?.memoName || ''} ${masterInfo?.customerName || ''}`
                  .toLowerCase()
                  .includes(q);
              });
              const visibleLots = stockManageShowAll ? filteredLots : filteredLots.slice(0, 12);
              const allVisibleSelected =
                visibleLots.length > 0 && visibleLots.every((l) => selectedLotKeys.includes(l.key));

              return (
                <section
                  aria-label="Manage and remove live stock"
                  className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <h2 className="font-title text-title-md text-light-on-surface">
                        Manage &amp; Remove Stock
                      </h2>
                      <p className="font-body text-label-sm text-light-on-surface-variant">
                        Remove single or multiple lots or export stock CSV with Memo &amp; Customer names
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap shrink-0">
                      <button
                        type="button"
                        onClick={() => exportAdminStockCsv(stockManageCat)}
                        className="px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-[11px] text-light-primary hover:border-light-primary"
                      >
                        Export {stockManageCat === 'jewellery' ? 'Jewellery ' : ''}CSV
                      </button>
                      <span className="px-2 py-0.5 rounded-sm bg-light-surface-container-low font-mono text-label-sm text-light-primary tabular-nums">
                        {filteredLots.length} Lots
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant">
                    {(
                      [
                        { id: 'all', label: `All (${allLiveLots.length})` },
                        { id: 'diamonds', label: `Diam (${diamonds.length})` },
                        { id: 'gems', label: `Gems (${gemstones.length})` },
                        { id: 'jewellery', label: `Jewel (${jewellery.length})` },
                      ] as const
                    ).map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => {
                          setStockManageCat(cat.id);
                          setSelectedLotKeys([]);
                          setConfirmRemoveLotKey(null);
                        }}
                        className={`py-1.5 px-1 rounded font-label text-[11px] transition-colors ${
                          stockManageCat === cat.id
                            ? 'bg-light-primary text-light-on-primary'
                            : 'text-light-on-surface-variant hover:text-light-on-surface'
                        }`}
                      >
                        {cat.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2">
                    <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                      search
                    </span>
                    <input
                      type="search"
                      value={stockManageQuery}
                      onChange={(e) => setStockManageQuery(e.target.value)}
                      placeholder="Search Stock ID, cert #, spec..."
                      aria-label="Search live stock to remove"
                      className="flex-1 bg-transparent border-0 p-0 font-body text-label-md text-light-on-surface focus:outline-none"
                    />
                  </div>

                  {visibleLots.length > 0 && (
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedLotKeys(
                            allVisibleSelected ? [] : visibleLots.map((l) => l.key)
                          )
                        }
                        className="font-label text-label-sm text-light-primary hover:underline"
                      >
                        {allVisibleSelected
                          ? 'Clear Selection'
                          : `Select Visible (${visibleLots.length})`}
                      </button>
                      {selectedLotKeys.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const targets = allLiveLots
                              .filter((l) => selectedLotKeys.includes(l.key))
                              .map((l) => ({
                                category: l.category,
                                id: l.id,
                                stockId: l.stockId,
                              }));
                            removeStockItems(targets);
                            setSelectedLotKeys([]);
                            setConfirmRemoveLotKey(null);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-error text-white font-label text-label-sm"
                        >
                          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                            delete_outline
                          </span>
                          <span>Remove Selected ({selectedLotKeys.length})</span>
                        </button>
                      )}
                    </div>
                  )}

                  {filteredLots.length === 0 ? (
                    <p className="py-4 text-center font-body text-label-sm text-light-on-surface-variant">
                      No matching stock lots found.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {visibleLots.map((lot) => {
                        const masterInfo = adminMasterStock.find(
                          (m) => m.stockId.trim().toLowerCase() === lot.stockId.trim().toLowerCase()
                        );
                        return (
                        <div
                          key={lot.key}
                          className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-start gap-2 min-w-0 flex-1">
                            <input
                              type="checkbox"
                              aria-label={`Select ${lot.stockId}`}
                              checked={selectedLotKeys.includes(lot.key)}
                              onChange={(e) => {
                                setSelectedLotKeys((prev) =>
                                  e.target.checked
                                    ? [...prev, lot.key]
                                    : prev.filter((k) => k !== lot.key)
                                );
                              }}
                              className="mt-0.5 accent-light-primary w-4 h-4 rounded shrink-0"
                            />
                            <div className="min-w-0 flex flex-col">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="font-mono text-mono-sm text-light-primary tabular-nums">
                                  {lot.stockId}
                                </span>
                                <span className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                                  ${lot.totalPrice.toLocaleString('en-US')}
                                </span>
                                {(masterInfo?.memoName || masterInfo?.customerName) && (
                                  <span className="px-1.5 py-0.5 rounded-sm bg-light-tertiary-container text-light-on-tertiary-container font-mono text-[10px] truncate">
                                    {[masterInfo.memoName, masterInfo.customerName].filter(Boolean).join(' · ')}
                                  </span>
                                )}
                              </div>
                              <p className="font-label text-label-sm text-light-on-surface truncate">
                                {lot.title}
                              </p>
                              <p className="font-body text-[11px] text-light-on-surface-variant truncate">
                                {lot.subtitle}
                              </p>
                            </div>
                          </div>
                          {confirmRemoveLotKey === lot.key ? (
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  removeStockItem({
                                    category: lot.category,
                                    id: lot.id,
                                    stockId: lot.stockId,
                                  });
                                  setConfirmRemoveLotKey(null);
                                  setSelectedLotKeys((prev) => prev.filter((k) => k !== lot.key));
                                }}
                                className="px-2 py-1 rounded bg-light-error text-white font-label text-[11px]"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveLotKey(null)}
                                className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface font-label text-[11px]"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Remove ${lot.stockId}`}
                              onClick={() => setConfirmRemoveLotKey(lot.key)}
                              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-error/40 bg-light-surface text-light-error font-label text-label-sm hover:bg-light-error-container/20"
                            >
                              <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                                delete_outline
                              </span>
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                        );
                      })}
                      {filteredLots.length > 12 && (
                        <button
                          type="button"
                          onClick={() => setStockManageShowAll((v) => !v)}
                          className="w-full py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-primary hover:bg-light-surface-container-low"
                        >
                          {stockManageShowAll
                            ? 'Show Fewer'
                            : `Show All ${filteredLots.length} Lots`}
                        </button>
                      )}
                    </div>
                  )}
                </section>
              );
            })()}

            {/* Recent Upload Batches */}
            <section className="flex flex-col gap-gutter-sm">
              <h2 className="font-title text-title-md text-light-on-surface">
                Recent Stock Batches
              </h2>
              <div className="flex flex-col gap-2">
                {stockBatches.length === 0 ? (
                  <div className="rounded-md border border-dashed border-light-outline-variant bg-light-surface px-4 py-4 text-center font-body text-label-sm text-light-on-surface-variant">
                    No upload batches yet. Upload a CSV/Excel file or add a single lot above.
                  </div>
                ) : (
                  stockBatches.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-md border border-light-outline-variant bg-light-surface px-3.5 py-2.5 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-mono-sm text-light-on-surface">
                          {b.id} · {b.category}
                        </p>
                        <p className="font-body text-label-sm text-light-on-surface-variant truncate">
                          {b.summary} · {b.timeLabel}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className="px-2 py-0.5 rounded-sm bg-emerald-50 text-emerald-800 border border-emerald-200 font-label text-label-sm">
                          {b.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeStockBatch(b.id)}
                          aria-label={`Remove batch ${b.id}`}
                          className="inline-flex items-center justify-center w-7 h-7 rounded border border-light-error/40 text-light-error hover:bg-light-error-container/20"
                        >
                          <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                            delete_outline
                          </span>
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Sample CSV Formats */}
            <section
              id="sample-csv-section"
              ref={sampleSectionRef}
              className="flex flex-col gap-gutter-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-title text-title-md text-light-on-surface">
                  Sample CSV Formats
                </h2>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  3 Templates
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {(['Diamonds', 'Gems', 'Jewellery'] as AdminStockCategory[]).map((cat) => {
                  const fmt = SAMPLE_CSV_FORMATS[cat];
                  return (
                    <article
                      key={cat}
                      className="rounded-md border border-light-outline-variant bg-light-surface p-3 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-title text-label-md text-light-on-surface">
                          {cat}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopySample(cat)}
                            className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface hover:border-light-primary"
                          >
                            Copy
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadSample(cat)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                          >
                            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                              download
                            </span>
                            CSV
                          </button>
                        </div>
                      </div>
                      <pre className="rounded bg-light-surface-container-low border border-light-surface-container p-2 font-mono text-[11px] text-light-on-surface overflow-x-auto whitespace-pre-wrap break-all">
                        {fmt.headers}
                        {'\n'}
                        {fmt.sample}
                      </pre>
                      <p className="font-body text-label-sm text-light-on-surface-variant">
                        {fmt.note}
                      </p>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: RAPAPORT PDF UPLOAD & US $ PRICING */}
        {adminConsoleTab === 'rapaport' && (
          <section
            aria-label="Rapaport PDF price list upload"
            className="flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-title text-title-md text-light-on-surface">
                Rapaport Price List (PDF · US $)
              </h2>
              <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums shrink-0">
                {rapaportRoundSheet && rapaportPearSheet
                  ? 'Round & Pear Active'
                  : rapaportRoundSheet
                    ? 'Round PDF'
                    : rapaportPearSheet
                      ? 'Pear PDF'
                      : 'Natural & Lab · +00 USD'}
              </span>
            </div>
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding">
              <RapaportManagerPanel />
            </div>
          </section>
        )}

        {/* TAB 3: CLIENT & SUPPLIER PRICE MARKUP */}
        {adminConsoleTab === 'markup' && <AdminMarkupManager compact />}

        {/* TAB 4: USER IDS & KYC APPROVALS */}
        {adminConsoleTab === 'kyc' && (
          <div className="flex flex-col gap-gutter-md">
            <div className="grid grid-cols-2 gap-1 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant">
              <button
                type="button"
                onClick={() => setKycConsoleView('users')}
                className={`py-2 px-2 rounded font-label text-label-sm transition-colors ${
                  kycConsoleView === 'users'
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface hover:bg-light-surface'
                }`}
              >
                User IDs ({registeredUsers.length})
              </button>
              <button
                type="button"
                onClick={() => setKycConsoleView('kyc')}
                className={`py-2 px-2 rounded font-label text-label-sm transition-colors ${
                  kycConsoleView === 'kyc'
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface hover:bg-light-surface'
                }`}
              >
                Pending KYC ({pendingKycList.length})
              </button>
            </div>

            {kycConsoleView === 'users' ? (
              <AdminUserManagementPanel compact />
            ) : (
              <>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-title text-title-md text-light-on-surface">
                    Pending KYC Approvals
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateTo('admin-kyc')}
                    className="font-label text-label-sm text-light-primary hover:underline tabular-nums"
                  >
                    Full Queue ({kycApplicants.length})
                  </button>
                </div>

                {pendingKycList.length === 0 ? (
                  <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center flex flex-col gap-2 items-center">
                    <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
                      verified_user
                    </span>
                    <p className="font-body text-label-md text-light-on-surface-variant">
                      All KYC applications reviewed.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigateTo('admin-kyc')}
                      className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                    >
                      View All Applicants
                    </button>
                  </div>
                ) : (
                  pendingKycList.map((k) => (
                    <article
                      key={k.id}
                      className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-2.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-title text-title-md text-light-on-surface">{k.name}</h3>
                          {k.userId && (
                            <p className="font-mono text-mono-sm text-light-primary font-semibold">
                              User ID: {k.userId}
                            </p>
                          )}
                          <p className="font-body text-label-sm text-light-on-surface-variant">
                            {k.city} · {k.submittedLabel}
                          </p>
                          <p className="font-mono text-mono-sm text-light-on-surface-variant mt-0.5">
                            {k.gst} · {k.docs}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-sm bg-amber-50 text-amber-800 border border-amber-200 font-label text-label-sm">
                          {k.status}
                        </span>
                      </div>
                      {confirmRemoveConsoleKycId === k.id ? (
                        <div className="pt-2 border-t border-light-surface-container flex items-center justify-between gap-2">
                          <span className="font-label text-label-sm text-light-error">
                            Remove KYC entry?
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                removeKycApplicant(k.id);
                                setConfirmRemoveConsoleKycId(null);
                              }}
                              className="px-2.5 py-1.5 rounded bg-light-error text-white font-label text-label-sm"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRemoveConsoleKycId(null)}
                              className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-gutter-sm pt-2 border-t border-light-surface-container">
                          <button
                            type="button"
                            onClick={() => rejectKycApplicant(k.id)}
                            className="flex-1 py-2 rounded border border-light-error/40 text-light-error font-label text-label-sm hover:bg-light-error-container/20"
                          >
                            Reject
                          </button>
                          <button
                            type="button"
                            onClick={() => promoteKycApplicantToMarkup(k.id)}
                            className="flex-1 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                          >
                            Approve KYC
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveConsoleKycId(k.id)}
                            aria-label={`Remove KYC entry for ${k.name}`}
                            className="px-2.5 py-2 rounded border border-light-outline-variant text-light-on-surface-variant hover:text-light-error hover:border-light-error/40"
                          >
                            <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                              delete_outline
                            </span>
                          </button>
                        </div>
                      )}
                    </article>
                  ))
                )}
              </>
            )}
          </div>
        )}
      </main>

      <BottomNav variant="4-tab-admin" />
    </div>
  );
};
