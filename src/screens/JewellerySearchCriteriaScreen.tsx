import React, { useMemo } from 'react';
import { AppHeader } from '../components/AppHeader';
import { BottomNav } from '../components/BottomNav';
import { HorizontalSlider } from '../components/HorizontalSlider';
import { useApp } from '../context/AppContext';

const CATEGORIES = [
  { name: 'Ring', icon: 'radio_button_unchecked' },
  { name: 'Necklace', icon: 'toll' },
  { name: 'Earrings', icon: 'flare' },
  { name: 'Bracelet', icon: 'watch' },
  { name: 'Bangle', icon: 'adjust' },
  { name: 'Pendant', icon: 'diamond' },
];

const METALS = ['18K White Gold', '18K Yellow Gold', '18K Rose Gold', 'Platinum 950', '14K Gold'];
const STYLES = ['Solitaire', 'Halo', 'Pavé', 'Tennis', 'Three-Stone', 'Bezel'];
const LABS = ['GIA', 'IGI', 'SSEF', 'HRD', '750 Hallmark'];
const STATUSES = ['Available', 'Memo'];

function toggleList(list: string[], value: string) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

export const JewellerySearchCriteriaScreen: React.FC = () => {
  const { jewellery, jewelleryCriteria, setJewelleryCriteria, resetJewelleryCriteria, navigateTo } = useApp();

  const matchingCount = useMemo(() => {
    const q = jewelleryCriteria.query.trim().toLowerCase();
    const minCt = parseFloat(jewelleryCriteria.caratFrom);
    const maxCt = parseFloat(jewelleryCriteria.caratTo);
    return jewellery.filter((j) => {
      if (
        jewelleryCriteria.categories.length > 0 &&
        !jewelleryCriteria.categories.some((c) => c.toLowerCase() === j.category.toLowerCase())
      ) {
        return false;
      }
      if (
        jewelleryCriteria.metals.length > 0 &&
        !jewelleryCriteria.metals.some((m) => j.metal.toLowerCase().includes(m.toLowerCase()))
      ) {
        return false;
      }
      if (
        jewelleryCriteria.styles.length > 0 &&
        !jewelleryCriteria.styles.some(
          (s) =>
            j.settingStyle.toLowerCase().includes(s.toLowerCase()) ||
            j.title.toLowerCase().includes(s.toLowerCase())
        )
      ) {
        return false;
      }
      if (jewelleryCriteria.certifiedOnly && !j.certNumber) return false;
      if (
        jewelleryCriteria.labs.length > 0 &&
        !jewelleryCriteria.labs.some((l) => j.hallmarkLab.toLowerCase().includes(l.toLowerCase()))
      ) {
        return false;
      }
      if (
        jewelleryCriteria.statuses.length > 0 &&
        !jewelleryCriteria.statuses.includes(j.status)
      ) {
        return false;
      }
      if (Number.isFinite(minCt) && j.totalCarat < minCt) return false;
      if (Number.isFinite(maxCt) && j.totalCarat > maxCt) return false;
      if (q) {
        const hay = `${j.stockId} ${j.category} ${j.title} ${j.metal} ${j.settingStyle} ${j.centerStone} ${j.hallmarkLab} ${j.certNumber} ${j.location} ${j.badgeTag || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).length;
  }, [jewellery, jewelleryCriteria]);

  const pillClass = (active: boolean) =>
    `shrink-0 px-2.5 py-1 rounded-full border font-label text-label-sm transition-colors ${
      active
        ? 'border-light-primary bg-light-primary text-light-on-primary'
        : 'border-light-outline-variant bg-light-surface text-light-on-surface'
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
              value={jewelleryCriteria.query}
              onChange={(e) => setJewelleryCriteria((p) => ({ ...p, query: e.target.value }))}
              placeholder="Enter Design#, GIA#, or Stock ID"
              className="w-full bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
            />
          </label>
        </section>

        {/* Category Grid */}
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-baseline gap-gutter-sm min-w-0">
              <h2 className="font-title text-title-md text-light-on-surface">Category</h2>
              <span className="font-label text-label-sm text-light-primary truncate">
                {jewelleryCriteria.categories.length > 0
                  ? jewelleryCriteria.categories.join(', ')
                  : 'Any'}
              </span>
            </div>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              6 Categories
            </span>
          </div>
          <div className="grid grid-cols-3 items-stretch gap-1.5 p-1.5 rounded-md bg-light-surface-container-low border border-light-surface-container">
            {CATEGORIES.map((cat) => {
              const active = jewelleryCriteria.categories.includes(cat.name);
              return (
                <button
                  key={cat.name}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setJewelleryCriteria((p) => ({
                      ...p,
                      categories: toggleList(p.categories, cat.name),
                    }))
                  }
                  className={`h-full min-h-12 flex flex-col items-center justify-center gap-0.5 py-1.5 px-1.5 rounded border transition-colors ${
                    active
                      ? 'border-light-primary bg-light-surface-variant text-light-on-surface'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-title-md ${
                      active ? 'text-light-primary' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {cat.icon}
                  </span>
                  <span className="font-label text-label-sm text-center">{cat.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Metal & Purity */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Metal &amp; Purity</h2>
          <HorizontalSlider ariaLabel="Metal and purity">
            {METALS.map((m) => (
              <button
                key={m}
                type="button"
                onClick={() =>
                  setJewelleryCriteria((p) => ({ ...p, metals: toggleList(p.metals, m) }))
                }
                className={pillClass(jewelleryCriteria.metals.includes(m))}
              >
                {m}
              </button>
            ))}
          </HorizontalSlider>
        </section>

        {/* Setting Style */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Setting Style</h2>
          <HorizontalSlider ariaLabel="Setting style">
            {STYLES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() =>
                  setJewelleryCriteria((p) => ({ ...p, styles: toggleList(p.styles, st) }))
                }
                className={pillClass(jewelleryCriteria.styles.includes(st))}
              >
                {st}
              </button>
            ))}
          </HorizontalSlider>
        </section>

        {/* Total Carat Weight */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Total Carat Weight</h2>
          <div className="grid grid-cols-2 gap-gutter-sm">
            <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
              <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">From</span>
              <div className="flex items-center gap-1 min-w-0">
                <input
                  type="text"
                  inputMode="decimal"
                  value={jewelleryCriteria.caratFrom}
                  onChange={(e) => setJewelleryCriteria((p) => ({ ...p, caratFrom: e.target.value }))}
                  placeholder="0.25"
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
                  value={jewelleryCriteria.caratTo}
                  onChange={(e) => setJewelleryCriteria((p) => ({ ...p, caratTo: e.target.value }))}
                  placeholder="20.00"
                  className="w-14 text-right bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">ct</span>
              </div>
            </label>
          </div>
        </section>

        {/* Certification */}
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">Certification</h2>
            <label className="inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={jewelleryCriteria.certifiedOnly}
                onChange={(e) =>
                  setJewelleryCriteria((p) => ({ ...p, certifiedOnly: e.target.checked }))
                }
                className="rounded border-light-outline text-light-primary focus:ring-light-primary"
              />
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Certified only
              </span>
            </label>
          </div>
          <HorizontalSlider ariaLabel="Certification labs">
            {LABS.map((lab) => (
              <button
                key={lab}
                type="button"
                onClick={() =>
                  setJewelleryCriteria((p) => ({ ...p, labs: toggleList(p.labs, lab) }))
                }
                className={pillClass(jewelleryCriteria.labs.includes(lab))}
              >
                {lab}
              </button>
            ))}
          </HorizontalSlider>
        </section>

        {/* Status */}
        <section className="flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-light-on-surface">Status</h2>
          <HorizontalSlider ariaLabel="Jewellery status">
            {STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() =>
                  setJewelleryCriteria((p) => ({ ...p, statuses: toggleList(p.statuses, s) }))
                }
                className={pillClass(jewelleryCriteria.statuses.includes(s))}
              >
                {s}
              </button>
            ))}
          </HorizontalSlider>
        </section>
      </main>

      {/* Sticky Search Action Bar */}
      <div className="fixed bottom-14 left-0 right-0 z-20 max-w-md mx-auto bg-light-surface border-t border-light-outline-variant px-page-margin py-2.5 flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={resetJewelleryCriteria}
          className="px-4 py-2.5 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
        >
          Reset
        </button>
        <button
          type="button"
          onClick={() => navigateTo('jewellery-inventory')}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg tabular-nums hover:bg-light-primary-container"
        >
          Search {matchingCount} Piece{matchingCount === 1 ? '' : 's'}
        </button>
      </div>

      <BottomNav variant="5-tab-trade" />
    </div>
  );
};
