import React, { useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';

type KycFilter = 'all' | 'pending' | 'approved';

export const AdminKycApprovalsScreen: React.FC = () => {
  const {
    kycApplicants,
    promoteKycApplicantToMarkup,
    rejectKycApplicant,
    markupClients,
    setSelectedMarkupClientId,
    navigateTo,
    setChatOpen,
  } = useApp();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<KycFilter>('pending');

  const pendingCount = kycApplicants.filter((k) => k.status === 'Pending').length;
  const approvedCount = kycApplicants.filter((k) => k.status === 'Approved').length;

  const filtered = kycApplicants.filter((item) => {
    if (filter === 'pending' && item.status !== 'Pending') return false;
    if (filter === 'approved' && item.status !== 'Approved') return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return `${item.name} ${item.city} ${item.gst} ${item.docs}`.toLowerCase().includes(q);
  });

  const openMarkupForApplicant = (applicantId: string, name: string, userId?: string) => {
    const matched = markupClients.find(
      (c) =>
        (userId && c.userId.toLowerCase() === userId.toLowerCase()) ||
        c.name.toLowerCase() === name.toLowerCase()
    );
    if (matched) {
      setSelectedMarkupClientId(matched.id);
      navigateTo('admin-markup');
      return;
    }
    promoteKycApplicantToMarkup(applicantId);
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      {/* Contextual Top App Bar */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin pt-3 pb-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <button
            type="button"
            onClick={() => navigateTo('admin-console')}
            aria-label="Back to Admin Console"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface truncate">
            KYC Approvals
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

      {/* Search & Filter */}
      <div className="bg-light-surface border-b border-light-outline-variant px-page-margin py-2.5 flex flex-col gap-2">
        <div className="flex items-center gap-2 rounded border border-light-outline-variant bg-light-surface-container-low px-2.5 py-2">
          <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
            search
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search company, GST, or city..."
            aria-label="Search KYC applications"
            className="flex-1 bg-transparent border-0 p-0 font-body text-label-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-3 gap-1 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`py-1.5 rounded font-label text-label-sm transition-colors ${
              filter === 'all'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface hover:bg-light-surface'
            }`}
          >
            All ({kycApplicants.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('pending')}
            className={`py-1.5 rounded font-label text-label-sm transition-colors ${
              filter === 'pending'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface hover:bg-light-surface'
            }`}
          >
            Pending ({pendingCount})
          </button>
          <button
            type="button"
            onClick={() => setFilter('approved')}
            className={`py-1.5 rounded font-label text-label-sm transition-colors ${
              filter === 'approved'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface hover:bg-light-surface'
            }`}
          >
            Approved ({approvedCount})
          </button>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-title text-title-md text-light-on-surface">Buyer KYC Queue</h2>
          <span className="px-2 py-0.5 rounded-sm bg-amber-50 text-amber-800 border border-amber-200 font-label text-label-sm tabular-nums">
            {pendingCount} Pending
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-md border border-light-outline-variant bg-light-surface p-6 text-center">
            <p className="font-body text-label-md text-light-on-surface-variant">
              No matching KYC applications found.
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const statusClass =
              item.status === 'Approved'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : item.status === 'Rejected'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200';

            return (
              <article
                key={item.id}
                className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-title text-title-md text-light-on-surface">
                      {item.name}
                    </h3>
                    <p className="font-body text-label-sm text-light-on-surface-variant">
                      {item.city} · {item.submittedLabel}
                    </p>
                    <p className="font-mono text-mono-sm text-light-on-surface-variant mt-0.5">
                      {item.gst} · {item.docs}
                    </p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-sm font-label text-label-sm ${statusClass}`}>
                    {item.status}
                  </span>
                </div>

                {item.status === 'Pending' ? (
                  <div className="grid grid-cols-2 gap-gutter-sm pt-2 border-t border-light-surface-container">
                    <button
                      type="button"
                      onClick={() => rejectKycApplicant(item.id)}
                      className="py-2 rounded border border-light-error/40 text-light-error font-label text-label-sm hover:bg-light-error-container/20"
                    >
                      Reject
                    </button>
                    <button
                      type="button"
                      onClick={() => promoteKycApplicantToMarkup(item.id)}
                      className="py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                    >
                      Approve KYC
                    </button>
                  </div>
                ) : item.status === 'Approved' ? (
                  <div className="pt-2 border-t border-light-surface-container flex items-center justify-end">
                    <button
                      type="button"
                      onClick={() => openMarkupForApplicant(item.id, item.name, item.userId)}
                      className="px-3 py-1.5 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-primary hover:border-light-primary"
                    >
                      Configure Markup
                    </button>
                  </div>
                ) : null}
              </article>
            );
          })
        )}
      </main>

      <BottomNav variant="4-tab-admin" />
    </div>
  );
};
