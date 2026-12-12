import React, { useMemo, useState } from 'react';
import { AppHeader } from '../components/AppHeader';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/inventory';
import { JewelleryItem } from '../types';
import {
  downloadJewelleryFilterExcelTemplate,
  parseJewelleryFilterOptionsFromFile,
} from '../utils/excelParser';

const DEFAULT_CATEGORIES: { name: string; image: string }[] = [
  { name: 'Ring', image: ASSETS.solitaireRing },
  { name: 'Necklace', image: ASSETS.necklaceJewellery },
  { name: 'Earrings', image: ASSETS.studEarrings },
  { name: 'Bracelet', image: ASSETS.tennisBracelet },
  { name: 'Bangle', image: ASSETS.bangleJewellery },
  { name: 'Pendant', image: ASSETS.emeraldPendant },
  { name: 'Other', image: ASSETS.otherJewellery },
];

function toggleList(list: string[], value: string) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

export function getJewelleryOrigin(piece: JewelleryItem): 'Natural' | 'Lab-Grown' {
  if (piece.origin === 'Lab-Grown' || piece.origin === 'Natural') {
    return piece.origin;
  }
  return /lab|cvd|hpht/i.test(`${piece.centerStone} ${piece.badgeTag || ''} ${piece.title}`)
    ? 'Lab-Grown'
    : 'Natural';
}

export const JewellerySearchCriteriaScreen: React.FC = () => {
  const {
    jewellery,
    jewelleryCriteria,
    setJewelleryCriteria,
    resetJewelleryCriteria,
    navigateTo,
    isItemAllowedForBuyer,
    userRole,
    jewelleryCustomFilters,
    addJewelleryFilterOption,
    removeJewelleryFilterOption,
    importJewelleryFilterOptions,
    showToast,
  } = useApp();

  const isAdmin = userRole === 'admin';
  const [showAddCategory, setShowAddCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryExcelMsg, setCategoryExcelMsg] = useState<string | null>(null);

  const allowedJewellery = useMemo(
    () =>
      jewellery.filter((j) =>
        isItemAllowedForBuyer({
          category: 'jewellery',
          stockId: j.stockId,
          location: j.location,
          badgeTag: j.badgeTag,
        })
      ),
    [jewellery, isItemAllowedForBuyer]
  );

  const categories = useMemo(() => {
    const merged: { name: string; image: string; isCustom: boolean }[] = DEFAULT_CATEGORIES.map(
      (c) => ({ ...c, isCustom: false })
    );
    const appendCategory = (rawName: string) => {
      const clean = rawName.trim();
      if (!clean) return;
      if (merged.some((c) => c.name.toLowerCase() === clean.toLowerCase())) return;
      const matchingPiece = jewellery.find(
        (j) => j.category.toLowerCase() === clean.toLowerCase() && j.image
      );
      merged.push({
        name: clean,
        image: matchingPiece?.image || ASSETS.otherJewellery,
        isCustom: true,
      });
    };
    jewellery.forEach((j) => appendCategory(j.category));
    (jewelleryCustomFilters.categories || []).forEach((c) => appendCategory(c));
    return merged;
  }, [jewellery, jewelleryCustomFilters.categories]);

  const originCounts = useMemo(
    () => ({
      Natural: allowedJewellery.filter((j) => getJewelleryOrigin(j) === 'Natural').length,
      'Lab-Grown': allowedJewellery.filter((j) => getJewelleryOrigin(j) === 'Lab-Grown').length,
    }),
    [allowedJewellery]
  );

  const matchingCount = useMemo(() => {
    const q = jewelleryCriteria.query.trim().toLowerCase();
    return allowedJewellery.filter((j) => {
      if (
        jewelleryCriteria.origin !== 'All' &&
        getJewelleryOrigin(j) !== jewelleryCriteria.origin
      ) {
        return false;
      }
      if (
        jewelleryCriteria.categories.length > 0 &&
        !jewelleryCriteria.categories.some((c) => c.toLowerCase() === j.category.toLowerCase())
      ) {
        return false;
      }
      if (q) {
        const hay = `${j.stockId} ${j.category} ${getJewelleryOrigin(j)} ${j.title} ${j.metal} ${j.settingStyle} ${j.centerStone} ${j.hallmarkLab} ${j.certNumber} ${j.location} ${j.badgeTag || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).length;
  }, [allowedJewellery, jewelleryCriteria]);

  const handleAddCategoryManual = () => {
    const clean = newCategoryName.trim();
    if (!clean) return;
    addJewelleryFilterOption('categories', clean);
    setNewCategoryName('');
    setShowAddCategory(false);
  };

  const handleCategoryExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = await parseJewelleryFilterOptionsFromFile(file);
      const totalFound =
        parsed.categories.length +
        parsed.metals.length +
        parsed.styles.length +
        parsed.labs.length +
        parsed.locations.length;
      if (totalFound === 0) {
        setCategoryExcelMsg(
          'No Category or filter columns found. Use a Category column in your .xlsx / .csv sheet.'
        );
        e.target.value = '';
        return;
      }
      const added = importJewelleryFilterOptions(parsed);
      const summaryParts = [
        parsed.categories.length > 0 ? `${parsed.categories.length} Category` : null,
        parsed.metals.length > 0 ? `${parsed.metals.length} Metal` : null,
        parsed.styles.length > 0 ? `${parsed.styles.length} Style` : null,
        parsed.labs.length > 0 ? `${parsed.labs.length} Lab` : null,
        parsed.locations.length > 0 ? `${parsed.locations.length} Vault` : null,
      ].filter(Boolean);
      const msg =
        added > 0
          ? `Added ${added} new option${added === 1 ? '' : 's'} (${summaryParts.join(', ')}) from ${file.name}`
          : `Synced ${summaryParts.join(', ')} from ${file.name} (all already listed).`;
      setCategoryExcelMsg(msg);
      showToast(msg);
    } catch {
      setCategoryExcelMsg('Could not read Excel or CSV file. Upload a valid .xlsx, .xls, or .csv file.');
    }
    e.target.value = '';
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-32">
      <AppHeader />

      <main className="flex-1 px-page-margin pt-3 flex flex-col gap-gutter-lg">
        {/* Normal Natural / Lab-Grown Tab Bar (Without Images) */}
        <section aria-label="Stone origin" className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Diamond Origin
            </span>
            {jewelleryCriteria.origin !== 'All' && (
              <button
                type="button"
                onClick={() => setJewelleryCriteria((p) => ({ ...p, origin: 'All' }))}
                className="font-label text-[11px] text-light-primary hover:underline"
              >
                Show All ({allowedJewellery.length})
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 rounded-md border border-light-outline-variant bg-light-surface-container-low p-1 gap-1">
            {(['Natural', 'Lab-Grown'] as const).map((origin) => {
              const active = jewelleryCriteria.origin === origin;
              return (
                <button
                  key={origin}
                  type="button"
                  aria-pressed={active}
                  onClick={() =>
                    setJewelleryCriteria((p) => ({
                      ...p,
                      origin: p.origin === origin ? 'All' : origin,
                    }))
                  }
                  className={`py-1.5 px-2.5 rounded font-label text-label-sm tabular-nums transition-colors ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'text-light-on-surface-variant hover:text-light-on-surface'
                  }`}
                >
                  {origin} ({originCounts[origin]})
                </button>
              );
            })}
          </div>
        </section>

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

        {/* Category Grid (Real Pictures + Other + Admin Manual/Excel Add) */}
        <section aria-label="Jewellery category" className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex items-baseline gap-gutter-sm min-w-0">
              <h2 className="font-title text-title-md text-light-on-surface">Category</h2>
              <span className="font-label text-label-sm text-light-primary truncate">
                {jewelleryCriteria.categories.length > 0
                  ? jewelleryCriteria.categories.join(', ')
                  : 'Any'}
              </span>
            </div>
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                {categories.length} Categories
              </span>
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setShowAddCategory((v) => !v);
                    setNewCategoryName('');
                  }}
                  className="inline-flex items-center gap-0.5 font-label text-label-sm text-light-primary hover:underline"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    {showAddCategory ? 'close' : 'add'}
                  </span>
                  <span>{showAddCategory ? 'Close' : 'Add'}</span>
                </button>
              )}
            </div>
          </div>

          {isAdmin && showAddCategory && (
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-2.5 flex flex-col gap-2">
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCategoryManual();
                    }
                  }}
                  placeholder="Add category manually (e.g. Choker, Cufflinks)"
                  className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-body text-label-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                />
                <button
                  type="button"
                  onClick={handleAddCategoryManual}
                  className="px-3 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                >
                  Add
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-light-surface-container">
                <button
                  type="button"
                  onClick={() => {
                    downloadJewelleryFilterExcelTemplate();
                    showToast('Downloaded Excel template with Category column');
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-[11px] text-light-on-surface hover:border-light-primary"
                >
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    download
                  </span>
                  <span>Excel Template</span>
                </button>
                <label className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-[11px] cursor-pointer hover:bg-light-primary-container">
                  <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                    upload_file
                  </span>
                  <span>Upload Excel / CSV</span>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv,.txt"
                    onChange={handleCategoryExcelUpload}
                    className="sr-only"
                  />
                </label>
              </div>
              {categoryExcelMsg && (
                <p className="font-body text-[11px] text-light-primary">{categoryExcelMsg}</p>
              )}
            </div>
          )}

          <div className="grid grid-cols-3 items-stretch gap-1.5 p-1.5 rounded-md bg-light-surface-container-low border border-light-surface-container">
            {categories.map((cat) => {
              const active = jewelleryCriteria.categories.some(
                (c) => c.toLowerCase() === cat.name.toLowerCase()
              );
              const isCustomRemovable =
                isAdmin &&
                cat.isCustom &&
                jewelleryCustomFilters.categories.some(
                  (c) => c.toLowerCase() === cat.name.toLowerCase()
                );
              return (
                <div key={cat.name} className="relative h-full">
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setJewelleryCriteria((p) => ({
                        ...p,
                        categories: toggleList(p.categories, cat.name),
                      }))
                    }
                    className={`w-full h-full min-h-24 flex flex-col items-center justify-center gap-1.5 py-2 px-2 rounded border transition-colors ${
                      active
                        ? 'border-light-primary ring-1 ring-light-primary bg-light-surface-variant text-light-on-surface'
                        : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {active && (
                      <span
                        className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center z-10"
                        aria-hidden="true"
                      >
                        <span className="material-symbols-outlined text-[11px] leading-none">
                          check
                        </span>
                      </span>
                    )}
                    <div className="w-20 h-16 rounded overflow-hidden bg-white border border-light-surface-container flex items-center justify-center shrink-0">
                      <AssetImage
                        src={cat.image}
                        alt={cat.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <span className="font-label text-label-sm text-center leading-tight">
                      {cat.name}
                    </span>
                  </button>
                  {isCustomRemovable && (
                    <button
                      type="button"
                      aria-label={`Remove custom category ${cat.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        removeJewelleryFilterOption('categories', cat.name);
                      }}
                      className="absolute top-1 left-1 w-5 h-5 rounded-full bg-light-surface/90 border border-light-outline-variant text-light-on-surface-variant hover:text-light-error flex items-center justify-center z-10"
                    >
                      <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                        close
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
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
