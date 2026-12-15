import React, { useMemo, useState } from 'react';
import { AppHeader } from '../components/AppHeader';
import { BottomNav } from '../components/BottomNav';
import { HorizontalSlider } from '../components/HorizontalSlider';
import { useApp } from '../context/AppContext';
import { DIAMOND_SHAPES } from '../data/shapes';
import { WORLD_COUNTRIES } from '../data/countries';
import { filterDiamonds } from '../utils/diamondFilter';

const CARAT_BUCKETS = [
  '0.30-0.39', '0.40-0.49', '0.50-0.59', '0.60-0.69', '0.70-0.89', '0.90-0.99',
  '1.00-1.49', '1.50-1.99', '2.00-2.99', '3.00-3.99', '4.00-4.99', '5.00-5.99', '10.00+',
];

const WHITE_COLORS = [
  'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L', 'M', 'N',
  'O', 'P', 'Q', 'R', 'S', 'T', 'U', 'V', 'W', 'X', 'Y', 'Z',
];

const FANCY_INTENSITIES = [
  'Faint', 'Very Light', 'Light', 'Fancy Light', 'Fancy', 'Intense', 'Vivid', 'Deep', 'Dark',
];

const FANCY_OVERTONES = [
  'None', 'Brownish', 'Grayish', 'Greenish', 'Orangy', 'Pinkish', 'Purplish', 'Yellowish', 'Bluish',
];

const FANCY_COLORS = [
  'Yellow', 'Pink', 'Blue', 'Green', 'Brown', 'Orange', 'Champagne', 'Cognac', 'Chameleon', 'Red', 'Gray', 'Black',
];

const CLARITIES = ['FL', 'IF', 'VVS1', 'VVS2', 'VS1', 'VS2', 'SI1', 'SI2', 'I1', 'I2', 'I3'];
const FINISH_PRESETS = ['3X', 'EX-', 'VG+', 'VG-'];
const GRADE_OPTIONS = ['EX', 'VG', 'GD', 'FR', 'PR'];
const FLUOR_INTENSITY = ['None', 'Faint', 'Medium', 'Strong', 'Very Strong'];
const FLUOR_COLOR = ['Blue', 'Yellow', 'White', 'Orange', 'Green'];
const MILKY_OPTIONS = ['None', 'Faint', 'Light', 'Medium', 'Heavy'];
const SHADE_CONTAINS = ['None', 'Yellow', 'Brown', 'Faint Brown', 'Green', 'Gray', 'Pink', 'Blue', 'Mixed'];
const LABS = ['GIA', 'GIA DOR', 'HRD', 'IGI', 'AGS', 'CGL', 'IDL', 'SGL', 'IDT', 'Other'];
const GIRDLES = [
  'Extr. Thin', 'Very Thin', 'Thin', 'Slightly Thin', 'Medium',
  'Slightly Thick', 'Thick', 'Very Thick', 'Extr. Thick',
];
const CULET_SIZES = ['None', 'Very Small', 'Small', 'Medium', 'Slightly Large', 'Large', 'Very Large'];
const CULET_CONDS = ['None', 'Pointed', 'Chipped', 'Abraded'];

interface MeasurementDef {
  key: string;
  group: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  decimals: number;
}

const MEASUREMENT_FIELDS: MeasurementDef[] = [
  { key: 'depthPct', group: 'Percentage', label: 'Depth %', unit: '%', min: 50, max: 80, step: 0.5, decimals: 1 },
  { key: 'tablePct', group: 'Percentage', label: 'Table %', unit: '%', min: 45, max: 75, step: 0.5, decimals: 1 },
  { key: 'lengthMm', group: 'Metric', label: 'Length', unit: 'mm', min: 3, max: 18, step: 0.1, decimals: 2 },
  { key: 'widthMm', group: 'Metric', label: 'Width', unit: 'mm', min: 3, max: 15, step: 0.1, decimals: 2 },
  { key: 'depthMm', group: 'Metric', label: 'Depth', unit: 'mm', min: 2, max: 12, step: 0.1, decimals: 2 },
  { key: 'ratio', group: 'Metric', label: 'Ratio', unit: ':1.00', min: 1, max: 2.5, step: 0.05, decimals: 2 },
  { key: 'crownHeight', group: 'Crown', label: 'Height %', unit: '%', min: 8, max: 20, step: 0.5, decimals: 1 },
  { key: 'crownAngle', group: 'Crown', label: 'Angle', unit: '°', min: 25, max: 42, step: 0.5, decimals: 1 },
  { key: 'pavilionDepth', group: 'Pavilion', label: 'Depth %', unit: '%', min: 38, max: 48, step: 0.5, decimals: 1 },
  { key: 'pavilionAngle', group: 'Pavilion', label: 'Angle', unit: '°', min: 38, max: 44, step: 0.2, decimals: 1 },
];

function toggleInList(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

export const DiamondSearchCriteriaScreen: React.FC = () => {
  const {
    diamonds,
    diamondCriteria,
    setDiamondCriteria,
    resetDiamondCriteria,
    navigateTo,
  } = useApp();

  const [showMoreShapes, setShowMoreShapes] = useState(false);
  const [colorByRange, setColorByRange] = useState(true);
  const [clarityByRange, setClarityByRange] = useState(true);
  const [shadeContainsOnly, setShadeContainsOnly] = useState(false);
  const [advancedOpen, setAdvancedOpen] = useState(true);
  const [measurementsOpen, setMeasurementsOpen] = useState(false);
  const [countryOpen, setCountryOpen] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');
  const [openInclusion, setOpenInclusion] = useState<string | null>(null);
  const [selectedGirdle, setSelectedGirdle] = useState<string[]>([]);
  const [selectedCuletSize, setSelectedCuletSize] = useState<string[]>([]);
  const [selectedCuletCond, setSelectedCuletCond] = useState<string[]>([]);
  const [inclusionLevels, setInclusionLevels] = useState<Record<string, string>>({
    Black: 'None',
    White: 'None',
    Open: 'None',
    'Eye Clean': 'Yes',
  });
  const [measurementRanges, setMeasurementRanges] = useState<
    Record<string, { from: string; to: string }>
  >(() =>
    Object.fromEntries(
      MEASUREMENT_FIELDS.map((f) => [
        f.key,
        { from: f.min.toFixed(f.decimals), to: f.max.toFixed(f.decimals) },
      ])
    )
  );

  // Derive color indices for White D-Z range select
  const whiteFromIdx = useMemo(() => {
    if (diamondCriteria.whiteColors.length === 0) return -1;
    const indices = diamondCriteria.whiteColors
      .map((c) => WHITE_COLORS.indexOf(c))
      .filter((i) => i >= 0);
    return indices.length > 0 ? Math.min(...indices) : -1;
  }, [diamondCriteria.whiteColors]);

  const whiteToIdx = useMemo(() => {
    if (diamondCriteria.whiteColors.length === 0) return -1;
    const indices = diamondCriteria.whiteColors
      .map((c) => WHITE_COLORS.indexOf(c))
      .filter((i) => i >= 0);
    return indices.length > 0 ? Math.max(...indices) : -1;
  }, [diamondCriteria.whiteColors]);

  // Derive clarity indices for Clarity range select
  const clarityFromIdx = useMemo(() => {
    if (diamondCriteria.clarity.length === 0) return -1;
    const indices = diamondCriteria.clarity
      .map((c) => CLARITIES.indexOf(c))
      .filter((i) => i >= 0);
    return indices.length > 0 ? Math.min(...indices) : -1;
  }, [diamondCriteria.clarity]);

  const clarityToIdx = useMemo(() => {
    if (diamondCriteria.clarity.length === 0) return -1;
    const indices = diamondCriteria.clarity
      .map((c) => CLARITIES.indexOf(c))
      .filter((i) => i >= 0);
    return indices.length > 0 ? Math.max(...indices) : -1;
  }, [diamondCriteria.clarity]);

  const naturalTotal = useMemo(
    () => diamonds.filter((d) => d.origin === 'Natural').length,
    [diamonds]
  );
  const labTotal = useMemo(
    () => diamonds.filter((d) => d.origin === 'Lab-Grown').length,
    [diamonds]
  );

  const matchingCount = useMemo(
    () => filterDiamonds(diamonds, diamondCriteria).length,
    [diamonds, diamondCriteria]
  );

  const displayCount = matchingCount;

  const pillClass = (active: boolean) =>
    `shrink-0 px-2.5 py-1 rounded border font-label text-label-sm transition-colors duration-state-change ${
      active
        ? 'border-light-primary bg-light-primary text-light-on-primary'
        : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
    }`;

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-32">
      <AppHeader />

      <main className="flex-1 px-page-margin pt-3 flex flex-col gap-gutter-lg">
        {/* Origin Toggle */}
        <section aria-label="Diamond origin">
          <div className="grid grid-cols-2 rounded-md border border-light-outline-variant bg-light-surface-container-low p-1 gap-1">
            {(['Natural', 'Lab-Grown'] as const).map((origin) => {
              const active = diamondCriteria.origin === origin;
              const countText = origin === 'Natural' ? naturalTotal : labTotal;
              return (
                <button
                  key={origin}
                  type="button"
                  onClick={() => setDiamondCriteria((p) => ({ ...p, origin }))}
                  className={`py-1.5 px-2.5 rounded font-label text-label-sm tabular-nums transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {origin} ({countText})
                </button>
              );
            })}
          </div>
        </section>

        {/* Quick Lookup */}
        <section aria-label="Quick lookup">
          <label className="flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
            <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
              search
            </span>
            <input
              type="text"
              value={diamondCriteria.query}
              onChange={(e) => setDiamondCriteria((p) => ({ ...p, query: e.target.value }))}
              placeholder="Enter Report# or Stock ID"
              className="w-full bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
            />
          </label>
        </section>

        {/* Shape Grid (39 Shapes) */}
        <section aria-label="Diamond shape" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-baseline gap-gutter-sm min-w-0">
              <h2 className="font-title text-title-md text-light-on-surface">Shape</h2>
              <span className="font-label text-label-sm text-light-primary truncate">
                {diamondCriteria.shapes.length > 0 ? diamondCriteria.shapes.join(', ') : 'Any Shape'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowMoreShapes((s) => !s)}
              aria-expanded={showMoreShapes}
              className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-primary hover:underline shrink-0"
            >
              <span>{showMoreShapes ? 'Show Less' : 'Show More Shapes (+33)'}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {showMoreShapes ? 'expand_less' : 'expand_more'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-3 items-stretch gap-1.5 p-1.5 rounded-md bg-light-surface-container-low border border-light-surface-container">
            {DIAMOND_SHAPES.filter((s) => showMoreShapes || !s.isExtra).map((shape) => {
              const active = diamondCriteria.shapes.includes(shape.name);
              return (
                <button
                  key={shape.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setDiamondCriteria((p) => ({
                      ...p,
                      shapes: toggleInList(p.shapes, shape.name),
                    }))
                  }
                  className={`h-full min-h-14 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1.5 rounded border transition-colors duration-state-change ${
                    active
                      ? 'border-light-primary bg-light-surface-variant text-light-on-surface'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  {shape.svg ? (
                    <span
                      className={`diamond-shape-svg [&>svg]:w-6 [&>svg]:h-6 ${
                        active ? 'diamond-shape-svg-active' : ''
                      }`}
                      dangerouslySetInnerHTML={{ __html: shape.svg }}
                    />
                  ) : (
                    <span
                      className={`material-symbols-outlined text-title-md rounded-full p-1 transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'border border-light-outline-variant text-light-on-surface-variant'
                      }`}
                    >
                      diamond
                    </span>
                  )}
                  <span className="font-label text-label-sm text-center leading-tight">{shape.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Size / Carat */}
        <section aria-label="Carat weight" className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Size (Carat)</h2>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
              <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">From</span>
              <div className="flex items-center gap-1 min-w-0">
                <input
                  type="text"
                  inputMode="decimal"
                  value={diamondCriteria.caratFrom}
                  onChange={(e) => setDiamondCriteria((p) => ({ ...p, caratFrom: e.target.value }))}
                  placeholder="0.30"
                  className="w-14 text-right bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">ct</span>
              </div>
            </label>
            <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
              <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">To</span>
              <div className="flex items-center gap-1 min-w-0">
                <input
                  type="text"
                  inputMode="decimal"
                  value={diamondCriteria.caratTo}
                  onChange={(e) => setDiamondCriteria((p) => ({ ...p, caratTo: e.target.value }))}
                  placeholder="10.00"
                  className="w-14 text-right bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">ct</span>
              </div>
            </label>
          </div>

          <HorizontalSlider ariaLabel="Carat range presets">
            {CARAT_BUCKETS.map((bucket) => {
              const [fromVal, toVal] = bucket.replace('+', '').split('-');
              const active =
                diamondCriteria.caratFrom === fromVal &&
                (toVal ? diamondCriteria.caratTo === toVal : diamondCriteria.caratTo === '50.00');
              return (
                <button
                  key={bucket}
                  type="button"
                  onClick={() =>
                    setDiamondCriteria((p) => ({
                      ...p,
                      caratFrom: fromVal,
                      caratTo: toVal || '50.00',
                    }))
                  }
                  className={`shrink-0 px-2 py-1 rounded border font-mono text-label-sm tabular-nums ${
                    active
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                  }`}
                >
                  {bucket}
                </button>
              );
            })}
          </HorizontalSlider>
        </section>

        {/* Color */}
        <section aria-label="Diamond color" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <h2 className="font-title text-title-md text-light-on-surface">Color</h2>
              {diamondCriteria.colorMode === 'white' && (
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={colorByRange}
                    onChange={(e) => setColorByRange(e.target.checked)}
                    className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                  />
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    By Range
                  </span>
                </label>
              )}
            </div>
            <div className="inline-flex rounded border border-light-outline-variant bg-light-surface-container-low p-0.5">
              <button
                type="button"
                onClick={() => setDiamondCriteria((p) => ({ ...p, colorMode: 'white' }))}
                className={`px-3 py-1 rounded-sm font-label text-label-sm ${
                  diamondCriteria.colorMode === 'white'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                White
              </button>
              <button
                type="button"
                onClick={() => setDiamondCriteria((p) => ({ ...p, colorMode: 'fancy' }))}
                className={`px-3 py-1 rounded-sm font-label text-label-sm ${
                  diamondCriteria.colorMode === 'fancy'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'text-light-on-surface-variant'
                }`}
              >
                Fancy
              </button>
            </div>
          </div>

          {diamondCriteria.colorMode === 'white' ? (
            <div className="flex flex-col gap-2">
              {colorByRange && (
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
                    <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                      From
                    </span>
                    <select
                      aria-label="From white color"
                      value={whiteFromIdx >= 0 ? WHITE_COLORS[whiteFromIdx] : ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) {
                          setDiamondCriteria((p) => ({ ...p, whiteColors: [] }));
                          return;
                        }
                        const start = WHITE_COLORS.indexOf(val);
                        const end = whiteToIdx >= 0 ? Math.max(start, whiteToIdx) : start;
                        setDiamondCriteria((p) => ({
                          ...p,
                          whiteColors: WHITE_COLORS.slice(start, end + 1),
                        }));
                      }}
                      className="bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface focus:outline-none cursor-pointer text-right"
                    >
                      <option value="">Any</option>
                      {WHITE_COLORS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
                    <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                      To
                    </span>
                    <select
                      aria-label="To white color"
                      value={whiteToIdx >= 0 ? WHITE_COLORS[whiteToIdx] : ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (!val) {
                          setDiamondCriteria((p) => ({ ...p, whiteColors: [] }));
                          return;
                        }
                        const end = WHITE_COLORS.indexOf(val);
                        const start = whiteFromIdx >= 0 ? Math.min(whiteFromIdx, end) : 0;
                        setDiamondCriteria((p) => ({
                          ...p,
                          whiteColors: WHITE_COLORS.slice(start, end + 1),
                        }));
                      }}
                      className="bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface focus:outline-none cursor-pointer text-right"
                    >
                      <option value="">Any</option>
                      {WHITE_COLORS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              )}
              <HorizontalSlider ariaLabel="White D-Z colors">
                {WHITE_COLORS.map((c) => {
                  const active = diamondCriteria.whiteColors.includes(c);
                  return (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setDiamondCriteria((p) => ({
                          ...p,
                          whiteColors: toggleInList(p.whiteColors, c),
                        }))
                      }
                      className={pillClass(active)}
                    >
                      {c}
                    </button>
                  );
                })}
              </HorizontalSlider>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Intensity
                </span>
                <HorizontalSlider ariaLabel="Fancy intensity">
                  {FANCY_INTENSITIES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setDiamondCriteria((p) => ({
                          ...p,
                          fancyIntensity: toggleInList(p.fancyIntensity, item),
                        }))
                      }
                      className={pillClass(diamondCriteria.fancyIntensity.includes(item))}
                    >
                      {item}
                    </button>
                  ))}
                </HorizontalSlider>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Overtone
                </span>
                <HorizontalSlider ariaLabel="Fancy overtone">
                  {FANCY_OVERTONES.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setDiamondCriteria((p) => ({
                          ...p,
                          fancyOvertone: toggleInList(p.fancyOvertone, item),
                        }))
                      }
                      className={pillClass(diamondCriteria.fancyOvertone.includes(item))}
                    >
                      {item}
                    </button>
                  ))}
                </HorizontalSlider>
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Main Color
                </span>
                <HorizontalSlider ariaLabel="Fancy main color">
                  {FANCY_COLORS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setDiamondCriteria((p) => ({
                          ...p,
                          fancyColors: toggleInList(p.fancyColors, item),
                        }))
                      }
                      className={pillClass(diamondCriteria.fancyColors.includes(item))}
                    >
                      {item}
                    </button>
                  ))}
                </HorizontalSlider>
              </div>
            </div>
          )}
        </section>

        {/* Clarity */}
        <section aria-label="Clarity" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">Clarity</h2>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={clarityByRange}
                onChange={(e) => setClarityByRange(e.target.checked)}
                className="rounded border-light-outline text-light-primary focus:ring-light-primary"
              />
              <span className="font-label text-label-sm text-light-on-surface-variant">
                By Range
              </span>
            </label>
          </div>

          {clarityByRange && (
            <div className="grid grid-cols-2 gap-gutter-sm">
              <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
                <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                  From
                </span>
                <select
                  aria-label="From clarity"
                  value={clarityFromIdx >= 0 ? CLARITIES[clarityFromIdx] : ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      setDiamondCriteria((p) => ({ ...p, clarity: [] }));
                      return;
                    }
                    const start = CLARITIES.indexOf(val);
                    const end = clarityToIdx >= 0 ? Math.max(start, clarityToIdx) : start;
                    setDiamondCriteria((p) => ({
                      ...p,
                      clarity: CLARITIES.slice(start, end + 1),
                    }));
                  }}
                  className="bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface focus:outline-none cursor-pointer text-right"
                >
                  <option value="">Any</option>
                  {CLARITIES.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
                <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                  To
                </span>
                <select
                  aria-label="To clarity"
                  value={clarityToIdx >= 0 ? CLARITIES[clarityToIdx] : ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (!val) {
                      setDiamondCriteria((p) => ({ ...p, clarity: [] }));
                      return;
                    }
                    const end = CLARITIES.indexOf(val);
                    const start = clarityFromIdx >= 0 ? Math.min(clarityFromIdx, end) : 0;
                    setDiamondCriteria((p) => ({
                      ...p,
                      clarity: CLARITIES.slice(start, end + 1),
                    }));
                  }}
                  className="bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface focus:outline-none cursor-pointer text-right"
                >
                  <option value="">Any</option>
                  {CLARITIES.map((grade) => (
                    <option key={grade} value={grade}>
                      {grade}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          )}

          <HorizontalSlider ariaLabel="Clarity grades">
            {CLARITIES.map((grade) => (
              <button
                key={grade}
                type="button"
                aria-pressed={diamondCriteria.clarity.includes(grade)}
                onClick={() =>
                  setDiamondCriteria((p) => ({
                    ...p,
                    clarity: toggleInList(p.clarity, grade),
                  }))
                }
                className={pillClass(diamondCriteria.clarity.includes(grade))}
              >
                {grade}
              </button>
            ))}
          </HorizontalSlider>
        </section>

        {/* Finish & Cut/Polish/Symmetry */}
        <section aria-label="Finish presets and grading" className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Finish</h2>
          <HorizontalSlider ariaLabel="Finish presets">
            {FINISH_PRESETS.map((preset) => {
              const active = diamondCriteria.finishPreset.includes(preset);
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    const next = toggleInList(diamondCriteria.finishPreset, preset);
                    setDiamondCriteria((p) => ({
                      ...p,
                      finishPreset: next,
                      cut: preset === '3X' && !active ? ['EX'] : p.cut,
                      polish: preset === '3X' && !active ? ['EX'] : p.polish,
                      symmetry: preset === '3X' && !active ? ['EX'] : p.symmetry,
                    }));
                  }}
                  className={pillClass(active)}
                >
                  {preset}
                </button>
              );
            })}
          </HorizontalSlider>

          {[
            { label: 'Cut', key: 'cut' as const },
            { label: 'Polish', key: 'polish' as const },
            { label: 'Symmetry', key: 'symmetry' as const },
          ].map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant w-16 shrink-0">
                {row.label}
              </span>
              <div className="flex-1 min-w-0">
                <HorizontalSlider ariaLabel={`${row.label} grades`}>
                  {GRADE_OPTIONS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() =>
                        setDiamondCriteria((p) => ({
                          ...p,
                          [row.key]: toggleInList(p[row.key], g),
                        }))
                      }
                      className={pillClass(diamondCriteria[row.key].includes(g))}
                    >
                      {g}
                    </button>
                  ))}
                </HorizontalSlider>
              </div>
            </div>
          ))}
        </section>

        {/* Fluorescence */}
        <section aria-label="Fluorescence" className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Fluorescence</h2>
          <HorizontalSlider ariaLabel="Fluorescence intensity">
            {FLUOR_INTENSITY.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() =>
                  setDiamondCriteria((p) => ({
                    ...p,
                    fluorescenceIntensity: toggleInList(p.fluorescenceIntensity, item),
                  }))
                }
                className={pillClass(diamondCriteria.fluorescenceIntensity.includes(item))}
              >
                {item}
              </button>
            ))}
          </HorizontalSlider>
          <HorizontalSlider ariaLabel="Fluorescence color">
            {FLUOR_COLOR.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() =>
                  setDiamondCriteria((p) => ({
                    ...p,
                    fluorescenceColor: toggleInList(p.fluorescenceColor, c),
                  }))
                }
                className={pillClass(diamondCriteria.fluorescenceColor.includes(c))}
              >
                {c}
              </button>
            ))}
          </HorizontalSlider>
        </section>

        {/* Shade & No BGM */}
        <section aria-label="Shade and BGM" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex flex-col">
              <h2 className="font-title text-title-md text-light-on-surface">Shade, Milky &amp; BGM</h2>
              <span className="font-body text-[11px] text-light-on-surface-variant">
                Shade: None + Milky: None = Auto No BGM
              </span>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <span className="font-label text-label-sm text-light-primary">No BGM</span>
              <input
                type="checkbox"
                checked={diamondCriteria.noBgm}
                onChange={(e) => {
                  const checked = e.target.checked;
                  if (checked) {
                    setShadeContainsOnly(false);
                  }
                  setDiamondCriteria((p) => ({
                    ...p,
                    noBgm: checked,
                    milky: checked ? ['None'] : [],
                    shadeContains: checked ? ['None'] : [],
                  }));
                }}
                className="sr-only peer"
              />
              <span className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-light-surface-container-high border border-light-outline-variant transition-colors peer-checked:bg-light-primary peer-checked:border-light-primary after:content-[''] after:block after:h-3.5 after:w-3.5 after:rounded-full after:bg-light-surface after:translate-x-0.5 after:transition-transform peer-checked:after:translate-x-4" />
            </label>
          </div>
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-sm text-light-on-surface-variant">Milky</span>
            <HorizontalSlider ariaLabel="Milky options">
              {MILKY_OPTIONS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() =>
                    setDiamondCriteria((p) => {
                      const nextMilky = toggleInList(p.milky, m);
                      const isBothNone =
                        nextMilky.length === 1 &&
                        nextMilky[0] === 'None' &&
                        p.shadeContains.length === 1 &&
                        p.shadeContains[0] === 'None';
                      const hasNonNoneMilky = nextMilky.some((v) => v !== 'None');
                      return {
                        ...p,
                        milky: nextMilky,
                        noBgm: isBothNone ? true : hasNonNoneMilky ? false : p.noBgm && nextMilky.includes('None'),
                      };
                    })
                  }
                  className={pillClass(diamondCriteria.milky.includes(m))}
                >
                  {m}
                </button>
              ))}
            </HorizontalSlider>
          </div>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Shade Filter ({shadeContainsOnly ? 'Contains' : diamondCriteria.noBgm ? 'No BGM (None)' : 'Any'})
              </span>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={shadeContainsOnly}
                  onChange={(e) => setShadeContainsOnly(e.target.checked)}
                  className="sr-only peer"
                />
                <span className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-light-surface-container-high border border-light-outline-variant transition-colors peer-checked:bg-light-primary peer-checked:border-light-primary after:content-[''] after:block after:h-3.5 after:w-3.5 after:rounded-full after:bg-light-surface after:translate-x-0.5 after:transition-transform peer-checked:after:translate-x-4" />
                <span className="font-label text-label-sm text-light-on-surface">Contains</span>
              </label>
            </div>
            <HorizontalSlider ariaLabel="Shade filter options">
              {SHADE_CONTAINS.map((shade) => (
                <button
                  key={shade}
                  type="button"
                  onClick={() =>
                    setDiamondCriteria((p) => {
                      const nextShade = toggleInList(p.shadeContains, shade);
                      const isBothNone =
                        nextShade.length === 1 &&
                        nextShade[0] === 'None' &&
                        p.milky.length === 1 &&
                        p.milky[0] === 'None';
                      const hasNonNoneShade = nextShade.some((v) => v !== 'None');
                      return {
                        ...p,
                        shadeContains: nextShade,
                        noBgm: isBothNone ? true : hasNonNoneShade ? false : p.noBgm && nextShade.includes('None'),
                      };
                    })
                  }
                  className={pillClass(diamondCriteria.shadeContains.includes(shade))}
                >
                  {shade}
                </button>
              ))}
            </HorizontalSlider>
          </div>
        </section>

        {/* Country / Location */}
        <section aria-label="Country location" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-2 min-w-0">
              <h2 className="font-title text-title-md text-light-on-surface">Country / Location</h2>
              {diamondCriteria.locations.length > 0 && (
                <span className="font-label text-label-sm text-light-primary tabular-nums">
                  ({diamondCriteria.locations.length})
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              {diamondCriteria.locations.length > 0 && (
                <button
                  type="button"
                  onClick={() => setDiamondCriteria((p) => ({ ...p, locations: [] }))}
                  className="font-label text-label-sm text-light-primary hover:underline"
                >
                  Clear
                </button>
              )}
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <span className="font-label text-label-sm text-light-on-surface-variant">Exclude</span>
                <input
                  type="checkbox"
                  checked={diamondCriteria.excludeLocations}
                  onChange={(e) =>
                    setDiamondCriteria((p) => ({ ...p, excludeLocations: e.target.checked }))
                  }
                  className="sr-only peer"
                />
                <span className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-light-surface-container-high border border-light-outline-variant transition-colors peer-checked:bg-light-primary peer-checked:border-light-primary after:content-[''] after:block after:h-3.5 after:w-3.5 after:rounded-full after:bg-light-surface after:translate-x-0.5 after:transition-transform peer-checked:after:translate-x-4" />
              </label>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setCountryOpen((o) => !o)}
            aria-expanded={countryOpen}
            className="w-full flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 text-left hover:border-light-primary transition-colors"
          >
            <span className="font-body text-label-md text-light-on-surface truncate">
              {diamondCriteria.locations.length > 0
                ? `${diamondCriteria.locations.slice(0, 3).join(', ')}${
                    diamondCriteria.locations.length > 3
                      ? ` +${diamondCriteria.locations.length - 3} more`
                      : ''
                  }`
                : 'All Countries (Click to select)'}
            </span>
            <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
              {countryOpen ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {countryOpen && (
            <div className="rounded-md border border-light-outline-variant bg-light-surface overflow-hidden flex flex-col">
              <label className="flex items-center gap-2 border-b border-light-surface-container bg-light-surface-container-low px-2.5 py-1.5">
                <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0" aria-hidden="true">
                  search
                </span>
                <input
                  type="text"
                  value={countrySearch}
                  onChange={(e) => setCountrySearch(e.target.value)}
                  placeholder="Search any country..."
                  aria-label="Filter world countries"
                  className="w-full bg-transparent border-0 p-0 font-body text-label-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
                />
                {countrySearch && (
                  <button
                    type="button"
                    onClick={() => setCountrySearch('')}
                    aria-label="Clear country search"
                    className="text-light-on-surface-variant hover:text-light-on-surface"
                  >
                    <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                      close
                    </span>
                  </button>
                )}
              </label>
              <div className="max-h-56 overflow-y-auto divide-y divide-light-surface-container">
                {WORLD_COUNTRIES.filter((c) =>
                  c.toLowerCase().includes(countrySearch.trim().toLowerCase())
                ).map((country) => {
                  const checked = diamondCriteria.locations.includes(country);
                  return (
                    <label
                      key={country}
                      className={`flex items-center gap-2.5 px-3 py-2 cursor-pointer transition-colors ${
                        checked
                          ? 'bg-light-surface-variant/60 text-light-on-surface'
                          : 'hover:bg-light-surface-container-low text-light-on-surface'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setDiamondCriteria((p) => ({
                            ...p,
                            locations: toggleInList(p.locations, country),
                          }))
                        }
                        className="rounded border-light-outline text-light-primary focus:ring-light-primary shrink-0"
                      />
                      <span className="font-body text-label-md truncate">{country}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Certified & Grading Report */}
        <section aria-label="Certified and Grading Report" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">
              Certified &amp; Grading Report
            </h2>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Certified only
              </span>
              <input
                type="checkbox"
                checked={diamondCriteria.certifiedOnly}
                onChange={(e) =>
                  setDiamondCriteria((p) => ({ ...p, certifiedOnly: e.target.checked }))
                }
                className="sr-only peer"
              />
              <span className="relative inline-flex h-5 w-9 shrink-0 items-center rounded-full bg-light-surface-container-high border border-light-outline-variant transition-colors peer-checked:bg-light-primary peer-checked:border-light-primary after:content-[''] after:block after:h-3.5 after:w-3.5 after:rounded-full after:bg-light-surface after:translate-x-0.5 after:transition-transform peer-checked:after:translate-x-4" />
            </label>
          </div>
          <HorizontalSlider ariaLabel="Grading laboratories">
            {LABS.map((lab) => (
              <button
                key={lab}
                type="button"
                onClick={() =>
                  setDiamondCriteria((p) => ({
                    ...p,
                    labs: toggleInList(p.labs, lab),
                  }))
                }
                className={pillClass(diamondCriteria.labs.includes(lab))}
              >
                {lab}
              </button>
            ))}
          </HorizontalSlider>
        </section>

        {/* Advanced Search Accordion */}
        <section className="flex flex-col gap-gutter-md pt-2 border-t border-light-outline-variant">
          <button
            type="button"
            aria-expanded={advancedOpen}
            onClick={() => setAdvancedOpen((o) => !o)}
            className="w-full flex items-center justify-between py-1 text-left"
          >
            <span className="font-title text-title-md text-light-on-surface">Advanced Search</span>
            <span className="material-symbols-outlined text-title-lg text-light-on-surface-variant">
              {advancedOpen ? 'remove' : 'add'}
            </span>
          </button>

          {advancedOpen && (
            <div className="flex flex-col gap-gutter-lg">
              {/* Girdle */}
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-light-on-surface">Girdle</h3>
                <HorizontalSlider ariaLabel="Girdle thickness">
                  {GIRDLES.map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setSelectedGirdle((prev) => toggleInList(prev, g))}
                      className={pillClass(selectedGirdle.includes(g))}
                    >
                      {g}
                    </button>
                  ))}
                </HorizontalSlider>
              </div>

              {/* Culet Size */}
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-light-on-surface">Culet Size</h3>
                <HorizontalSlider ariaLabel="Culet size">
                  {CULET_SIZES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedCuletSize((prev) => toggleInList(prev, c))}
                      className={pillClass(selectedCuletSize.includes(c))}
                    >
                      {c}
                    </button>
                  ))}
                </HorizontalSlider>
              </div>

              {/* Culet Condition */}
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-light-on-surface">Culet Condition</h3>
                <HorizontalSlider ariaLabel="Culet condition">
                  {CULET_CONDS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setSelectedCuletCond((prev) => toggleInList(prev, c))}
                      className={pillClass(selectedCuletCond.includes(c))}
                    >
                      {c}
                    </button>
                  ))}
                </HorizontalSlider>
              </div>

              {/* Treatment */}
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-light-on-surface">Treatment</h3>
                <div className="flex items-center gap-4 flex-wrap">
                  {[
                    { value: 'none' as const, label: 'None' },
                    { value: 'only-treated' as const, label: 'Only Treated' },
                    { value: 'includes-treated' as const, label: 'Includes Treated' },
                  ].map((opt) => (
                    <label key={opt.value} className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="radio"
                        name="treatment"
                        checked={diamondCriteria.treatment === opt.value}
                        onChange={() =>
                          setDiamondCriteria((p) => ({ ...p, treatment: opt.value }))
                        }
                        className="text-light-primary border-light-outline-variant focus:ring-light-primary"
                      />
                      <span className="font-label text-label-md text-light-on-surface">
                        {opt.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Inclusions */}
              <div className="flex flex-col gap-gutter-sm">
                <h3 className="font-title text-title-md text-light-on-surface">Inclusions</h3>
                <div className="flex flex-col divide-y divide-light-outline-variant border-y border-light-outline-variant">
                  {[
                    { name: 'Black', opts: ['None', 'Light', 'Medium', 'Heavy'] },
                    { name: 'White', opts: ['None', 'Light', 'Medium', 'Heavy'] },
                    { name: 'Open', opts: ['None', 'Light', 'Medium', 'Heavy'] },
                    { name: 'Eye Clean', opts: ['Yes', 'No'] },
                  ].map((inc) => {
                    const isOpen = openInclusion === inc.name;
                    return (
                      <div key={inc.name} className="py-2.5">
                        <button
                          type="button"
                          onClick={() => setOpenInclusion(isOpen ? null : inc.name)}
                          className="w-full flex items-center justify-between text-left"
                        >
                          <span className="font-label text-label-lg text-light-on-surface">
                            {inc.name}{' '}
                            <span className="font-label text-label-sm text-light-primary ml-1">
                              ({inclusionLevels[inc.name]})
                            </span>
                          </span>
                          <span className="material-symbols-outlined text-title-md text-light-on-surface-variant">
                            {isOpen ? 'remove' : 'add'}
                          </span>
                        </button>
                        {isOpen && (
                          <div className="pt-2">
                            <HorizontalSlider ariaLabel={`${inc.name} options`}>
                              {inc.opts.map((opt) => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setInclusionLevels((prev) => ({ ...prev, [inc.name]: opt }))
                                  }
                                  className={`shrink-0 px-3 py-1 rounded border font-label text-label-sm ${
                                    inclusionLevels[inc.name] === opt
                                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                                      : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                                  }`}
                                >
                                  {opt}
                                </button>
                              ))}
                            </HorizontalSlider>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Measurements */}
              <div className="flex flex-col gap-gutter-md">
                <button
                  type="button"
                  onClick={() => setMeasurementsOpen((o) => !o)}
                  className="w-full flex items-center justify-between py-1 text-left"
                >
                  <span className="font-title text-title-md text-light-on-surface">
                    Measurements
                  </span>
                  <span className="material-symbols-outlined text-title-lg text-light-on-surface-variant">
                    {measurementsOpen ? 'remove' : 'add'}
                  </span>
                </button>
                {measurementsOpen && (
                  <div className="flex flex-col gap-gutter-md">
                    {['Percentage', 'Metric', 'Crown', 'Pavilion'].map((groupName) => (
                      <div key={groupName} className="flex flex-col gap-gutter-sm">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          {groupName}
                        </span>
                        {MEASUREMENT_FIELDS.filter((f) => f.group === groupName).map((field) => {
                          const current = measurementRanges[field.key];
                          return (
                            <div
                              key={field.key}
                              className="rounded border border-light-outline-variant bg-light-surface p-2 flex flex-col gap-1"
                            >
                              <span className="font-label text-label-sm text-light-on-surface">
                                {field.label}
                              </span>
                              <div className="grid grid-cols-2 gap-gutter-sm">
                                <div className="flex items-center rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1">
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    value={current.from}
                                    onChange={(e) =>
                                      setMeasurementRanges((prev) => ({
                                        ...prev,
                                        [field.key]: { ...prev[field.key], from: e.target.value },
                                      }))
                                    }
                                    placeholder="From"
                                    className="w-full bg-transparent border-0 p-0 font-mono text-mono-sm tabular-nums text-light-on-surface focus:outline-none"
                                  />
                                  <span className="font-mono text-label-sm text-light-on-surface-variant ml-1">
                                    {field.unit}
                                  </span>
                                </div>
                                <div className="flex items-center rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1">
                                  <input
                                    type="text"
                                    inputMode="decimal"
                                    value={current.to}
                                    onChange={(e) =>
                                      setMeasurementRanges((prev) => ({
                                        ...prev,
                                        [field.key]: { ...prev[field.key], to: e.target.value },
                                      }))
                                    }
                                    placeholder="To"
                                    className="w-full bg-transparent border-0 p-0 font-mono text-mono-sm tabular-nums text-light-on-surface focus:outline-none"
                                  />
                                  <span className="font-mono text-label-sm text-light-on-surface-variant ml-1">
                                    {field.unit}
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Sticky Search Action Bar */}
      <div className="fixed bottom-14 left-0 right-0 z-20 max-w-md mx-auto bg-light-surface border-t border-light-outline-variant px-page-margin py-2.5 grid grid-cols-3 gap-gutter-sm">
        <button
          type="button"
          onClick={() => {
            resetDiamondCriteria();
            setMeasurementRanges(
              Object.fromEntries(
                MEASUREMENT_FIELDS.map((f) => [
                  f.key,
                  { from: f.min.toFixed(f.decimals), to: f.max.toFixed(f.decimals) },
                ])
              )
            );
          }}
          className="col-span-1 inline-flex items-center justify-center px-3 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={() => navigateTo('diamond-inventory')}
          className="col-span-2 inline-flex items-center justify-center px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg tabular-nums hover:bg-light-primary-container"
        >
          Search {displayCount.toLocaleString()} Stones
        </button>
      </div>

      <BottomNav variant="5-tab-trade" />
    </div>
  );
};
