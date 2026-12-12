import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';

interface AdminMarkupManagerProps {
  compact?: boolean;
}

type PreviewCategory = 'diamonds' | 'gems' | 'jewellery';

const CATEGORY_LABEL: Record<PreviewCategory, string> = {
  diamonds: 'Diamonds',
  gems: 'Gems',
  jewellery: 'Jewellery',
};

const formatPct = (pct: number): string => {
  const rounded = Number(pct.toFixed(2));
  return `${rounded >= 0 ? '+' : ''}${rounded}%`;
};

export const AdminMarkupManager: React.FC<AdminMarkupManagerProps> = ({ compact = false }) => {
  const {
    adminMarkupTab,
    setAdminMarkupTab,
    markupClients,
    selectedMarkupClientId,
    addClientMarkupRule,
    saveClientMarkup,
    removeClientMarkupRule,
    supplierMarkups,
    selectedSupplierMarkupId,
    addSupplierMarkupRule,
    saveSupplierMarkup,
    toggleSupplierMarkupActive,
    removeSupplierMarkupRule,
    navigateTo,
  } = useApp();

  const [query, setQuery] = useState('');
  const [confirmRemoveKey, setConfirmRemoveKey] = useState<string | null>(null);
  const [previewCategory, setPreviewCategory] = useState<PreviewCategory>('diamonds');
  const [previewSupplierId, setPreviewSupplierId] = useState<string>(
    () =>
      supplierMarkups.find((s) => s.active && s.diamonds > 0)?.id ||
      supplierMarkups.find((s) => s.active)?.id ||
      'none'
  );
  const [previewCustomerId, setPreviewCustomerId] = useState<string>(
    () => markupClients.find((c) => c.approved)?.id || markupClients[0]?.id || 'none'
  );

  // Customer add state & drafts
  const [showAddCustomerForm, setShowAddCustomerForm] = useState(false);
  const [newUserId, setNewUserId] = useState('');
  const [newName, setNewName] = useState('');
  const [newAccountType, setNewAccountType] = useState<'Company' | 'Customer'>('Company');
  const [newCity, setNewCity] = useState('Mumbai');
  const [newDiamondsPct, setNewDiamondsPct] = useState('5');
  const [newGemsPct, setNewGemsPct] = useState('5');
  const [newJewelleryPct, setNewJewelleryPct] = useState('5');
  const [addCustomerError, setAddCustomerError] = useState<string | null>(null);
  const [customerDrafts, setCustomerDrafts] = useState<
    Record<string, { diamonds: string; gems: string; jewellery: string }>
  >({});

  // Supplier add state & drafts
  const [showAddSupplierForm, setShowAddSupplierForm] = useState(false);
  const [newSupplierCode, setNewSupplierCode] = useState('');
  const [newSupplierName, setNewSupplierName] = useState('');
  const [newSupplierRegion, setNewSupplierRegion] = useState('India');
  const [newSupDiamondsPct, setNewSupDiamondsPct] = useState('2');
  const [newSupGemsPct, setNewSupGemsPct] = useState('2');
  const [newSupJewelleryPct, setNewSupJewelleryPct] = useState('2.5');
  const [addSupplierError, setAddSupplierError] = useState<string | null>(null);
  const [supplierDrafts, setSupplierDrafts] = useState<
    Record<string, { diamonds: string; gems: string; jewellery: string }>
  >({});

  useEffect(() => {
    setCustomerDrafts((prev) => {
      const next: Record<string, { diamonds: string; gems: string; jewellery: string }> = {};
      markupClients.forEach((c) => {
        next[c.id] = prev[c.id] ?? {
          diamonds: String(c.diamonds),
          gems: String(c.gems),
          jewellery: String(c.jewellery),
        };
      });
      return next;
    });
  }, [markupClients]);

  useEffect(() => {
    setSupplierDrafts((prev) => {
      const next: Record<string, { diamonds: string; gems: string; jewellery: string }> = {};
      supplierMarkups.forEach((s) => {
        next[s.id] = prev[s.id] ?? {
          diamonds: String(s.diamonds),
          gems: String(s.gems),
          jewellery: String(s.jewellery),
        };
      });
      return next;
    });
  }, [supplierMarkups]);

  const handleSaveCustomerRule = (
    cId: string,
    dStr: string,
    gStr: string,
    jStr: string
  ) => {
    const d = parseFloat(dStr) || 0;
    const g = parseFloat(gStr) || 0;
    const j = parseFloat(jStr) || 0;
    saveClientMarkup(cId, { diamonds: d, gems: g, jewellery: j });
    setCustomerDrafts((prev) => ({
      ...prev,
      [cId]: { diamonds: String(d), gems: String(g), jewellery: String(j) },
    }));
  };

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    setAddCustomerError(null);
    const res = addClientMarkupRule({
      userId: newUserId,
      name: newName,
      accountType: newAccountType,
      city: newCity,
      diamonds: parseFloat(newDiamondsPct) || 0,
      gems: parseFloat(newGemsPct) || 0,
      jewellery: parseFloat(newJewelleryPct) || 0,
    });
    if (!res.ok) {
      setAddCustomerError(res.error || 'Could not add customer rule.');
      return;
    }
    setNewUserId('');
    setNewName('');
    setShowAddCustomerForm(false);
  };

  const handleSaveSupplierRule = (
    sId: string,
    dStr: string,
    gStr: string,
    jStr: string
  ) => {
    const d = parseFloat(dStr) || 0;
    const g = parseFloat(gStr) || 0;
    const j = parseFloat(jStr) || 0;
    saveSupplierMarkup(sId, { diamonds: d, gems: g, jewellery: j });
    setSupplierDrafts((prev) => ({
      ...prev,
      [sId]: { diamonds: String(d), gems: String(g), jewellery: String(j) },
    }));
  };

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    setAddSupplierError(null);
    const res = addSupplierMarkupRule({
      supplierCode: newSupplierCode,
      name: newSupplierName,
      region: newSupplierRegion,
      diamonds: parseFloat(newSupDiamondsPct) || 0,
      gems: parseFloat(newSupGemsPct) || 0,
      jewellery: parseFloat(newSupJewelleryPct) || 0,
    });
    if (!res.ok) {
      setAddSupplierError(res.error || 'Could not add supplier rule.');
      return;
    }
    setNewSupplierCode('');
    setNewSupplierName('');
    setShowAddSupplierForm(false);
  };

  const getSupplierDraftPct = (supId: string, cat: PreviewCategory): number => {
    if (supId === 'none') return 0;
    const sup = supplierMarkups.find((s) => s.id === supId);
    if (!sup || !sup.active) return 0;
    const draft = supplierDrafts[sup.id];
    const raw = draft ? parseFloat(draft[cat]) : sup[cat];
    return Number.isFinite(raw) ? raw : 0;
  };

  const getCustomerDraftPct = (custId: string, cat: PreviewCategory): number => {
    if (custId === 'none') return 0;
    const cust = markupClients.find((c) => c.id === custId);
    if (!cust) return 0;
    const draft = customerDrafts[cust.id];
    const raw = draft ? parseFloat(draft[cat]) : cust[cat];
    return Number.isFinite(raw) ? raw : 0;
  };

  const selectedPreviewSupplier = supplierMarkups.find((s) => s.id === previewSupplierId);
  const selectedPreviewSupplierPct = getSupplierDraftPct(previewSupplierId, previewCategory);

  const selectedPreviewCustomer = markupClients.find((c) => c.id === previewCustomerId);
  const selectedPreviewCustomerPct = getCustomerDraftPct(previewCustomerId, previewCategory);

  const q = query.trim().toLowerCase();

  const sortedClients = [...markupClients].sort((a, b) => {
    if (selectedMarkupClientId) {
      if (a.id === selectedMarkupClientId) return -1;
      if (b.id === selectedMarkupClientId) return 1;
    }
    return 0;
  });

  const filteredClients = sortedClients.filter((c) => {
    if (!q) return true;
    const typeLabel = c.accountType === 'Customer' ? 'individual customer' : 'company';
    return `${c.name} ${c.userId} ${c.city} ${typeLabel}`.toLowerCase().includes(q);
  });

  const sortedSuppliers = [...supplierMarkups].sort((a, b) => {
    if (selectedSupplierMarkupId) {
      if (a.id === selectedSupplierMarkupId) return -1;
      if (b.id === selectedSupplierMarkupId) return 1;
    }
    return 0;
  });

  const filteredSuppliers = sortedSuppliers.filter((s) => {
    if (!q) return true;
    return `${s.name} ${s.supplierCode} ${s.region}`.toLowerCase().includes(q);
  });

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Two Tabs: Customer & Supplier */}
      <div
        role="tablist"
        aria-label="Price markup target"
        className="grid grid-cols-2 gap-1 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant"
      >
        <button
          type="button"
          role="tab"
          aria-selected={adminMarkupTab === 'customer'}
          onClick={() => {
            setAdminMarkupTab('customer');
            setQuery('');
          }}
          className={`py-2 px-2 rounded font-label text-label-sm transition-colors ${
            adminMarkupTab === 'customer'
              ? 'bg-light-primary text-light-on-primary shadow-sm'
              : 'text-light-on-surface hover:bg-light-surface'
          }`}
        >
          Company / Individual ({markupClients.length})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={adminMarkupTab === 'supplier'}
          onClick={() => {
            setAdminMarkupTab('supplier');
            setQuery('');
          }}
          className={`py-2 px-2 rounded font-label text-label-sm transition-colors ${
            adminMarkupTab === 'supplier'
              ? 'bg-light-primary text-light-on-primary shadow-sm'
              : 'text-light-on-surface hover:bg-light-surface'
          }`}
        >
          Supplier ({supplierMarkups.length})
        </button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface px-2.5 py-2">
        <span
          className="material-symbols-outlined text-title-md text-light-on-surface-variant"
          aria-hidden="true"
        >
          search
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            adminMarkupTab === 'customer'
              ? 'Search company, individual, ID, or city...'
              : 'Search supplier, code, or region...'
          }
          aria-label={
            adminMarkupTab === 'customer'
              ? 'Search customer markup rules'
              : 'Search supplier markup rules'
          }
          className="flex-1 bg-transparent border-0 p-0 font-body text-label-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
        />
      </div>

      {/* CUSTOMER TAB */}
      {adminMarkupTab === 'customer' && (
        <div role="tabpanel" aria-label="Customer price markup" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">
                Company &amp; Individual Rules
              </h2>
              <p className="font-body text-[11px] text-light-on-surface-variant">
                Total price = Base + Supplier % + Company/Individual %
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAddCustomerError(null);
                  setShowAddCustomerForm((v) => !v);
                }}
                className="px-2.5 py-1 rounded border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-surface-container-low"
              >
                {showAddCustomerForm ? 'Cancel' : '+ Add Buyer'}
              </button>
              {compact ? (
                <button
                  type="button"
                  onClick={() => navigateTo('admin-markup')}
                  className="font-label text-label-sm text-light-primary hover:underline tabular-nums"
                >
                  Full Screen ({filteredClients.length})
                </button>
              ) : (
                <span className="px-2 py-0.5 rounded-sm bg-light-surface-container-low font-label text-label-sm text-light-primary tabular-nums">
                  {filteredClients.length} Accounts
                </span>
              )}
            </div>
          </div>

          {/* Combined Supplier + Customer Preview Controls */}
          <div className="rounded-md border border-light-outline-variant bg-light-surface p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-primary">
                Combined Total Price Preview
              </span>
              <div className="flex items-center gap-1">
                {(['diamonds', 'gems', 'jewellery'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPreviewCategory(cat)}
                    className={`px-2 py-0.5 rounded font-label text-[11px] border ${
                      previewCategory === cat
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    {CATEGORY_LABEL[cat]}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                Pair with Supplier:
              </span>
              <select
                value={previewSupplierId}
                onChange={(e) => setPreviewSupplierId(e.target.value)}
                aria-label="Pair with supplier feed"
                className="flex-1 min-w-0 rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1 font-body text-label-sm text-light-on-surface"
              >
                <option value="none">Own Stock (0.0% Supplier)</option>
                {supplierMarkups.map((s) => {
                  const pct = s.active ? getSupplierDraftPct(s.id, previewCategory) : 0;
                  return (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.active ? formatPct(pct) : 'Paused 0%'})
                    </option>
                  );
                })}
              </select>
            </label>
          </div>

          {showAddCustomerForm && (
            <form
              onSubmit={handleAddCustomer}
              className="rounded-md border border-light-primary bg-light-surface p-card-padding flex flex-col gap-2.5"
            >
              <h3 className="font-title text-title-sm text-light-on-surface">
                Add Company / Individual Markup
              </h3>
              <div className="grid grid-cols-2 gap-1 p-1 rounded bg-light-surface-container-low border border-light-outline-variant">
                {(['Company', 'Customer'] as const).map((tOpt) => {
                  const active = newAccountType === tOpt;
                  return (
                    <button
                      key={tOpt}
                      type="button"
                      onClick={() => setNewAccountType(tOpt)}
                      className={`py-1.5 rounded font-label text-label-sm transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant'
                      }`}
                    >
                      {tOpt === 'Customer' ? 'Individual' : 'Company'}
                    </button>
                  );
                })}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    User ID *
                  </span>
                  <input
                    type="text"
                    value={newUserId}
                    onChange={(e) => setNewUserId(e.target.value)}
                    placeholder="e.g. AK4092 or customer"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-mono text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    City
                  </span>
                  <input
                    type="text"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    placeholder="Dubai"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-body text-label-md"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {newAccountType === 'Customer' ? 'Buyer Name *' : 'Company Name *'}
                </span>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={
                    newAccountType === 'Customer'
                      ? 'e.g. Tariq Al Mansoor'
                      : 'e.g. Kapadia Jewels Pvt. Ltd.'
                  }
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-body text-label-md"
                />
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Diamonds %
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    value={newDiamondsPct}
                    onChange={(e) => setNewDiamondsPct(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Gems %
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    value={newGemsPct}
                    onChange={(e) => setNewGemsPct(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Jewellery %
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    value={newJewelleryPct}
                    onChange={(e) => setNewJewelleryPct(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                  />
                </label>
              </div>
              {addCustomerError && (
                <p className="font-body text-label-sm text-light-error">{addCustomerError}</p>
              )}
              <button
                type="submit"
                className="w-full py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
              >
                Save &amp; Activate Buyer Rule
              </button>
            </form>
          )}

          {filteredClients.length === 0 ? (
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center">
              <p className="font-body text-label-md text-light-on-surface-variant">
                No matching company or individual buyer accounts found.
              </p>
            </div>
          ) : (
            filteredClients.map((c) => {
              const draft = customerDrafts[c.id] || {
                diamonds: String(c.diamonds),
                gems: String(c.gems),
                jewellery: String(c.jewellery),
              };
              const isIndividualRule =
                c.accountType === 'Customer' || c.userId.trim().toLowerCase() === 'customer';
              const accountLabel = isIndividualRule ? 'Individual' : 'Company';
              const custCatPct = parseFloat(draft[previewCategory]) || 0;
              const combinedPct = Number((selectedPreviewSupplierPct + custCatPct).toFixed(2));
              const totalPricePreview = Math.max(1, Math.round(10000 * (1 + combinedPct / 100)));
              const isSelected = selectedMarkupClientId === c.id;

              return (
                <article
                  key={c.id}
                  className={`rounded-md border bg-light-surface p-card-padding flex flex-col gap-3 ${
                    isSelected
                      ? 'border-light-primary ring-1 ring-light-primary/20'
                      : 'border-light-outline-variant'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className="font-title text-title-md text-light-on-surface">{c.name}</h3>
                        <span className="px-1.5 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-[11px]">
                          {accountLabel}
                        </span>
                      </div>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant">
                        {c.userId} · {c.city}
                      </p>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-sm font-label text-label-sm shrink-0 ${
                        c.approved
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {c.approved ? 'Approved' : 'Pending Markup'}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Diamonds %
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        value={draft.diamonds}
                        onChange={(e) =>
                          setCustomerDrafts((prev) => ({
                            ...prev,
                            [c.id]: { ...draft, diamonds: e.target.value },
                          }))
                        }
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Gems %
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        value={draft.gems}
                        onChange={(e) =>
                          setCustomerDrafts((prev) => ({
                            ...prev,
                            [c.id]: { ...draft, gems: e.target.value },
                          }))
                        }
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Jewellery %
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        value={draft.jewellery}
                        onChange={(e) =>
                          setCustomerDrafts((prev) => ({
                            ...prev,
                            [c.id]: { ...draft, jewellery: e.target.value },
                          }))
                        }
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                      />
                    </label>
                  </div>

                  <div className="rounded bg-light-surface-container-low px-3 py-2 flex flex-col gap-1 text-label-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-light-on-surface-variant">
                        $10,000 Base ({CATEGORY_LABEL[previewCategory]})
                      </span>
                      <span className="font-mono text-mono-md text-light-primary tabular-nums">
                        ${totalPricePreview.toLocaleString('en-US')} ({formatPct(combinedPct)})
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                      Supplier {selectedPreviewSupplier ? `(${selectedPreviewSupplier.supplierCode})` : ''}{' '}
                      {formatPct(selectedPreviewSupplierPct)} + {accountLabel} {formatPct(custCatPct)} ={' '}
                      <strong className="text-light-on-surface">{formatPct(combinedPct)} in Total Price</strong>
                    </p>
                  </div>

                  {confirmRemoveKey === `cust:${c.id}` ? (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-label text-label-sm text-light-error">
                        Remove rule for {c.userId}?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            removeClientMarkupRule(c.id);
                            setConfirmRemoveKey(null);
                          }}
                          className="px-2.5 py-1.5 rounded bg-light-error text-white font-label text-label-sm"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveKey(null)}
                          className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleSaveCustomerRule(c.id, draft.diamonds, draft.gems, draft.jewellery)
                        }
                        className="flex-1 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                      >
                        {c.approved ? 'Update Markup' : 'Approve & Apply Markup'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveKey(`cust:${c.id}`)}
                        aria-label={`Remove markup rule for ${c.name}`}
                        className="px-2.5 py-2 rounded border border-light-error/40 text-light-error hover:bg-light-error-container/20"
                      >
                        <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                          delete_outline
                        </span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* SUPPLIER TAB */}
      {adminMarkupTab === 'supplier' && (
        <div role="tabpanel" aria-label="Supplier price markup" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface">
                Supplier Price Rules
              </h2>
              <p className="font-body text-[11px] text-light-on-surface-variant">
                Added with Company / Individual % into buyer Total Price
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAddSupplierError(null);
                  setShowAddSupplierForm((v) => !v);
                }}
                className="px-2.5 py-1 rounded border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-surface-container-low"
              >
                {showAddSupplierForm ? 'Cancel' : '+ Add Supplier'}
              </button>
              {compact ? (
                <button
                  type="button"
                  onClick={() => navigateTo('admin-markup')}
                  className="font-label text-label-sm text-light-primary hover:underline tabular-nums"
                >
                  Full Screen ({filteredSuppliers.length})
                </button>
              ) : (
                <span className="px-2 py-0.5 rounded-sm bg-light-surface-container-low font-label text-label-sm text-light-primary tabular-nums">
                  {filteredSuppliers.length} Feeds
                </span>
              )}
            </div>
          </div>

          {/* Combined Supplier + Customer Preview Controls */}
          <div className="rounded-md border border-light-outline-variant bg-light-surface p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-primary">
                Combined Total Price Preview
              </span>
              <div className="flex items-center gap-1">
                {(['diamonds', 'gems', 'jewellery'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPreviewCategory(cat)}
                    className={`px-2 py-0.5 rounded font-label text-[11px] border ${
                      previewCategory === cat
                        ? 'border-light-primary bg-light-primary text-light-on-primary'
                        : 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                    }`}
                  >
                    {CATEGORY_LABEL[cat]}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center justify-between gap-2">
              <span className="font-label text-label-sm text-light-on-surface-variant shrink-0">
                Pair with Buyer:
              </span>
              <select
                value={previewCustomerId}
                onChange={(e) => setPreviewCustomerId(e.target.value)}
                aria-label="Pair with company or individual buyer"
                className="flex-1 min-w-0 rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1 font-body text-label-sm text-light-on-surface"
              >
                <option value="none">No Buyer Rule (0.0%)</option>
                {markupClients.map((c) => {
                  const pct = getCustomerDraftPct(c.id, previewCategory);
                  const typeTag =
                    c.accountType === 'Customer' || c.userId.toLowerCase() === 'customer'
                      ? 'Individual'
                      : 'Company';
                  return (
                    <option key={c.id} value={c.id}>
                      {c.name} · {typeTag} ({formatPct(pct)})
                    </option>
                  );
                })}
              </select>
            </label>
          </div>

          {showAddSupplierForm && (
            <form
              onSubmit={handleAddSupplier}
              className="rounded-md border border-light-primary bg-light-surface p-card-padding flex flex-col gap-2.5"
            >
              <h3 className="font-title text-title-sm text-light-on-surface">
                Add Supplier Price Markup
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Supplier Code *
                  </span>
                  <input
                    type="text"
                    value={newSupplierCode}
                    onChange={(e) => setNewSupplierCode(e.target.value)}
                    placeholder="e.g. SUP-HKG-05"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-mono text-label-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Region
                  </span>
                  <input
                    type="text"
                    value={newSupplierRegion}
                    onChange={(e) => setNewSupplierRegion(e.target.value)}
                    placeholder="India"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-body text-label-md"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Supplier / Feed Name *
                </span>
                <input
                  type="text"
                  value={newSupplierName}
                  onChange={(e) => setNewSupplierName(e.target.value)}
                  placeholder="e.g. Mehta Sightholders Pvt. Ltd."
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-body text-label-md"
                />
              </label>
              <div className="grid grid-cols-3 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Diamonds %
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    value={newSupDiamondsPct}
                    onChange={(e) => setNewSupDiamondsPct(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Gems %
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    value={newSupGemsPct}
                    onChange={(e) => setNewSupGemsPct(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Jewellery %
                  </span>
                  <input
                    type="number"
                    step="0.5"
                    value={newSupJewelleryPct}
                    onChange={(e) => setNewSupJewelleryPct(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                  />
                </label>
              </div>
              {addSupplierError && (
                <p className="font-body text-label-sm text-light-error">{addSupplierError}</p>
              )}
              <button
                type="submit"
                className="w-full py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
              >
                Save &amp; Activate Supplier Rule
              </button>
            </form>
          )}

          {filteredSuppliers.length === 0 ? (
            <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center">
              <p className="font-body text-label-md text-light-on-surface-variant">
                No matching supplier feeds found.
              </p>
            </div>
          ) : (
            filteredSuppliers.map((s) => {
              const draft = supplierDrafts[s.id] || {
                diamonds: String(s.diamonds),
                gems: String(s.gems),
                jewellery: String(s.jewellery),
              };
              const supCatPct = s.active ? parseFloat(draft[previewCategory]) || 0 : 0;
              const combinedPct = Number((supCatPct + selectedPreviewCustomerPct).toFixed(2));
              const totalPricePreview = Math.max(1, Math.round(10000 * (1 + combinedPct / 100)));
              const isSelected = selectedSupplierMarkupId === s.id;
              const buyerLabel = selectedPreviewCustomer
                ? selectedPreviewCustomer.accountType === 'Customer' ||
                  selectedPreviewCustomer.userId.toLowerCase() === 'customer'
                  ? 'Individual'
                  : 'Company'
                : 'Buyer';

              return (
                <article
                  key={s.id}
                  className={`rounded-md border bg-light-surface p-card-padding flex flex-col gap-3 ${
                    isSelected
                      ? 'border-light-primary ring-1 ring-light-primary/20'
                      : 'border-light-outline-variant'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-title text-title-md text-light-on-surface">{s.name}</h3>
                      <p className="font-mono text-mono-sm text-light-on-surface-variant">
                        {s.supplierCode} · {s.region}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleSupplierMarkupActive(s.id)}
                      className={`px-2 py-0.5 rounded-sm font-label text-label-sm border transition-colors ${
                        s.active
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-light-surface-container-low text-light-on-surface-variant border-light-outline-variant'
                      }`}
                    >
                      {s.active ? 'Active Feed' : 'Paused'}
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Diamonds %
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        value={draft.diamonds}
                        onChange={(e) =>
                          setSupplierDrafts((prev) => ({
                            ...prev,
                            [s.id]: { ...draft, diamonds: e.target.value },
                          }))
                        }
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Gems %
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        value={draft.gems}
                        onChange={(e) =>
                          setSupplierDrafts((prev) => ({
                            ...prev,
                            [s.id]: { ...draft, gems: e.target.value },
                          }))
                        }
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Jewellery %
                      </span>
                      <input
                        type="number"
                        step="0.5"
                        value={draft.jewellery}
                        onChange={(e) =>
                          setSupplierDrafts((prev) => ({
                            ...prev,
                            [s.id]: { ...draft, jewellery: e.target.value },
                          }))
                        }
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                      />
                    </label>
                  </div>

                  <div className="rounded bg-light-surface-container-low px-3 py-2 flex flex-col gap-1 text-label-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-light-on-surface-variant">
                        $10,000 Base ({CATEGORY_LABEL[previewCategory]})
                      </span>
                      <span className="font-mono text-mono-md text-light-primary tabular-nums">
                        ${totalPricePreview.toLocaleString('en-US')} ({formatPct(combinedPct)})
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                      Supplier {formatPct(supCatPct)} + {buyerLabel} {formatPct(selectedPreviewCustomerPct)} ={' '}
                      <strong className="text-light-on-surface">{formatPct(combinedPct)} in Total Price</strong>
                    </p>
                  </div>

                  {confirmRemoveKey === `sup:${s.id}` ? (
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="font-label text-label-sm text-light-error">
                        Remove rule for {s.supplierCode}?
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            removeSupplierMarkupRule(s.id);
                            setConfirmRemoveKey(null);
                          }}
                          className="px-2.5 py-1.5 rounded bg-light-error text-white font-label text-label-sm"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRemoveKey(null)}
                          className="px-2.5 py-1.5 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleSaveSupplierRule(s.id, draft.diamonds, draft.gems, draft.jewellery)
                        }
                        className="flex-1 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                      >
                        Update Supplier Markup
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveKey(`sup:${s.id}`)}
                        aria-label={`Remove supplier rule for ${s.name}`}
                        className="px-2.5 py-2 rounded border border-light-error/40 text-light-error hover:bg-light-error-container/20"
                      >
                        <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                          delete_outline
                        </span>
                      </button>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}
    </div>
  );
};
