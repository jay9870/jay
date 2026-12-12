import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { DIAMOND_SHAPES } from '../data/shapes';
import { RapaportSheetType } from '../types';
import {
  ALL_DIAMOND_COLORS,
  findRapBracket,
  isRoundShape,
  lookupRapaportUsdPerCarat,
  normalizeRapColor,
  PEAR_BRACKET_ANCHORS,
  RAP_CLARITY_ORDER,
  RAP_COLOR_ORDER,
  ROUND_BRACKET_ANCHORS,
} from '../utils/rapaportParser';

const NON_ROUND_FANCY_SHAPES = Array.from(
  new Set([
    'Pear',
    'Oval',
    'Emerald',
    'Princess',
    'Cushion',
    'Marquise',
    'Radiant',
    'Asscher',
    'Heart',
    'Baguette',
    'Trilliant',
    ...DIAMOND_SHAPES.map((s) => s.name).filter((name) => !isRoundShape(name)),
    'Other Fancy',
  ])
);

const ROUND_SHAPE_OPTIONS = ['Round', 'Circular', 'Cir. Bril.'];

export const RapaportManagerPanel: React.FC = () => {
  const {
    navigateTo,
    rapaportRoundSheet,
    rapaportPearSheet,
    uploadRapaportPdf,
    reapplyRapaportPricing,
    applyWhiteOriginRapPct,
    clearRapaportSheet,
    resetRapaportDefaults,
  } = useApp();

  const [rapUploadingSheet, setRapUploadingSheet] = useState<RapaportSheetType | null>(null);
  const [rapFlowSheet, setRapFlowSheet] = useState<RapaportSheetType>('pear');
  const [showMatrix, setShowMatrix] = useState<boolean>(true);
  const [rapCalcShape, setRapCalcShape] = useState<string>('Pear');
  const [rapCalcOrigin, setRapCalcOrigin] = useState<'Natural' | 'Lab-Grown'>('Natural');
  const [rapCalcCarat, setRapCalcCarat] = useState<number>(1.52);
  const [rapCalcColor, setRapCalcColor] = useState<string>('D');
  const [rapCalcClarity, setRapCalcClarity] = useState<string>('VVS1');
  const [rapCalcDisc, setRapCalcDisc] = useState<number>(-28);
  const [rapCalcMode, setRapCalcMode] = useState<'disc' | 'perct' | 'total'>('disc');
  const [rapCalcNetOverride, setRapCalcNetOverride] = useState<number | null>(null);
  const [rapCalcTotalOverride, setRapCalcTotalOverride] = useState<number | null>(null);
  const [whiteNaturalPctInput, setWhiteNaturalPctInput] = useState<string>('-30');
  const [whiteLabPctInput, setWhiteLabPctInput] = useState<string>('-85');

  const handleRapaportFileChange = async (
    sheetType: RapaportSheetType,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setRapUploadingSheet(sheetType);
    try {
      const result = await uploadRapaportPdf(sheetType, file);
      if (result.ok) {
        setRapFlowSheet(sheetType);
        if (sheetType === 'round') {
          setRapCalcShape('Round');
        } else if (isRoundShape(rapCalcShape)) {
          setRapCalcShape('Pear');
        }
      }
    } finally {
      setRapUploadingSheet(null);
    }
  };

  const rapPreviewRows = [
    {
      label: '1.52 Round · D · VS1 (Nat)',
      sheet: 'round' as RapaportSheetType,
      carat: 1.52,
      color: 'D',
      clarity: 'VS1',
      disc: -28,
    },
    {
      label: '2.15 Round · D · VVS2 (Lab)',
      sheet: 'round' as RapaportSheetType,
      carat: 2.15,
      color: 'D',
      clarity: 'VVS2',
      disc: -82,
    },
    {
      label: '2.04 Pear · E · VS1 (Nat)',
      sheet: 'pear' as RapaportSheetType,
      carat: 2.04,
      color: 'E',
      clarity: 'VS1',
      disc: -31,
    },
    {
      label: '2.40 Oval · E · VVS1 (Lab)',
      sheet: 'pear' as RapaportSheetType,
      carat: 2.4,
      color: 'E',
      clarity: 'VVS1',
      disc: -84,
    },
  ].map((row) => {
    const activeEntries =
      row.sheet === 'round' ? rapaportRoundSheet?.entries : rapaportPearSheet?.entries;
    const rapUsd = lookupRapaportUsdPerCarat(
      row.carat,
      row.color,
      row.clarity,
      row.sheet,
      activeEntries
    );
    const netPerCt = Math.max(1, Math.round(rapUsd * (1 + row.disc / 100)));
    return { ...row, rapUsd, netPerCt };
  });

  const activeFlowEntries =
    rapFlowSheet === 'round' ? rapaportRoundSheet?.entries : rapaportPearSheet?.entries;
  const activeSheetMeta =
    rapFlowSheet === 'round' ? rapaportRoundSheet : rapaportPearSheet;
  const flowAnchors =
    rapFlowSheet === 'round' ? ROUND_BRACKET_ANCHORS : PEAR_BRACKET_ANCHORS;
  const matchedBracket = findRapBracket(rapCalcCarat, rapFlowSheet);
  const effectiveRapColor = normalizeRapColor(rapCalcColor);
  const gradeLabel =
    effectiveRapColor !== rapCalcColor
      ? `${rapCalcColor} (M) · ${rapCalcClarity}`
      : `${rapCalcColor} · ${rapCalcClarity}`;
  const calcRapUsd = lookupRapaportUsdPerCarat(
    rapCalcCarat,
    rapCalcColor,
    rapCalcClarity,
    rapFlowSheet,
    activeFlowEntries
  );
  const calcPdfVal = Number((calcRapUsd / 100).toFixed(2));
  const calcNetPerCt =
    rapCalcMode === 'perct' && rapCalcNetOverride !== null
      ? Math.max(0, Math.round(rapCalcNetOverride))
      : rapCalcMode === 'total' && rapCalcTotalOverride !== null
        ? Math.max(0, Math.round(rapCalcTotalOverride / Math.max(0.01, rapCalcCarat)))
        : Math.max(0, Math.round(calcRapUsd * Math.max(0.005, 1 + rapCalcDisc / 100)));
  const calcTotalUsd =
    rapCalcMode === 'total' && rapCalcTotalOverride !== null
      ? Math.max(0, Math.round(rapCalcTotalOverride))
      : Math.max(0, Math.round(calcNetPerCt * rapCalcCarat));
  const effectiveCalcDisc =
    rapCalcMode === 'disc'
      ? rapCalcDisc
      : Number((((calcNetPerCt / Math.max(1, calcRapUsd)) - 1) * 100).toFixed(2));
  const discText =
    effectiveCalcDisc > 0 ? `+${effectiveCalcDisc}%` : `${effectiveCalcDisc}%`;
  const colorNote =
    effectiveRapColor !== rapCalcColor ? `${rapCalcColor} (uses M Rap)` : rapCalcColor;
  const shapeSheetNote = isRoundShape(rapCalcShape) ? 'Round Rapaport' : 'Pear Rapaport';

  return (
    <div className="flex flex-col gap-3">
      {/* Compact Round & Pear/Fancy PDF Uploaders (Shared by Natural & Lab-Grown Stock) */}
      <div className="rounded bg-light-surface-container-low p-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="material-symbols-outlined text-title-md text-light-primary shrink-0"
            aria-hidden="true"
          >
            picture_as_pdf
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-title text-label-md text-light-on-surface truncate">
              Round Rapaport PDF
            </span>
            <span className="font-mono text-mono-sm text-light-primary truncate">
              {rapaportRoundSheet
                ? `${rapaportRoundSheet.fileName} · ${rapaportRoundSheet.parsedCells} cells · ${rapaportRoundSheet.updatedStones} stones`
                : 'Round_Rapaport_USD.pdf · Natural & Lab-Grown'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {rapaportRoundSheet && (
            <button
              type="button"
              onClick={() => clearRapaportSheet('round')}
              className="px-2 py-1 rounded border border-light-error/40 font-label text-[11px] text-light-error hover:bg-light-error-container/20"
            >
              Clear
            </button>
          )}
          <label className="px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer hover:bg-light-primary-container transition-colors">
            {rapUploadingSheet === 'round' ? 'Parsing...' : 'Upload PDF'}
            <input
              type="file"
              accept=".pdf,.csv,.txt"
              disabled={rapUploadingSheet !== null}
              onChange={(e) => void handleRapaportFileChange('round', e)}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <div className="rounded bg-light-surface-container-low p-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="material-symbols-outlined text-title-md text-light-primary shrink-0"
            aria-hidden="true"
          >
            picture_as_pdf
          </span>
          <div className="flex flex-col min-w-0">
            <span className="font-title text-label-md text-light-on-surface truncate">
              Pear &amp; Fancy Shapes PDF
            </span>
            <span className="font-mono text-mono-sm text-light-primary truncate">
              {rapaportPearSheet
                ? `${rapaportPearSheet.fileName} · ${rapaportPearSheet.parsedCells} cells · ${rapaportPearSheet.updatedStones} stones`
                : 'Pear_Fancy_USD.pdf · Natural & Lab-Grown'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {rapaportPearSheet && (
            <button
              type="button"
              onClick={() => clearRapaportSheet('pear')}
              className="px-2 py-1 rounded border border-light-error/40 font-label text-[11px] text-light-error hover:bg-light-error-container/20"
            >
              Clear
            </button>
          )}
          <label className="px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm cursor-pointer hover:bg-light-primary-container transition-colors">
            {rapUploadingSheet === 'pear' ? 'Parsing...' : 'Upload PDF'}
            <input
              type="file"
              accept=".pdf,.csv,.txt"
              disabled={rapUploadingSheet !== null}
              onChange={(e) => void handleRapaportFileChange('pear', e)}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {/* Auto-Applied Size-Wise, +00 US $ & Discount-Adjusted Net $/ct Preview */}
      <div className="rounded border border-light-outline-variant bg-light-surface divide-y divide-light-surface-container text-[11px]">
        <div className="px-2.5 py-1.5 grid grid-cols-12 gap-1 bg-light-surface-container-low items-center">
          <span className="col-span-5 font-label text-light-on-surface-variant">
            Stock Sample · Grade
          </span>
          <span className="col-span-3 font-mono text-light-on-surface-variant text-right">
            Rap (+00)
          </span>
          <span className="col-span-2 font-mono text-light-on-surface-variant text-right">Disc</span>
          <span className="col-span-2 font-mono text-light-on-surface-variant text-right">
            Net/ct
          </span>
        </div>
        {rapPreviewRows.map((row) => (
          <div key={row.label} className="px-2.5 py-1.5 grid grid-cols-12 gap-1 items-center">
            <span className="col-span-5 font-body text-light-on-surface truncate">{row.label}</span>
            <span className="col-span-3 font-mono text-light-on-surface-variant tabular-nums text-right">
              ${row.rapUsd.toLocaleString('en-US')}
            </span>
            <span className="col-span-2 font-mono text-light-on-surface tabular-nums text-right">
              {row.disc}%
            </span>
            <span className="col-span-2 font-mono text-light-primary font-semibold tabular-nums text-right">
              ${row.netPerCt.toLocaleString('en-US')}
            </span>
          </div>
        ))}
      </div>

      {/* White Color Percentage Option (Natural & Lab-Grown Diamonds) */}
      <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-2.5 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <span className="font-title text-label-md text-light-on-surface">
            White Color Diamond % (Natural &amp; Lab)
          </span>
          <span className="font-mono text-[10px] text-light-primary">D–Z Rap %</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <span className="font-label text-[10px] text-light-on-surface-variant">
              Natural White (%)
            </span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                step="0.5"
                min="-99.5"
                max="200"
                aria-label="Natural white diamond Rap percentage"
                value={whiteNaturalPctInput}
                onChange={(e) => setWhiteNaturalPctInput(e.target.value)}
                className="w-full h-8 rounded border border-light-outline-variant bg-light-surface px-2 font-mono text-[11px] tabular-nums"
              />
              <button
                type="button"
                onClick={() =>
                  applyWhiteOriginRapPct('Natural', parseFloat(whiteNaturalPctInput) || 0)
                }
                className="shrink-0 h-8 px-2.5 rounded bg-light-primary text-light-on-primary font-label text-[11px] hover:bg-light-primary-container transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-[10px] text-light-on-surface-variant">
              Lab-Grown White (%)
            </span>
            <div className="flex items-center gap-1">
              <input
                type="number"
                step="0.5"
                min="-99.5"
                max="200"
                aria-label="Lab-Grown white diamond Rap percentage"
                value={whiteLabPctInput}
                onChange={(e) => setWhiteLabPctInput(e.target.value)}
                className="w-full h-8 rounded border border-light-outline-variant bg-light-surface px-2 font-mono text-[11px] tabular-nums"
              />
              <button
                type="button"
                onClick={() =>
                  applyWhiteOriginRapPct('Lab-Grown', parseFloat(whiteLabPctInput) || 0)
                }
                className="shrink-0 h-8 px-2.5 rounded bg-light-primary text-light-on-primary font-label text-[11px] hover:bg-light-primary-container transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 flex-wrap">
        <p className="font-mono text-[11px] text-light-primary tabular-nums truncate">
          Updates Natural &amp; Lab-Grown stock in US $
        </p>
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={() => resetRapaportDefaults()}
            className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-[11px] hover:border-light-primary transition-colors"
          >
            Load Dec 4, 2026
          </button>
          <button
            type="button"
            onClick={() => setShowMatrix((v) => !v)}
            className="px-2 py-1 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-[11px] hover:border-light-primary transition-colors"
          >
            {showMatrix ? 'Hide Matrix' : 'Size-Wise Matrix'}
          </button>
          <button
            type="button"
            onClick={() => reapplyRapaportPricing()}
            className="px-2.5 py-1 rounded border border-light-primary bg-light-surface text-light-primary font-label text-label-sm hover:bg-light-surface-container-low transition-colors"
          >
            Recalculate Stock
          </button>
        </div>
      </div>

      {/* Complete 3-Step Rapaport PDF -> Size-Wise Pricing Flow */}
      {showMatrix && (
        <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-3">
          <div className="flex items-start justify-between gap-2 border-b border-light-surface-container pb-2.5">
            <div className="min-w-0">
              <h3 className="font-headline text-title-md text-light-on-surface">
                Rapaport PDF → Size-Wise Pricing
              </h3>
              <p className="font-body text-[11px] text-light-on-surface-variant">
                Upload Round or Pear/Fancy PDF, auto-add <span className="font-mono">00</span>{' '}
                (USD/ct), and update Natural &amp; Lab-Grown stock
              </p>
            </div>
            <span className="shrink-0 px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-mono text-[10px]">
              +00 USD
            </span>
          </div>

          {/* Step 1: Select Rapaport Sheet & Upload PDF */}
          <div className="rounded border border-light-surface-container bg-light-surface-container-low p-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-label text-[12px] text-light-on-surface">
                <span className="w-5 h-5 rounded-full bg-light-primary text-light-on-primary font-mono text-[11px] inline-flex items-center justify-center shrink-0">
                  1
                </span>
                <span>Select Sheet &amp; Upload PDF</span>
              </div>
              <span className="font-mono text-[11px] text-light-primary shrink-0">
                {activeSheetMeta ? 'Updated +00 & Discount' : 'Synced'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-1 p-0.5 rounded border border-light-outline-variant bg-light-surface">
              <button
                type="button"
                onClick={() => {
                  setRapFlowSheet('round');
                  setRapCalcShape('Round');
                }}
                className={`py-1.5 px-2 rounded font-label text-[11px] transition-colors ${
                  rapFlowSheet === 'round'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Round PDF
              </button>
              <button
                type="button"
                onClick={() => {
                  setRapFlowSheet('pear');
                  if (isRoundShape(rapCalcShape)) setRapCalcShape('Pear');
                }}
                className={`py-1.5 px-2 rounded font-label text-[11px] transition-colors ${
                  rapFlowSheet === 'pear'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Pear &amp; Fancy PDF
              </button>
            </div>

            <div className="rounded border border-dashed border-light-outline-variant bg-light-surface p-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-mono text-[11px] font-semibold text-light-on-surface truncate">
                  {activeSheetMeta
                    ? activeSheetMeta.fileName
                    : rapFlowSheet === 'round'
                      ? 'Round_Rapaport_USD.pdf'
                      : 'Pear_Fancy_USD.pdf'}
                </div>
                <div className="font-body text-[10px] text-light-on-surface-variant">
                  {rapFlowSheet === 'round'
                    ? 'Applies to: Natural & Lab-Grown Round · Reads 0.01–10.99 ct, D–M (N–Z→M), IF–I3 → +00 USD'
                    : 'Applies to: ALL Non-Round Fancy Shapes (Pear, Oval, Emerald, Princess, Cushion, Marquise, Radiant, Asscher, Heart, Baguette, Trilliant, etc.) · 0.18–10.99 ct → Pear Rapaport +00 USD'}
                </div>
              </div>
              <label className="shrink-0 px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-[11px] cursor-pointer hover:bg-light-primary-container transition-colors">
                {rapUploadingSheet === rapFlowSheet ? 'Parsing...' : 'Upload PDF'}
                <input
                  type="file"
                  accept=".pdf,.csv,.txt"
                  disabled={rapUploadingSheet !== null}
                  onChange={(e) => void handleRapaportFileChange(rapFlowSheet, e)}
                  className="sr-only"
                />
              </label>
            </div>
          </div>

          {/* Step 2: Size-Wise Auto Bracket (+00 USD/ct) & Full Color D-M x Clarity IF-I3 Grid */}
          <div className="rounded border border-light-surface-container bg-light-surface-container-low p-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-label text-[12px] text-light-on-surface">
                <span className="w-5 h-5 rounded-full bg-light-primary text-light-on-primary font-mono text-[11px] inline-flex items-center justify-center shrink-0">
                  2
                </span>
                <span>Size-Wise Auto Bracket (+00 USD/ct)</span>
              </div>
              <span className="font-mono text-[10px] text-light-on-surface-variant shrink-0">
                Click any row to test
              </span>
            </div>

            <div className="rounded border border-light-outline-variant bg-light-surface overflow-x-auto">
              <table className="w-full text-[11px] border-collapse">
                <thead className="bg-light-surface-container-low text-light-on-surface-variant">
                  <tr>
                    <th className="text-left px-2 py-1.5 font-label">Size Bracket (ct)</th>
                    <th className="text-left px-2 py-1.5 font-label">Grade</th>
                    <th className="text-right px-2 py-1.5 font-mono">PDF Rap</th>
                    <th className="text-right px-2 py-1.5 font-mono">+00 (USD/ct)</th>
                    <th className="text-right px-2 py-1.5 font-mono">Sample Disc</th>
                    <th className="text-right px-2 py-1.5 font-mono">Net $/ct</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-surface-container">
                  {flowAnchors.map((b) => {
                    const usd = lookupRapaportUsdPerCarat(
                      b.testCarat,
                      rapCalcColor,
                      rapCalcClarity,
                      rapFlowSheet,
                      activeFlowEntries
                    );
                    const pdfNum = Number((usd / 100).toFixed(2));
                    const isSelected = b.label === matchedBracket.label;
                    const rowDisc = isSelected ? rapCalcDisc : b.sampleDisc;
                    const netCt = Math.max(0, Math.round(usd * (1 + rowDisc / 100)));
                    return (
                      <tr
                        key={b.label}
                        onClick={() => {
                          setRapCalcCarat(b.testCarat);
                          setRapCalcDisc(b.sampleDisc);
                        }}
                        className={`cursor-pointer ${
                          isSelected
                            ? 'bg-light-secondary-container/70 font-semibold'
                            : 'hover:bg-light-surface-container-low'
                        }`}
                      >
                        <td className="px-2 py-1 font-mono tabular-nums whitespace-nowrap">
                          {b.label} ct
                        </td>
                        <td className="px-2 py-1 font-body whitespace-nowrap">{gradeLabel}</td>
                        <td className="px-2 py-1 font-mono tabular-nums text-right">{pdfNum}</td>
                        <td className="px-2 py-1 font-mono tabular-nums text-right">
                          ${usd.toLocaleString('en-US')}
                        </td>
                        <td className="px-2 py-1 font-mono tabular-nums text-right">{rowDisc}%</td>
                        <td className="px-2 py-1 font-mono tabular-nums text-right text-light-primary font-semibold">
                          ${netCt.toLocaleString('en-US')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
              <span className="font-label text-light-on-surface">
                Full Grid: Color D–M × Clarity IF–I3 (
                <span className="font-mono">{matchedBracket.label} ct</span> · USD/ct ×100)
              </span>
              <span className="font-mono text-[10px] text-light-on-surface-variant shrink-0">
                PDF × 100 USD/ct
              </span>
            </div>
            <div className="rounded border border-light-outline-variant bg-light-surface overflow-x-auto">
              <table
                className="w-full text-[10px] border-collapse"
                aria-label="Rapaport Color D-M and Clarity IF-I3 matrix"
              >
                <thead className="bg-light-surface-container-low text-light-on-surface-variant">
                  <tr>
                    <th className="px-1.5 py-1 text-left font-mono">Clr</th>
                    {RAP_CLARITY_ORDER.map((cl) => (
                      <th key={cl} className="px-1.5 py-1 text-center font-mono">
                        {cl}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-surface-container">
                  {RAP_COLOR_ORDER.map((col) => (
                    <tr key={col}>
                      <td className="px-1.5 py-1 font-mono font-semibold bg-light-surface-container-low whitespace-nowrap">
                        {col === 'M' ? 'M–Z' : col}
                      </td>
                      {RAP_CLARITY_ORDER.map((cl) => {
                        const cellUsd = lookupRapaportUsdPerCarat(
                          rapCalcCarat,
                          col,
                          cl,
                          rapFlowSheet,
                          activeFlowEntries
                        );
                        const cellPdf = Number((cellUsd / 100).toFixed(2));
                        const activeCell = col === effectiveRapColor && cl === rapCalcClarity;
                        return (
                          <td
                            key={cl}
                            onClick={() => {
                              setRapCalcColor(col);
                              setRapCalcClarity(cl);
                            }}
                            title={`${col === 'M' ? 'M–Z' : col} · ${cl}: PDF ${cellPdf} × 100 = $${cellUsd.toLocaleString('en-US')}/ct`}
                            className={`px-1.5 py-1 text-center font-mono tabular-nums cursor-pointer whitespace-nowrap ${
                              activeCell
                                ? 'bg-light-primary text-light-on-primary font-semibold'
                                : 'hover:bg-light-secondary-container/50'
                            }`}
                          >
                            {cellUsd}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Step 3: Live Stone Calculation */}
          <div className="rounded border border-light-surface-container bg-light-surface-container-low p-2.5 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 font-label text-[12px] text-light-on-surface">
                <span className="w-5 h-5 rounded-full bg-light-primary text-light-on-primary font-mono text-[11px] inline-flex items-center justify-center shrink-0">
                  3
                </span>
                <span>Live Stone Calculation</span>
              </div>
              <div className="grid grid-cols-2 gap-0.5 p-0.5 rounded bg-light-surface border border-light-outline-variant shrink-0">
                {(['Natural', 'Lab-Grown'] as const).map((orig) => (
                  <button
                    key={orig}
                    type="button"
                    onClick={() => {
                      setRapCalcOrigin(orig);
                      if (rapCalcMode === 'disc') {
                        setRapCalcDisc(orig === 'Lab-Grown' ? -85 : -28);
                      }
                    }}
                    className={`px-2 py-0.5 rounded font-label text-[10px] transition-colors ${
                      rapCalcOrigin === orig
                        ? 'bg-light-primary text-light-on-primary'
                        : 'text-light-on-surface-variant'
                    }`}
                  >
                    {orig}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-5 gap-1.5">
              <label className="flex flex-col gap-0.5">
                <span className="font-label text-[10px] text-light-on-surface-variant">Shape</span>
                <select
                  value={rapCalcShape}
                  onChange={(e) => {
                    const val = e.target.value;
                    setRapCalcShape(val);
                    setRapFlowSheet(isRoundShape(val) ? 'round' : 'pear');
                  }}
                  className="h-8 rounded border border-light-outline-variant bg-light-surface px-1 font-body text-[11px]"
                >
                  <optgroup label="Pear Rapaport (All Non-Round Fancy Shapes)">
                    {NON_ROUND_FANCY_SHAPES.map((shape) => (
                      <option key={shape} value={shape}>
                        {shape}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Round Rapaport">
                    {ROUND_SHAPE_OPTIONS.map((shape) => (
                      <option key={shape} value={shape}>
                        {shape}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </label>
              <label className="flex flex-col gap-0.5">
                <span className="font-label text-[10px] text-light-on-surface-variant">Carat</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="99.99"
                  value={rapCalcCarat}
                  onChange={(e) => setRapCalcCarat(Math.max(0.01, parseFloat(e.target.value) || 0.01))}
                  className="h-8 rounded border border-light-outline-variant bg-light-surface px-1 font-mono text-[11px] tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-0.5">
                <span className="font-label text-[10px] text-light-on-surface-variant">
                  Color (D–Z)
                </span>
                <select
                  value={rapCalcColor}
                  onChange={(e) => setRapCalcColor(e.target.value)}
                  className="h-8 rounded border border-light-outline-variant bg-light-surface px-1 font-mono text-[11px]"
                >
                  {ALL_DIAMOND_COLORS.map((c) => (
                    <option key={c} value={c}>
                      {c > 'M' ? `${c} (M Rap)` : c}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-0.5">
                <span className="font-label text-[10px] text-light-on-surface-variant">
                  Clarity (IF–I3)
                </span>
                <select
                  value={rapCalcClarity}
                  onChange={(e) => setRapCalcClarity(e.target.value)}
                  className="h-8 rounded border border-light-outline-variant bg-light-surface px-1 font-mono text-[11px]"
                >
                  {RAP_CLARITY_ORDER.map((cl) => (
                    <option key={cl} value={cl}>
                      {cl}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-0.5">
                <span className="font-label text-[10px] text-light-on-surface-variant">
                  Discount (%)
                </span>
                <input
                  type="number"
                  step="0.5"
                  min="-99.5"
                  max="100"
                  value={effectiveCalcDisc}
                  onChange={(e) => {
                    setRapCalcMode('disc');
                    setRapCalcNetOverride(null);
                    setRapCalcTotalOverride(null);
                    setRapCalcDisc(parseFloat(e.target.value) || 0);
                  }}
                  className={`h-8 rounded border bg-light-surface px-1 font-mono text-[11px] tabular-nums ${
                    rapCalcMode === 'disc' ? 'border-light-primary' : 'border-light-outline-variant'
                  }`}
                />
              </label>
            </div>

            <div className="flex items-center justify-between gap-1.5 flex-wrap">
              <span className="font-label text-[10px] text-light-on-surface-variant">
                {rapCalcOrigin} White %:
              </span>
              <div className="flex items-center gap-1 flex-wrap">
                {(rapCalcOrigin === 'Lab-Grown'
                  ? [-92, -88, -85, -80, -75]
                  : [-50, -40, -30, -20, -10]
                ).map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      setRapCalcMode('disc');
                      setRapCalcNetOverride(null);
                      setRapCalcTotalOverride(null);
                      setRapCalcDisc(pct);
                    }}
                    className={`px-2 py-0.5 rounded border font-mono text-[10px] tabular-nums ${
                      rapCalcMode === 'disc' && Math.abs(effectiveCalcDisc - pct) < 0.01
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5 rounded border border-light-outline-variant bg-light-surface p-2 text-center items-center">
              <div>
                <div className="text-[10px] text-light-on-surface-variant">PDF Value</div>
                <div className="font-mono text-label-md text-light-on-surface tabular-nums font-semibold">
                  {calcPdfVal}
                </div>
              </div>
              <div>
                <div className="text-[10px] text-light-on-surface-variant">Rap (+00)</div>
                <div className="font-mono text-label-md text-light-on-surface tabular-nums font-semibold">
                  ${calcRapUsd.toLocaleString('en-US')}
                </div>
              </div>
              <label className="flex flex-col gap-0.5 text-center">
                <span className="text-[10px] text-light-on-surface-variant">Net $/ct ($)</span>
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={calcNetPerCt}
                  onChange={(e) => {
                    const nextVal = Math.max(0, parseFloat(e.target.value) || 0);
                    setRapCalcMode('perct');
                    setRapCalcNetOverride(nextVal);
                    setRapCalcTotalOverride(null);
                    setRapCalcDisc(
                      Number((((nextVal / Math.max(1, calcRapUsd)) - 1) * 100).toFixed(2))
                    );
                  }}
                  className={`w-full h-7 rounded border bg-light-surface-container-low px-1 text-center font-mono text-label-sm text-light-primary font-semibold tabular-nums ${
                    rapCalcMode === 'perct' ? 'border-light-primary' : 'border-light-outline-variant'
                  }`}
                />
              </label>
              <label className="flex flex-col gap-0.5 text-center">
                <span className="text-[10px] text-light-on-surface-variant">Total USD ($)</span>
                <input
                  type="number"
                  step="1"
                  min="1"
                  value={calcTotalUsd}
                  onChange={(e) => {
                    const nextTotal = Math.max(0, parseFloat(e.target.value) || 0);
                    const nextPerCt = Math.round(nextTotal / Math.max(0.01, rapCalcCarat));
                    setRapCalcMode('total');
                    setRapCalcTotalOverride(nextTotal);
                    setRapCalcNetOverride(null);
                    setRapCalcDisc(
                      Number((((nextPerCt / Math.max(1, calcRapUsd)) - 1) * 100).toFixed(2))
                    );
                  }}
                  className={`w-full h-7 rounded border bg-light-surface-container-low px-1 text-center font-mono text-label-sm text-light-primary font-semibold tabular-nums ${
                    rapCalcMode === 'total' ? 'border-light-primary' : 'border-light-outline-variant'
                  }`}
                />
              </label>
            </div>

            <div className="rounded bg-light-secondary-container px-2.5 py-2 font-mono text-[10px] text-light-on-secondary-container tabular-nums">
              {rapCalcOrigin} · {rapCalcCarat.toFixed(2)} ct · {rapCalcShape} ({shapeSheetNote}) · {colorNote} ·{' '}
              {rapCalcClarity} → Rap ${calcRapUsd.toLocaleString('en-US')}/ct · {discText} = $
              {calcNetPerCt.toLocaleString('en-US')}/ct × {rapCalcCarat.toFixed(2)} = $
              {calcTotalUsd.toLocaleString('en-US')}
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigateTo('diamond-inventory')}
            className="py-2 px-3 rounded border border-light-primary/40 bg-light-primary/10 font-label text-label-sm text-light-primary hover:bg-light-primary/15 transition-colors"
          >
            View Updated Diamonds in Search
          </button>
        </div>
      )}
    </div>
  );
};
