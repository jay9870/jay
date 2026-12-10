import React, { useEffect, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';

export const AdminMarkupScreen: React.FC = () => {
  const {
    markupClients,
    selectedMarkupClientId,
    setSelectedMarkupClientId,
    addClientMarkupRule,
    saveClientMarkup,
    navigateTo,
    setChatOpen,
  } = useApp();

  const [query, setQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUserId, setNewUserId] = useState('');
  const [newName, setNewName] = useState('');
  const [newCity, setNewCity] = useState('Mumbai');
  const [newDiamondsPct, setNewDiamondsPct] = useState('2.5');
  const [newGemsPct, setNewGemsPct] = useState('4.0');
  const [newJewelleryPct, setNewJewelleryPct] = useState('5.0');
  const [addError, setAddError] = useState<string | null>(null);

  const [drafts, setDrafts] = useState<
    Record<string, { diamonds: string; gems: string; jewellery: string }>
  >({});

  useEffect(() => {
    setDrafts((prev) => {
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

  const handleSaveRule = (cId: string, dStr: string, gStr: string, jStr: string) => {
    const d = parseFloat(dStr) || 0;
    const g = parseFloat(gStr) || 0;
    const j = parseFloat(jStr) || 0;
    saveClientMarkup(cId, { diamonds: d, gems: g, jewellery: j });
    setDrafts((prev) => ({
      ...prev,
      [cId]: { diamonds: String(d), gems: String(g), jewellery: String(j) },
    }));
  };

  const handleAddCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    const res = addClientMarkupRule({
      userId: newUserId,
      name: newName,
      city: newCity,
      diamonds: parseFloat(newDiamondsPct) || 0,
      gems: parseFloat(newGemsPct) || 0,
      jewellery: parseFloat(newJewelleryPct) || 0,
    });
    if (!res.ok) {
      setAddError(res.error || 'Could not add customer rule.');
      return;
    }
    setNewUserId('');
    setNewName('');
    setShowAddForm(false);
  };

  const sortedClients = [...markupClients].sort((a, b) => {
    if (selectedMarkupClientId) {
      if (a.id === selectedMarkupClientId) return -1;
      if (b.id === selectedMarkupClientId) return 1;
    }
    return 0;
  });

  const filteredClients = sortedClients.filter((c) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${c.name} ${c.userId} ${c.city}`.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      {/* Contextual Top App Bar */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin pt-3 pb-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={() => {
              setSelectedMarkupClientId(null);
              navigateTo('admin-console');
            }}
            aria-label="Back to Admin Console"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface truncate">
            Price Markup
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

      {/* Client Search Bar */}
      <div className="bg-light-surface border-b border-light-outline-variant px-page-margin py-2.5">
        <div className="flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2">
          <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
            search
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search client, ID, or city..."
            aria-label="Search client markup rules"
            className="flex-1 bg-transparent border-0 p-0 font-body text-label-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
          />
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-title-md text-light-on-surface">
            Customer Price Rules
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setAddError(null);
                setShowAddForm((v) => !v);
              }}
              className="px-2.5 py-1 rounded border border-light-primary text-light-primary font-label text-label-sm hover:bg-light-surface-container-low"
            >
              {showAddForm ? 'Cancel' : '+ Add Customer'}
            </button>
            <span className="px-2 py-0.5 rounded-sm bg-light-surface-container-low font-label text-label-sm text-light-primary tabular-nums">
              {filteredClients.length} Accounts
            </span>
          </div>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddCustomer}
            className="rounded-md border border-light-primary bg-light-surface p-card-padding flex flex-col gap-2.5"
          >
            <h3 className="font-title text-title-sm text-light-on-surface">
              Add Customer Price Markup
            </h3>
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
                  placeholder="Mumbai"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-body text-label-md"
                />
              </label>
            </div>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-light-on-surface-variant">
                Customer / Company Name *
              </span>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Kapadia Jewels Pvt. Ltd."
                className="rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-1.5 font-body text-label-md"
              />
            </label>
            <div className="grid grid-cols-3 gap-2">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">Diamonds %</span>
                <input
                  type="number"
                  step="0.5"
                  value={newDiamondsPct}
                  onChange={(e) => setNewDiamondsPct(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">Gems %</span>
                <input
                  type="number"
                  step="0.5"
                  value={newGemsPct}
                  onChange={(e) => setNewGemsPct(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">Jewellery %</span>
                <input
                  type="number"
                  step="0.5"
                  value={newJewelleryPct}
                  onChange={(e) => setNewJewelleryPct(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                />
              </label>
            </div>
            {addError && (
              <p className="font-body text-label-sm text-light-error">{addError}</p>
            )}
            <button
              type="submit"
              className="w-full py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              Save &amp; Activate Customer Rule
            </button>
          </form>
        )}

        {filteredClients.length === 0 ? (
          <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center">
            <p className="font-body text-label-md text-light-on-surface-variant">
              No matching client accounts found.
            </p>
          </div>
        ) : (
          filteredClients.map((c) => {
            const draft = drafts[c.id] || {
              diamonds: String(c.diamonds),
              gems: String(c.gems),
              jewellery: String(c.jewellery),
            };
            const dVal = parseFloat(draft.diamonds) || 0;
            const previewPrice = Math.round(10000 * (1 + dVal / 100));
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
                    <h3 className="font-title text-title-md text-light-on-surface">{c.name}</h3>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant">
                      {c.userId} · {c.city}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${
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
                    <span className="font-label text-label-sm text-light-on-surface-variant">Diamonds %</span>
                    <input
                      type="number"
                      step="0.5"
                      value={draft.diamonds}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [c.id]: { ...draft, diamonds: e.target.value },
                        }))
                      }
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Gems %</span>
                    <input
                      type="number"
                      step="0.5"
                      value={draft.gems}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [c.id]: { ...draft, gems: e.target.value },
                        }))
                      }
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Jewellery %</span>
                    <input
                      type="number"
                      step="0.5"
                      value={draft.jewellery}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [c.id]: { ...draft, jewellery: e.target.value },
                        }))
                      }
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-2 py-1.5 font-mono text-label-md tabular-nums"
                    />
                  </label>
                </div>

                <div className="rounded bg-light-surface-container-low px-3 py-2 flex items-center justify-between text-label-sm">
                  <span className="font-label text-light-on-surface-variant">$10,000 Base Diamond</span>
                  <span className="font-mono text-mono-md text-light-primary tabular-nums">
                    ${previewPrice.toLocaleString()}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    handleSaveRule(c.id, draft.diamonds, draft.gems, draft.jewellery)
                  }
                  className="w-full py-2 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  {c.approved ? 'Update Markup' : 'Approve & Apply Markup'}
                </button>
              </article>
            );
          })
        )}
      </main>

      <BottomNav variant="4-tab-admin" />
    </div>
  );
};
