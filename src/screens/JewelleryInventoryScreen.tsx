import React, { useEffect, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { formatMoney } from '../data/i18n';
import { AppHeader } from '../components/AppHeader';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { HorizontalSlider } from '../components/HorizontalSlider';
import { JewelleryCustomFilterOptions } from '../types';
import {
  downloadJewelleryFilterExcelTemplate,
  parseJewelleryFilterOptionsFromFile,
} from '../utils/excelParser';
import { getJewelleryOrigin } from './JewellerySearchCriteriaScreen';

const JEWELLERY_METALS = ['18K White Gold', '18K Yellow Gold', '18K Rose Gold', 'Platinum 950', '14K Gold'];
const JEWELLERY_STYLES = ['Solitaire', 'Halo', 'Pavé', 'Tennis', 'Three-Stone', 'Bezel'];
const JEWELLERY_LABS = ['GIA', 'IGI', 'SSEF', 'HRD', '750 Hallmark'];
const DEFAULT_JEWELLERY_LOCATIONS = ['Mumbai', 'Antwerp', 'Geneva', 'Hong Kong', 'Dubai', 'New York'];

function toggleFilterValue(list: string[], value: string) {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
}

function mergeUniqueFilterOptions(...groups: string[][]): string[] {
  const result: string[] = [];
  groups.forEach((group) => {
    group.forEach((raw) => {
      const clean = raw.trim();
      if (!clean) return;
      if (!result.some((existing) => existing.toLowerCase() === clean.toLowerCase())) {
        result.push(clean);
      }
    });
  });
  return result;
}

export const JewelleryInventoryScreen: React.FC = () => {
  const {
    jewellery,
    jewelleryCriteria,
    setJewelleryCriteria,
    resetJewelleryCriteria,
    navigateTo,
    setSelectedJewelleryId,
    watchlistIds,
    toggleWatchlist,
    activeHolds,
    openHoldModal,
    memos,
    toggleMemoRequest,
    currency,
    t,
    userRole,
    applyBuyerPrice,
    activeBuyerFeedPermission,
    isItemAllowedForBuyer,
    removeStockItem,
    jewelleryCustomFilters,
    addJewelleryFilterOption,
    removeJewelleryFilterOption,
    importJewelleryFilterOptions,
    showToast,
  } = useApp();
  const isAdmin = userRole === 'admin';
  const isBuyer = userRole === 'buyer';
  const perm = activeBuyerFeedPermission;

  const [query, setQuery] = useState(jewelleryCriteria.query || '');
  const [statusFilter, setStatusFilter] = useState<'all' | 'available' | 'memo'>('all');
  const [sortMode, setSortMode] = useState<'newest' | 'price-asc' | 'price-desc'>('newest');
  const [showAllIgnoreCriteria, setShowAllIgnoreCriteria] = useState(false);
  const [showDetailFilters, setShowDetailFilters] = useState(false);
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [addingFilterGroup, setAddingFilterGroup] = useState<keyof JewelleryCustomFilterOptions | null>(null);
  const [newFilterOptionText, setNewFilterOptionText] = useState('');
  const [filterImportMsg, setFilterImportMsg] = useState<string | null>(null);

  useEffect(() => {
    setQuery(jewelleryCriteria.query || '');
  }, [jewelleryCriteria.query]);

  const availableMetals = useMemo(
    () =>
      mergeUniqueFilterOptions(
        JEWELLERY_METALS,
        jewellery.map((j) => j.metal || ''),
        jewelleryCustomFilters.metals
      ),
    [jewellery, jewelleryCustomFilters.metals]
  );

  const availableStyles = useMemo(
    () =>
      mergeUniqueFilterOptions(
        JEWELLERY_STYLES,
        jewellery.map((j) => j.settingStyle || ''),
        jewelleryCustomFilters.styles
      ),
    [jewellery, jewelleryCustomFilters.styles]
  );

  const availableLabs = useMemo(() => {
    const stockLabs = jewellery.flatMap((j) =>
      (j.hallmarkLab || '')
        .split('·')
        .map((part) => part.trim())
        .filter((part) => part && !/^(750|pt950)$/i.test(part))
    );
    return mergeUniqueFilterOptions(
      JEWELLERY_LABS,
      stockLabs,
      jewelleryCustomFilters.labs
    );
  }, [jewellery, jewelleryCustomFilters.labs]);

  const availableLocations = useMemo(
    () =>
      mergeUniqueFilterOptions(
        DEFAULT_JEWELLERY_LOCATIONS,
        jewellery.map((j) => j.location || ''),
        jewelleryCustomFilters.locations
      ),
    [jewellery, jewelleryCustomFilters.locations]
  );

  const handleAddManualOption = (group: keyof JewelleryCustomFilterOptions) => {
    const clean = newFilterOptionText.trim();
    if (!clean) return;
    addJewelleryFilterOption(group, clean);
    setNewFilterOptionText('');
    setAddingFilterGroup(null);
  };

  const handleFilterExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        setFilterImportMsg(
          'No matching filter columns found. Use columns: Category, Metal & Purity, Setting Style, Certification & Lab, Vault Location.'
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
          ? `Added ${added} new filter option${added === 1 ? '' : 's'} (${summaryParts.join(', ')}) from ${file.name}`
          : `Synced ${summaryParts.join(', ')} from ${file.name} (all already listed).`;
      setFilterImportMsg(msg);
      showToast(msg);
    } catch {
      setFilterImportMsg('Could not read Excel or CSV file. Please upload a valid .xlsx, .xls, or .csv file.');
    }
    e.target.value = '';
  };

  const updateCriteria = (updater: (prev: typeof jewelleryCriteria) => typeof jewelleryCriteria) => {
    setShowAllIgnoreCriteria(false);
    setJewelleryCriteria(updater);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const minCt = parseFloat(jewelleryCriteria.caratFrom);
    const maxCt = parseFloat(jewelleryCriteria.caratTo);
    const minPrice = parseFloat(jewelleryCriteria.priceFrom || '');
    const maxPrice = parseFloat(jewelleryCriteria.priceTo || '');
    const selectedLocations = jewelleryCriteria.locations || [];

    const list = jewellery.filter((j) => {
      if (
        !isItemAllowedForBuyer({
          category: 'jewellery',
          stockId: j.stockId,
          location: j.location,
          badgeTag: j.badgeTag,
        })
      ) {
        return false;
      }
      if (!showAllIgnoreCriteria) {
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
        if (jewelleryCriteria.certifiedOnly && !j.certNumber) {
          return false;
        }
        if (
          jewelleryCriteria.labs.length > 0 &&
          !jewelleryCriteria.labs.some((l) => j.hallmarkLab.toLowerCase().includes(l.toLowerCase()))
        ) {
          return false;
        }
        if (
          selectedLocations.length > 0 &&
          !selectedLocations.some((loc) => j.location.toLowerCase() === loc.toLowerCase())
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
        const effectivePrice = applyBuyerPrice(j.totalPrice, 'jewellery', j);
        if (Number.isFinite(minPrice) && effectivePrice < minPrice) return false;
        if (Number.isFinite(maxPrice) && effectivePrice > maxPrice) return false;
      }
      if (statusFilter === 'available' && j.status !== 'Available') return false;
      if (statusFilter === 'memo' && j.status !== 'Memo') return false;
      if (q) {
        const hay = `${j.stockId} ${j.category} ${getJewelleryOrigin(j)} ${j.title} ${j.metal} ${j.settingStyle} ${j.centerStone} ${j.sideStones} ${j.grossWeight} ${j.sizing} ${j.hallmarkLab} ${j.certNumber} ${j.location} ${j.badgeTag || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    if (sortMode === 'newest') return list;
    return [...list].sort((a, b) => {
      const aTotal = applyBuyerPrice(a.totalPrice, 'jewellery', a);
      const bTotal = applyBuyerPrice(b.totalPrice, 'jewellery', b);
      return sortMode === 'price-asc' ? aTotal - bTotal : bTotal - aTotal;
    });
  }, [jewellery, jewelleryCriteria, query, statusFilter, sortMode, showAllIgnoreCriteria, applyBuyerPrice, isItemAllowedForBuyer]);

  const activeDetailFilterCount =
    jewelleryCriteria.metals.length +
    jewelleryCriteria.styles.length +
    jewelleryCriteria.labs.length +
    (jewelleryCriteria.locations?.length || 0) +
    (jewelleryCriteria.caratFrom || jewelleryCriteria.caratTo ? 1 : 0) +
    (jewelleryCriteria.priceFrom || jewelleryCriteria.priceTo ? 1 : 0) +
    (jewelleryCriteria.certifiedOnly ? 1 : 0) +
    jewelleryCriteria.statuses.length;

  const activeFilterChips = [
    jewelleryCriteria.origin !== 'All' ? jewelleryCriteria.origin : null,
    jewelleryCriteria.categories.length > 0 ? jewelleryCriteria.categories.join('/') : null,
    jewelleryCriteria.metals.length > 0 ? jewelleryCriteria.metals.join('/') : null,
    jewelleryCriteria.styles.length > 0 ? jewelleryCriteria.styles.join('/') : null,
    jewelleryCriteria.caratFrom || jewelleryCriteria.caratTo
      ? `${jewelleryCriteria.caratFrom || '0'}–${jewelleryCriteria.caratTo || '20+'} ct`
      : null,
    jewelleryCriteria.labs.length > 0 ? jewelleryCriteria.labs.join('/') : null,
    jewelleryCriteria.certifiedOnly ? 'Certified' : null,
    (jewelleryCriteria.locations?.length || 0) > 0
      ? (jewelleryCriteria.locations || []).join('/')
      : null,
    jewelleryCriteria.priceFrom || jewelleryCriteria.priceTo
      ? `$${jewelleryCriteria.priceFrom || '0'}–$${jewelleryCriteria.priceTo || 'Any'}`
      : null,
  ].filter(Boolean) as string[];

  const filterPillClass = (active: boolean) =>
    `shrink-0 px-2.5 py-1 rounded-full border font-label text-label-sm transition-colors ${
      active
        ? 'border-light-primary bg-light-primary text-light-on-primary'
        : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
    }`;

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      <AppHeader />

      {/* Searchbar */}
      <div className="bg-light-surface border-b border-light-outline-variant px-page-margin pb-3 pt-2">
        <form
          onSubmit={(e) => e.preventDefault()}
          role="search"
          className="w-full flex items-center gap-gutter-sm px-3.5 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-low focus-within:border-light-primary focus-within:bg-light-surface"
        >
          <span className="material-symbols-outlined text-title-lg text-light-outline">search</span>
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setJewelleryCriteria((p) => ({ ...p, query: e.target.value }));
            }}
            placeholder="Stock ID, GIA #, Solitaire, 18K WG..."
            aria-label="Search jewellery"
            className="w-full bg-transparent border-0 p-0 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setJewelleryCriteria((p) => ({ ...p, query: '' }));
              }}
              aria-label="Clear search"
              className="text-light-on-surface-variant hover:text-light-on-surface"
            >
              <span className="material-symbols-outlined text-title-md">close</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setQuery('GIA')}
            aria-label="Scan certificate QR code"
            className="inline-flex items-center justify-center text-light-primary hover:text-light-primary-container"
          >
            <span className="material-symbols-outlined text-title-lg">qr_code_scanner</span>
          </button>
        </form>
      </div>

      <main className="flex-1 flex flex-col gap-gutter-md pt-3">
        {/* Results Summary & Sort */}
        <section className="px-page-margin flex items-center justify-between gap-gutter-sm border-b border-light-surface-container pb-2">
          <p className="font-label text-label-md text-light-on-surface-variant tabular-nums">
            Showing {filtered.length} certified piece{filtered.length === 1 ? '' : 's'}
          </p>
          <button
            type="button"
            onClick={() =>
              setSortMode((m) =>
                m === 'newest' ? 'price-asc' : m === 'price-asc' ? 'price-desc' : 'newest'
              )
            }
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-label text-label-md hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-title-md">swap_vert</span>
            <span>
              {sortMode === 'newest'
                ? 'Newest'
                : sortMode === 'price-asc'
                  ? 'Price Low'
                  : 'Price High'}
            </span>
          </button>
        </section>

        {/* Active Criteria Bar */}
        <section className="px-page-margin">
          <HorizontalSlider ariaLabel="Active jewellery search filters">
            <button
              type="button"
              onClick={() => setShowAllIgnoreCriteria((v) => !v)}
              className={`shrink-0 px-2.5 py-1 rounded border font-label text-label-sm ${
                showAllIgnoreCriteria
                  ? 'border-light-primary bg-light-primary text-light-on-primary'
                  : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface'
              }`}
            >
              Show All
            </button>
            {activeFilterChips.map((chip) => (
              <span
                key={chip}
                className="shrink-0 px-2.5 py-1 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm"
              >
                {chip}
              </span>
            ))}
            <button
              type="button"
              onClick={() => navigateTo('jewellery-search-criteria')}
              className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-surface-container-low"
            >
              <span className="material-symbols-outlined text-label-lg">category</span>
              <span>Origin &amp; Category</span>
            </button>
          </HorizontalSlider>
        </section>

        {/* Status Filter Bar + All Detail Filters Toggle */}
        <section className="px-page-margin flex items-center justify-between gap-2">
          <div className="flex items-center gap-gutter-xs flex-wrap">
            <span className="font-label text-label-sm text-light-on-surface-variant mr-0.5">
              Status:
            </span>
            {(['all', 'available', 'memo'] as const).map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`px-2.5 py-1 rounded-full border font-label text-label-sm capitalize ${
                    active
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-expanded={showDetailFilters}
            onClick={() => setShowDetailFilters((v) => !v)}
            className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full border font-label text-label-sm transition-colors ${
              showDetailFilters || activeDetailFilterCount > 0
                ? 'border-light-primary bg-light-primary text-light-on-primary'
                : 'border-light-outline-variant bg-light-surface text-light-primary hover:bg-light-surface-container-low'
            }`}
          >
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              tune
            </span>
            <span>
              All Filters{activeDetailFilterCount > 0 ? ` (${activeDetailFilterCount})` : ''}
            </span>
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              {showDetailFilters ? 'expand_less' : 'expand_more'}
            </span>
          </button>
        </section>

        {/* Expandable All Detail Filters Panel */}
        {showDetailFilters && (
          <section
            aria-label="All jewellery detail filters"
            className="mx-page-margin rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-3.5"
          >
            <div className="flex items-center justify-between gap-2 border-b border-light-surface-container pb-2">
              <div>
                <h2 className="font-title text-title-sm text-light-on-surface">
                  All Jewellery Detail Filters
                </h2>
                <p className="font-body text-[11px] text-light-on-surface-variant">
                  Metal, setting style, carat, lab, vault &amp; price
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  resetJewelleryCriteria();
                  setQuery('');
                  setStatusFilter('all');
                  setShowAllIgnoreCriteria(false);
                }}
                className="font-label text-label-sm text-light-primary hover:underline shrink-0"
              >
                Reset All
              </button>
            </div>

            {/* Metal & Purity */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Metal &amp; Purity
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingFilterGroup((g) => (g === 'metals' ? null : 'metals'));
                      setNewFilterOptionText('');
                    }}
                    className="inline-flex items-center gap-0.5 font-label text-[11px] text-light-primary hover:underline"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      add
                    </span>
                    <span>Add</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableMetals.map((m) => {
                  const isCustom = jewelleryCustomFilters.metals.some(
                    (c) => c.toLowerCase() === m.toLowerCase()
                  );
                  return (
                    <div key={m} className="inline-flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateCriteria((p) => ({
                            ...p,
                            metals: toggleFilterValue(p.metals, m),
                          }))
                        }
                        className={filterPillClass(jewelleryCriteria.metals.includes(m))}
                      >
                        {m}
                      </button>
                      {isAdmin && isCustom && (
                        <button
                          type="button"
                          aria-label={`Remove custom metal ${m}`}
                          onClick={() => removeJewelleryFilterOption('metals', m)}
                          className="w-5 h-5 rounded-full text-light-on-surface-variant hover:text-light-error flex items-center justify-center"
                        >
                          <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                            close
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {isAdmin && addingFilterGroup === 'metals' && (
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newFilterOptionText}
                    onChange={(e) => setNewFilterOptionText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddManualOption('metals');
                      }
                    }}
                    placeholder="e.g. 22K Yellow Gold, 925 Silver"
                    className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1 font-body text-label-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddManualOption('metals')}
                    className="px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* Setting Style */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Setting Style
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingFilterGroup((g) => (g === 'styles' ? null : 'styles'));
                      setNewFilterOptionText('');
                    }}
                    className="inline-flex items-center gap-0.5 font-label text-[11px] text-light-primary hover:underline"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      add
                    </span>
                    <span>Add</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableStyles.map((st) => {
                  const isCustom = jewelleryCustomFilters.styles.some(
                    (c) => c.toLowerCase() === st.toLowerCase()
                  );
                  return (
                    <div key={st} className="inline-flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateCriteria((p) => ({
                            ...p,
                            styles: toggleFilterValue(p.styles, st),
                          }))
                        }
                        className={filterPillClass(jewelleryCriteria.styles.includes(st))}
                      >
                        {st}
                      </button>
                      {isAdmin && isCustom && (
                        <button
                          type="button"
                          aria-label={`Remove custom style ${st}`}
                          onClick={() => removeJewelleryFilterOption('styles', st)}
                          className="w-5 h-5 rounded-full text-light-on-surface-variant hover:text-light-error flex items-center justify-center"
                        >
                          <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                            close
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {isAdmin && addingFilterGroup === 'styles' && (
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newFilterOptionText}
                    onChange={(e) => setNewFilterOptionText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddManualOption('styles');
                      }
                    }}
                    placeholder="e.g. Cluster, Cathedral, Channel"
                    className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1 font-body text-label-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddManualOption('styles')}
                    className="px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* Total Carat Weight */}
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Total Carat Weight
              </span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
                  <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                    From
                  </span>
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={jewelleryCriteria.caratFrom}
                      onChange={(e) =>
                        updateCriteria((p) => ({ ...p, caratFrom: e.target.value }))
                      }
                      placeholder="0.25"
                      className="w-14 text-right bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none"
                    />
                    <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                      ct
                    </span>
                  </div>
                </label>
                <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
                  <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                    To
                  </span>
                  <div className="flex items-center gap-1 min-w-0">
                    <input
                      type="text"
                      inputMode="decimal"
                      value={jewelleryCriteria.caratTo}
                      onChange={(e) =>
                        updateCriteria((p) => ({ ...p, caratTo: e.target.value }))
                      }
                      placeholder="20.00"
                      className="w-14 text-right bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none"
                    />
                    <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                      ct
                    </span>
                  </div>
                </label>
              </div>
            </div>

            {/* Price Range */}
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Price Range (USD)
              </span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
                  <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                    Min $
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={jewelleryCriteria.priceFrom || ''}
                    onChange={(e) =>
                      updateCriteria((p) => ({ ...p, priceFrom: e.target.value }))
                    }
                    placeholder="1000"
                    className="w-20 text-right bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none"
                  />
                </label>
                <label className="flex items-center justify-between gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 focus-within:border-light-primary">
                  <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                    Max $
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={jewelleryCriteria.priceTo || ''}
                    onChange={(e) =>
                      updateCriteria((p) => ({ ...p, priceTo: e.target.value }))
                    }
                    placeholder="50000"
                    className="w-20 text-right bg-transparent border-0 p-0 font-mono text-mono-sm text-light-on-surface tabular-nums focus:outline-none"
                  />
                </label>
              </div>
            </div>

            {/* Certification & Lab */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Certification &amp; Lab
                </span>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={jewelleryCriteria.certifiedOnly}
                      onChange={(e) =>
                        updateCriteria((p) => ({ ...p, certifiedOnly: e.target.checked }))
                      }
                      className="rounded border-light-outline text-light-primary focus:ring-light-primary"
                    />
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Certified only
                    </span>
                  </label>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setAddingFilterGroup((g) => (g === 'labs' ? null : 'labs'));
                        setNewFilterOptionText('');
                      }}
                      className="inline-flex items-center gap-0.5 font-label text-[11px] text-light-primary hover:underline"
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        add
                      </span>
                      <span>Add</span>
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableLabs.map((lab) => {
                  const isCustom = jewelleryCustomFilters.labs.some(
                    (c) => c.toLowerCase() === lab.toLowerCase()
                  );
                  return (
                    <div key={lab} className="inline-flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateCriteria((p) => ({
                            ...p,
                            labs: toggleFilterValue(p.labs, lab),
                          }))
                        }
                        className={filterPillClass(jewelleryCriteria.labs.includes(lab))}
                      >
                        {lab}
                      </button>
                      {isAdmin && isCustom && (
                        <button
                          type="button"
                          aria-label={`Remove custom lab ${lab}`}
                          onClick={() => removeJewelleryFilterOption('labs', lab)}
                          className="w-5 h-5 rounded-full text-light-on-surface-variant hover:text-light-error flex items-center justify-center"
                        >
                          <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                            close
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {isAdmin && addingFilterGroup === 'labs' && (
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newFilterOptionText}
                    onChange={(e) => setNewFilterOptionText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddManualOption('labs');
                      }
                    }}
                    placeholder="e.g. GSI, SGL, 916 BIS Hallmark"
                    className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1 font-body text-label-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddManualOption('labs')}
                    className="px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* Vault Location */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Vault Location
                </span>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingFilterGroup((g) => (g === 'locations' ? null : 'locations'));
                      setNewFilterOptionText('');
                    }}
                    className="inline-flex items-center gap-0.5 font-label text-[11px] text-light-primary hover:underline"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      add
                    </span>
                    <span>Add</span>
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableLocations.map((loc) => {
                  const isCustom = jewelleryCustomFilters.locations.some(
                    (c) => c.toLowerCase() === loc.toLowerCase()
                  );
                  return (
                    <div key={loc} className="inline-flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() =>
                          updateCriteria((p) => ({
                            ...p,
                            locations: toggleFilterValue(p.locations || [], loc),
                          }))
                        }
                        className={filterPillClass((jewelleryCriteria.locations || []).includes(loc))}
                      >
                        {loc}
                      </button>
                      {isAdmin && isCustom && (
                        <button
                          type="button"
                          aria-label={`Remove custom vault ${loc}`}
                          onClick={() => removeJewelleryFilterOption('locations', loc)}
                          className="w-5 h-5 rounded-full text-light-on-surface-variant hover:text-light-error flex items-center justify-center"
                        >
                          <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                            close
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
              {isAdmin && addingFilterGroup === 'locations' && (
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newFilterOptionText}
                    onChange={(e) => setNewFilterOptionText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddManualOption('locations');
                      }
                    }}
                    placeholder="e.g. Surat, Bangkok, London"
                    className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1 font-body text-label-sm text-light-on-surface focus:outline-none focus:border-light-primary"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddManualOption('locations')}
                    className="px-3 py-1 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                  >
                    Add
                  </button>
                </div>
              )}
            </div>

            {/* Excel / CSV Bulk Filter Import (Admin) */}
            {isAdmin && (
              <div className="rounded border border-light-outline-variant bg-light-surface-container-low p-2.5 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-label text-label-sm text-light-on-surface">
                      Import Filter Options via Excel / CSV
                    </p>
                    <p className="font-body text-[11px] text-light-on-surface-variant">
                      Adds new options into Category, Metal, Setting Style, Lab, or Vault Location automatically
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      downloadJewelleryFilterExcelTemplate();
                      showToast('Downloaded Excel filter template');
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
                      onChange={handleFilterExcelUpload}
                      className="sr-only"
                    />
                  </label>
                </div>
                {filterImportMsg && (
                  <p className="font-body text-[11px] text-light-primary">{filterImportMsg}</p>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-light-surface-container flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                {filtered.length} matching piece{filtered.length === 1 ? '' : 's'}
              </span>
              <button
                type="button"
                onClick={() => setShowDetailFilters(false)}
                className="px-4 py-1.5 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
              >
                Done
              </button>
            </div>
          </section>
        )}

        {/* Jewellery Feed */}
        <section className="px-page-margin flex flex-col gap-gutter-md">
          {filtered.length === 0 ? (
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center flex flex-col items-center gap-2">
              <span className="material-symbols-outlined text-display-lg-mobile text-light-outline">
                diamond
              </span>
              <p className="font-title text-title-md text-light-on-surface">
                No jewellery matches your criteria
              </p>
              <button
                type="button"
                onClick={() => {
                  resetJewelleryCriteria();
                  setQuery('');
                  setStatusFilter('all');
                  setShowAllIgnoreCriteria(true);
                }}
                className="px-4 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md"
              >
                Show All Inventory
              </button>
            </div>
          ) : (
            filtered.map((piece) => {
            const isSaved = watchlistIds.includes(piece.id);
            const hold = activeHolds.find((h) => h.itemId === piece.id);
            const memo = memos.find((m) => m.itemId === piece.id);
            const pieceTotalPrice = applyBuyerPrice(piece.totalPrice, 'jewellery', piece);

            return (
              <article
                key={piece.id}
                className="w-full rounded-md border border-light-outline-variant bg-light-surface p-3.5 flex flex-col gap-gutter-md"
              >
                <div
                  onClick={() => {
                    setSelectedJewelleryId(piece.id);
                    navigateTo('jewellery-detail');
                  }}
                  className="flex items-start gap-gutter-md cursor-pointer"
                >
                  <div className="w-20 h-20 shrink-0 rounded bg-light-surface-container-low border border-light-surface-container overflow-hidden flex items-center justify-center">
                    {!isBuyer || perm.showMedia ? (
                      <AssetImage
                        src={piece.image}
                        alt={piece.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="material-symbols-outlined text-title-lg text-light-outline" aria-hidden="true">
                        workspace_premium
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                          {piece.stockId}
                        </span>
                        {(!isBuyer || perm.showCertificates) && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
                            {piece.hallmarkLab.split('·').pop()?.trim() || 'GIA'}
                          </span>
                        )}
                        <span className="px-1.5 py-0.5 rounded-sm border border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant font-label text-label-sm">
                          {getJewelleryOrigin(piece)}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-sm border font-label text-label-sm ${
                            piece.status === 'Available'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {piece.status}
                        </span>
                        {piece.badgeTag && piece.badgeTag !== getJewelleryOrigin(piece) && (
                          <span className="px-1.5 py-0.5 rounded-sm bg-light-tertiary text-light-on-tertiary font-label text-label-sm">
                            {piece.badgeTag}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWatchlist(piece.id);
                        }}
                        aria-label={`Save ${piece.stockId} to watchlist`}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded-full ${
                          isSaved
                            ? 'text-light-tertiary'
                            : 'text-light-outline hover:text-light-tertiary'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-title-lg"
                          style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                    <h2 className="font-title text-title-md text-light-on-surface truncate">
                      {piece.title}
                    </h2>
                    {!isBuyer || perm.showSpecs ? (
                      <>
                        <p className="font-label text-label-md text-light-on-surface-variant">
                          {piece.centerStone} · {!isBuyer || perm.showLocation ? piece.location : 'Trade Vault'}
                        </p>
                        <p className="font-mono text-mono-sm text-light-outline tabular-nums">
                          {piece.grossWeight} · {piece.sizing}
                        </p>
                      </>
                    ) : (
                      <p className="font-body text-[11px] text-light-outline">
                        {!isBuyer || perm.showLocation ? piece.location : 'Trade Vault'} · Specifications restricted
                      </p>
                    )}
                  </div>
                </div>

                <footer className="pt-2.5 border-t border-light-surface-container flex flex-col gap-gutter-sm">
                  <div className="flex items-baseline justify-between gap-gutter-sm">
                    {!isBuyer || perm.showPrice ? (
                      <span className="font-mono text-display-lg-mobile text-light-on-surface tabular-nums">
                        {formatMoney(pieceTotalPrice, currency)}
                      </span>
                    ) : (
                      <span className="font-label text-label-md text-light-primary">
                        Price on Request
                      </span>
                    )}
                    <span className="font-label text-label-sm text-light-primary">
                      {piece.availabilityLabel}
                    </span>
                  </div>
                  {isAdmin ? (
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedJewelleryId(piece.id);
                          navigateTo('jewellery-detail');
                        }}
                        className="flex-1 inline-flex items-center justify-center px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:border-light-primary"
                      >
                        View Stock Details
                      </button>
                      {confirmRemoveId === piece.id ? (
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              removeStockItem({
                                category: 'jewellery',
                                id: piece.id,
                                stockId: piece.stockId,
                              });
                              setConfirmRemoveId(null);
                            }}
                            className="px-2.5 py-2 rounded bg-light-error text-white font-label text-label-sm"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmRemoveId(null)}
                            className="px-2.5 py-2 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Remove ${piece.stockId}`}
                          onClick={() => setConfirmRemoveId(piece.id)}
                          className="inline-flex items-center justify-center gap-1 px-3 py-2 rounded border border-light-error/40 bg-light-surface text-light-error font-label text-label-md hover:bg-light-error-container/20 shrink-0"
                        >
                          <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                            delete_outline
                          </span>
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                  ) : isBuyer && !perm.allowTradeActions ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedJewelleryId(piece.id);
                        navigateTo('jewellery-detail');
                      }}
                      className="w-full inline-flex items-center justify-center px-3 py-2 rounded border border-light-outline-variant bg-light-surface-container-low text-light-primary font-label text-label-md hover:border-light-primary"
                    >
                      View Stock Details
                    </button>
                  ) : (
                    <div className="grid grid-cols-2 gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() =>
                          openHoldModal({
                            itemId: piece.id,
                            category: 'jewellery',
                            stockId: piece.stockId,
                            title: piece.title,
                            subtitle: `${piece.hallmarkLab} · ${
                              !isBuyer || perm.showLocation ? piece.location : 'Trade Vault'
                            }`,
                            location: !isBuyer || perm.showLocation ? piece.location : 'Trade Vault',
                            totalPrice: pieceTotalPrice,
                          })
                        }
                        className={`inline-flex items-center justify-center px-3 py-2 rounded border font-label text-label-md ${
                          hold
                            ? 'border-light-primary text-light-primary bg-light-secondary-container/40'
                            : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low'
                        }`}
                      >
                        {hold ? `On Hold (${hold.duration})` : t('Hold')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          toggleMemoRequest({
                            itemId: piece.id,
                            category: 'jewellery',
                            stockId: piece.stockId,
                            title: piece.title,
                            subtitle: `${piece.hallmarkLab} · ${piece.sizing}`,
                            location: !isBuyer || perm.showLocation ? piece.location : 'Trade Vault',
                            totalPrice: pieceTotalPrice,
                            image: piece.image,
                          })
                        }
                        className={`inline-flex items-center justify-center px-3 py-2 rounded font-label text-label-md ${
                          memo
                            ? 'bg-light-secondary-container text-light-on-secondary-container'
                            : 'bg-light-primary text-light-on-primary hover:bg-light-primary-container'
                        }`}
                      >
                        {memo ? t('Memo Requested') : t('Request Memo')}
                      </button>
                    </div>
                  )}
                </footer>
              </article>
            );
          })
          )}
        </section>
      </main>

      <BottomNav variant="4-tab-inventory" searchTarget="jewellery-search-criteria" />
    </div>
  );
};
