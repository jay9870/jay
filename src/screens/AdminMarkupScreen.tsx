import React from 'react';
import { AdminMarkupManager } from '../components/AdminMarkupManager';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';

export const AdminMarkupScreen: React.FC = () => {
  const { setSelectedMarkupClientId, navigateTo, setChatOpen } = useApp();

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

      {/* Main Content */}
      <main className="flex-1 px-page-margin pt-4">
        <AdminMarkupManager />
      </main>

      <BottomNav variant="4-tab-admin" />
    </div>
  );
};
