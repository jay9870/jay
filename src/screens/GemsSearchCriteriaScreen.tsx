import React, { useMemo, useState } from 'react';
import { AppHeader } from '../components/AppHeader';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { HorizontalSlider } from '../components/HorizontalSlider';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/inventory';
import { DIAMOND_SHAPES } from '../data/shapes';
import { filterGemstones } from '../utils/gemFilter';

interface GemVarietyOption {
  name: string;
  image: string;
  imgFilterClass?: string;
  isExtra?: boolean;
}

const VARIETIES: GemVarietyOption[] = [
  { name: 'Emerald', image: ASSETS.emeraldGem },
  { name: 'Ruby', image: ASSETS.rubyGem },
  { name: 'Sapphire', image: ASSETS.sapphireGem },
  { name: 'Paraiba', image: ASSETS.paraibaGem },
  { name: 'Tanzanite', image: ASSETS.tanzaniteGem },
  { name: 'Spinel', image: ASSETS.spinelGem },
  { name: 'Alexandrite', image: ASSETS.alexandriteGem, isExtra: true },
  { name: 'Aquamarine', image: ASSETS.aquamarineGem, isExtra: true },
  { name: 'Tourmaline', image: ASSETS.tourmalineGem, isExtra: true },
  { name: 'Morganite', image: ASSETS.spinelGem, imgFilterClass: 'brightness-110 saturate-75 hue-rotate-15', isExtra: true },
  { name: 'Garnet', image: ASSETS.rubyGem, imgFilterClass: 'brightness-90 contrast-110 saturate-125', isExtra: true },
  { name: 'Tsavorite', image: ASSETS.emeraldGem, imgFilterClass: 'saturate-125 hue-rotate-15 brightness-105', isExtra: true },
  { name: 'Amethyst', image: ASSETS.tanzaniteGem, imgFilterClass: 'hue-rotate-30 saturate-125', isExtra: true },
  { name: 'Citrine', image: ASSETS.citrineGem, isExtra: true },
  { name: 'Peridot', image: ASSETS.emeraldGem, imgFilterClass: 'hue-rotate-[-35deg] saturate-125 brightness-110', isExtra: true },
  { name: 'Topaz', image: ASSETS.aquamarineGem, imgFilterClass: 'saturate-150 brightness-105', isExtra: true },
  { name: 'Opal', image: ASSETS.paraibaGem, imgFilterClass: 'brightness-115 saturate-75 contrast-95', isExtra: true },
  { name: 'Zircon', image: ASSETS.aquamarineGem, imgFilterClass: 'hue-rotate-15 saturate-125 brightness-105', isExtra: true },
  { name: 'Kunzite', image: ASSETS.tourmalineGem, imgFilterClass: 'brightness-115 saturate-75 hue-rotate-[-15deg]', isExtra: true },
  { name: 'Chrysoberyl', image: ASSETS.citrineGem, imgFilterClass: 'hue-rotate-15 saturate-110 brightness-105', isExtra: true },
  { name: 'Jadeite', image: ASSETS.emeraldGem, imgFilterClass: 'saturate-110 contrast-95 brightness-95', isExtra: true },
  { name: 'Pearl', image: ASSETS.spinelGem, imgFilterClass: 'grayscale brightness-125 contrast-90', isExtra: true },
  { name: 'Turquoise', image: ASSETS.paraibaGem, imgFilterClass: 'hue-rotate-[-10deg] saturate-110 contrast-105', isExtra: true },
  { name: 'Moonstone', image: ASSETS.aquamarineGem, imgFilterClass: 'grayscale-[55%] brightness-125 contrast-90', isExtra: true },
  { name: 'Lapis Lazuli', image: ASSETS.sapphireGem, imgFilterClass: 'saturate-150 brightness-90 contrast-110', isExtra: true },
  { name: 'Onyx', image: ASSETS.sapphireGem, imgFilterClass: 'grayscale brightness-50 contrast-150', isExtra: true },
  { name: 'Iolite', image: ASSETS.tanzaniteGem, imgFilterClass: 'hue-rotate-[-15deg] saturate-110 brightness-95', isExtra: true },
];

const findShapeSvg = (targetName: string): string =>
  DIAMOND_SHAPES.find((s) => s.name.toLowerCase() === targetName.toLowerCase())?.svg || '';

const OCTAGONAL_SVG = findShapeSvg('Emerald');
const CABOCHON_SVG =
  '<svg class="w-12 h-12 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.9" aria-hidden="true"><ellipse cx="12" cy="12" rx="7" ry="9.2" /><g stroke-width="0.5"><ellipse cx="12" cy="12" rx="4.2" ry="6" /></g></svg>';
const TRILLION_SVG =
  '<svg class="w-12 h-12 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.8" stroke-linejoin="round" aria-hidden="true"><polygon points="12,3.2 20.5,19 3.5,19" /><g stroke-width="0.5"><polygon points="12,8.4 16.2,16.5 7.8,16.5" /><line x1="12" y1="3.2" x2="12" y2="8.4" /><line x1="20.5" y1="19" x2="16.2" y2="16.5" /><line x1="3.5" y1="19" x2="7.8" y2="16.5" /></g></svg>';

const GEM_SHAPES: { name: string; svg: string; isExtra?: boolean }[] = [
  { name: 'Octagonal', svg: OCTAGONAL_SVG },
  { name: 'Oval', svg: findShapeSvg('Oval') },
  { name: 'Cushion', svg: findShapeSvg('Cus. Mod.') },
  { name: 'Pear', svg: findShapeSvg('Pear') },
  { name: 'Round', svg: findShapeSvg('Round') },
  { name: 'Cabochon', svg: CABOCHON_SVG },
  { name: 'Emerald', svg: findShapeSvg('Emerald'), isExtra: true },
  { name: 'Princess', svg: findShapeSvg('Princess'), isExtra: true },
  { name: 'Marquise', svg: findShapeSvg('Marquise'), isExtra: true },
  { name: 'Asscher', svg: findShapeSvg('Asscher'), isExtra: true },
  { name: 'Radiant', svg: findShapeSvg('Radiant'), isExtra: true },
  { name: 'Heart', svg: findShapeSvg('Heart'), isExtra: true },
  { name: 'Baguette', svg: findShapeSvg('Baguette'), isExtra: true },
  { name: 'Trillion', svg: TRILLION_SVG, isExtra: true },
  { name: 'Briolette', svg: findShapeSvg('Briolette'), isExtra: true },
];

const COLORS = [
  'Green',
  'Blue',
  'Red',
  'Pink',
  'Purple',
  'Yellow',
  'Orange',
  'Teal',
  'Bi-color',
  'Multi-color',
  'Violet',
  'Brown',
  'White',
  'Black',
  'Other',
  'Color Change',
  'Colorless',
  'Golden',
  'Grey',
  'Imperial',
  'Mint',
  'Peach',
];
const ORIGINS = [
  'Colombian',
  'Burma (Mogok)',
  'Sri Lanka',
  'Kashmir',
  'Mozambique',
  'Zambia',
  'Brazil',
  'Madagascar',
  'Tanzania',
];
const TREATMENTS = ['No Oil / Unheated', 'Minor Oil', 'Insignificant', 'Moderate', 'Heated'];
const LABS = ['SSEF', 'Gübelin', 'GIA', 'GRS', 'AGL', 'IGI', 'IDT', 'EGL', 'SGL'];
const STATUSES = ['Available', 'Memo'];

function toggleList(list: string[], value: string) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

export const GemsSearchCriteriaScreen: React.FC = () => {
  const { gemstones, gemCriteria, setGemCriteria, resetGemCriteria, navigateTo } = useApp();
  const [showAllVarieties, setShowAllVarieties] = useState(false);
  const [showMoreShapes, setShowMoreShapes] = useState(false);

  const matchingCount = useMemo(
    () => filterGemstones(gemstones, gemCriteria).length,
    [gemstones, gemCriteria]
  );

  const pillClass = (active: boolean) =>
    `shrink-0 px-2.5 py-1 rounded border font-label text-label-sm transition-colors ${
      active
        ? 'border-light-primary bg-light-primary text-light-on-primary'
        : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
    }`;

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-32">
      <AppHeader />

      <main className="flex-1 px-page-margin pt-3 flex flex-col gap-gutter-lg">
        {/* Quick Lookup */}
        <section>
          <label className="flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
            <span className="material-symbols-outlined text-title-md text-light-on-surface-variant shrink-0">
              search
            </span>
            <input
              type="text"
              value={gemCriteria.query}
              onChange={(e) => setGemCriteria((p) => ({ ...p, query: e.target.value }))}
              placeholder="Enter SSEF/GIA/IDT Report# or Stock ID"
              className="w-full bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
            />
          </label>
        </section>

        {/* All Gemstones Variety Grid */}
        <section aria-label="Gemstone varieties" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-baseline gap-gutter-sm min-w-0">
              <h2 className="font-title text-title-md text-light-on-surface">Gemstone</h2>
              <span className="font-label text-label-sm text-light-primary truncate">
                {gemCriteria.varieties.length > 0 ? gemCriteria.varieties.join(', ') : 'Any'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAllVarieties((s) => !s)}
              aria-expanded={showAllVarieties}
              className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-primary hover:underline shrink-0"
            >
              <span>{showAllVarieties ? 'Show Less' : `All Gemstones (+${VARIETIES.length - 6})`}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {showAllVarieties ? 'expand_less' : 'expand_more'}
              </span>
            </button>
          </div>
          <div className="grid grid-cols-3 items-stretch gap-1.5 p-1.5 rounded-md bg-light-surface-container-low border border-light-surface-container">
            {VARIETIES.filter((v) => showAllVarieties || !v.isExtra).map((v) => {
              const active = gemCriteria.varieties.includes(v.name);
              return (
                <button
                  key={v.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setGemCriteria((p) => ({
                      ...p,
                      varieties: toggleList(p.varieties, v.name),
                    }))
                  }
                  className={`relative h-full min-h-20 flex flex-col items-center justify-center gap-1 py-1.5 px-1.5 rounded border transition-colors ${
                    active
                      ? 'border-light-primary ring-1 ring-light-primary bg-light-surface-variant text-light-on-surface'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {active && (
                    <span
                      className="absolute top-1 right-1 w-4 h-4 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center z-10"
                      aria-hidden="true"
                    >
                      <span className="material-symbols-outlined text-[11px] leading-none">check</span>
                    </span>
                  )}
                  <div className="w-12 h-10 rounded overflow-hidden bg-white border border-light-surface-container flex items-center justify-center shrink-0">
                    <AssetImage
                      src={v.image}
                      alt={v.name}
                      className={`w-full h-full object-cover ${v.imgFilterClass ?? ''}`}
                    />
                  </div>
                  <span className="font-label text-label-sm text-center leading-tight">{v.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Shape Grid */}
        <section aria-label="Gemstone shape" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-baseline gap-gutter-sm min-w-0">
              <h2 className="font-title text-title-md text-light-on-surface">Shape</h2>
              <span className="font-label text-label-sm text-light-primary truncate">
                {gemCriteria.cuts.length > 0 ? gemCriteria.cuts.join(', ') : 'Any Shape'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowMoreShapes((s) => !s)}
              aria-expanded={showMoreShapes}
              className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-primary hover:underline shrink-0"
            >
              <span>{showMoreShapes ? 'Show Less' : `More Shapes (+${GEM_SHAPES.length - 6})`}</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                {showMoreShapes ? 'expand_less' : 'expand_more'}
              </span>
            </button>
          </div>
          <div className="grid grid-cols-3 items-stretch gap-1.5 p-1.5 rounded-md bg-light-surface-container-low border border-light-surface-container">
            {GEM_SHAPES.filter((s) => showMoreShapes || !s.isExtra).map((shape) => {
              const active = gemCriteria.cuts.includes(shape.name);
              return (
                <button
                  key={shape.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setGemCriteria((p) => ({
                      ...p,
                      cuts: toggleList(p.cuts, shape.name),
                    }))
                  }
                  className={`h-full min-h-14 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1.5 rounded border transition-colors ${
                    active
                      ? 'border-light-primary bg-light-surface-variant text-light-on-surface'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface-variant hover:bg-light-surface-container'
                  }`}
                >
                  <span
                    className={`diamond-shape-svg [&>svg]:w-6 [&>svg]:h-6 ${
                      active ? 'diamond-shape-svg-active' : ''
                    }`}
                    dangerouslySetInnerHTML={{ __html: shape.svg }}
                  />
                  <span className="font-label text-label-sm text-center leading-tight">{shape.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Carat Weight */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Carat Weight</h2>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
              <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">From</span>
              <div className="flex items-center gap-1 min-w-0">
                <input
                  type="text"
                  inputMode="decimal"
                  value={gemCriteria.caratFrom}
                  onChange={(e) => setGemCriteria((p) => ({ ...p, caratFrom: e.target.value }))}
                  placeholder="0.50"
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
                  value={gemCriteria.caratTo}
                  onChange={(e) => setGemCriteria((p) => ({ ...p, caratTo: e.target.value }))}
                  placeholder="15.00"
                  className="w-14 text-right bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">ct</span>
              </div>
            </label>
          </div>
        </section>

        {/* Color & Tone */}
        <section aria-label="Color and tone" className="flex flex-col gap-gutter-sm">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">Color &amp; Tone</h2>
            {gemCriteria.colors.length > 0 && (
              <span className="font-label text-label-sm text-light-primary truncate">
                {gemCriteria.colors.join(', ')}
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {COLORS.map((c) => {
              const active = gemCriteria.colors.includes(c);
              return (
                <button
                  key={c}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setGemCriteria((p) => ({ ...p, colors: toggleList(p.colors, c) }))}
                  className={`px-3.5 py-2 rounded-lg border font-body text-body-md transition-colors ${
                    active
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-white text-light-on-surface hover:bg-light-surface-container-low'
                  }`}
                >
                  {c}
                </button>
              );
            })}
          </div>
        </section>

        {/* Origin */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Origin</h2>
          <HorizontalSlider ariaLabel="Gemstone origin">
            {ORIGINS.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => setGemCriteria((p) => ({ ...p, origins: toggleList(p.origins, o) }))}
                className={pillClass(gemCriteria.origins.includes(o))}
              >
                {o}
              </button>
            ))}
          </HorizontalSlider>
        </section>

        {/* Treatment */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Treatment</h2>
          <HorizontalSlider ariaLabel="Gemstone treatment">
            {TREATMENTS.map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() =>
                  setGemCriteria((p) => ({ ...p, treatments: toggleList(p.treatments, tr) }))
                }
                className={pillClass(gemCriteria.treatments.includes(tr))}
              >
                {tr}
              </button>
            ))}
          </HorizontalSlider>
        </section>

        {/* Lab Report */}
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">Lab Report</h2>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={gemCriteria.certifiedOnly}
                onChange={(e) =>
                  setGemCriteria((p) => ({ ...p, certifiedOnly: e.target.checked }))
                }
                className="rounded border-light-outline text-light-primary focus:ring-light-primary"
              />
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Certified only
              </span>
            </label>
          </div>
          <HorizontalSlider ariaLabel="Gemological labs">
            {LABS.map((lab) => (
              <button
                key={lab}
                type="button"
                onClick={() => setGemCriteria((p) => ({ ...p, labs: toggleList(p.labs, lab) }))}
                className={pillClass(gemCriteria.labs.includes(lab))}
              >
                {lab}
              </button>
            ))}
          </HorizontalSlider>
        </section>

        {/* Status */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Status</h2>
          <HorizontalSlider ariaLabel="Gemstone status">
            {STATUSES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() =>
                  setGemCriteria((p) => ({ ...p, statuses: toggleList(p.statuses, st) }))
                }
                className={pillClass(gemCriteria.statuses.includes(st))}
              >
                {st}
              </button>
            ))}
          </HorizontalSlider>
        </section>
      </main>

      {/* Sticky Search Action Bar */}
      <div className="fixed bottom-14 left-0 right-0 z-20 max-w-md mx-auto bg-light-surface border-t border-light-outline-variant px-page-margin py-2.5 flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={resetGemCriteria}
          className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={() => navigateTo('gems-inventory')}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg tabular-nums hover:bg-light-primary-container"
        >
          Search {matchingCount} Gemstone{matchingCount === 1 ? '' : 's'}
        </button>
      </div>

      <BottomNav variant="5-tab-trade" />
    </div>
  );
};
