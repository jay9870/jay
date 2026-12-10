import React from 'react';
import { useApp } from '../context/AppContext';
import { ScreenId } from '../types';

type NavVariant = '5-tab-trade' | '4-tab-inventory' | '4-tab-admin';

interface BottomNavProps {
  variant?: NavVariant;
  searchTarget?: ScreenId;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  variant = '5-tab-trade',
  searchTarget = 'diamond-search-criteria',
}) => {
  const { screen, navigateTo, t, bagIds, watchlistIds, memos, userRole } = useApp();

  const resolvedVariant: NavVariant =
    variant === '4-tab-admin' ||
    (userRole === 'admin' &&
      (variant === '4-tab-inventory' || screen === 'watchlist' || screen === 'memos'))
      ? '4-tab-admin'
      : variant;

  if (resolvedVariant === '4-tab-admin') {
    const activeAdmin =
      screen === 'admin-profile' ||
      screen === 'admin-console' ||
      screen === 'admin-kyc' ||
      screen === 'admin-markup';

    const activeSearch =
      screen === 'diamond-inventory' ||
      screen === 'diamond-detail' ||
      screen === 'gems-inventory' ||
      screen === 'gemstone-detail' ||
      screen === 'jewellery-inventory' ||
      screen === 'jewellery-detail';

    return (
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto bg-light-surface border-t border-light-outline-variant px-2 py-2 grid grid-cols-4 gap-1"
      >
        <button
          type="button"
          onClick={() => navigateTo(searchTarget)}
          aria-current={activeSearch ? 'page' : undefined}
          className={`min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 ${
            activeSearch ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span
            className="material-symbols-outlined text-title-lg"
            style={activeSearch ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            diamond
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">{t('Search')}</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('watchlist')}
          aria-current={screen === 'watchlist' ? 'page' : undefined}
          className={`relative min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 ${
            screen === 'watchlist'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            favorite
          </span>
          {watchlistIds.length > 0 && (
            <span className="absolute top-0.5 right-4 px-1 min-w-4 h-4 rounded-full bg-light-tertiary text-light-on-tertiary font-mono text-[10px] leading-4 text-center tabular-nums">
              {watchlistIds.length}
            </span>
          )}
          <span className="font-label text-label-sm whitespace-nowrap">{t('Watchlist')}</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('memos')}
          aria-current={screen === 'memos' ? 'page' : undefined}
          className={`relative min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 ${
            screen === 'memos'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            assignment
          </span>
          {memos.length > 0 && (
            <span className="absolute top-0.5 right-4 px-1 min-w-4 h-4 rounded-full bg-light-primary text-light-on-primary font-mono text-[10px] leading-4 text-center tabular-nums">
              {memos.length}
            </span>
          )}
          <span className="font-label text-label-sm whitespace-nowrap">{t('Memos')}</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('admin-profile')}
          aria-current={activeAdmin ? 'page' : undefined}
          className={`min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 ${
            activeAdmin
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span
            className="material-symbols-outlined text-title-lg"
            style={activeAdmin ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            admin_panel_settings
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">Admin</span>
        </button>
      </nav>
    );
  }

  if (resolvedVariant === '4-tab-inventory') {
    const activeSearch =
      screen === 'diamond-inventory' ||
      screen === 'diamond-detail' ||
      screen === 'gems-inventory' ||
      screen === 'gemstone-detail' ||
      screen === 'jewellery-inventory' ||
      screen === 'jewellery-detail';

    return (
      <nav
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto bg-light-surface border-t border-light-outline-variant px-page-margin py-2 grid grid-cols-4 gap-gutter-xs"
      >
        <button
          type="button"
          onClick={() => navigateTo(searchTarget)}
          aria-current={activeSearch ? 'page' : undefined}
          className={`min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 ${
            activeSearch ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span
            className="material-symbols-outlined text-title-lg"
            style={activeSearch ? { fontVariationSettings: "'FILL' 1" } : undefined}
            aria-hidden="true"
          >
            diamond
          </span>
          <span className="font-label text-label-sm whitespace-nowrap">{t('Search')}</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('watchlist')}
          aria-current={screen === 'watchlist' ? 'page' : undefined}
          className={`relative min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 ${
            screen === 'watchlist'
              ? 'text-light-primary'
              : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            favorite
          </span>
          {watchlistIds.length > 0 && (
            <span className="absolute top-0.5 right-4 px-1 min-w-4 h-4 rounded-full bg-light-tertiary text-light-on-tertiary font-mono text-[10px] leading-4 text-center tabular-nums">
              {watchlistIds.length}
            </span>
          )}
          <span className="font-label text-label-sm whitespace-nowrap">{t('Watchlist')}</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('memos')}
          aria-current={screen === 'memos' ? 'page' : undefined}
          className={`relative min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 ${
            screen === 'memos' ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            assignment
          </span>
          {memos.length > 0 && (
            <span className="absolute top-0.5 right-4 px-1 min-w-4 h-4 rounded-full bg-light-primary text-light-on-primary font-mono text-[10px] leading-4 text-center tabular-nums">
              {memos.length}
            </span>
          )}
          <span className="font-label text-label-sm whitespace-nowrap">{t('Memos')}</span>
        </button>

        <button
          type="button"
          onClick={() => navigateTo('bag')}
          aria-current={screen === 'bag' ? 'page' : undefined}
          className={`relative min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 ${
            screen === 'bag' ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            shopping_bag
          </span>
          {bagIds.length > 0 && (
            <span className="absolute top-0.5 right-4 px-1 min-w-4 h-4 rounded-full bg-light-primary text-light-on-primary font-mono text-[10px] leading-4 text-center tabular-nums">
              {bagIds.length}
            </span>
          )}
          <span className="font-label text-label-sm whitespace-nowrap">{t('Bag')}</span>
        </button>
      </nav>
    );
  }

  const tabs: Array<{ id: ScreenId; label: string; icon: string; badge?: number; activeMatch: ScreenId[] }> = [
    {
      id: 'diamond-search-criteria',
      label: t('Diamond'),
      icon: 'diamond',
      activeMatch: ['diamond-search-criteria', 'diamond-inventory', 'diamond-detail'],
    },
    {
      id: 'gems-search-criteria',
      label: t('Gems'),
      icon: 'hexagon',
      activeMatch: ['gems-search-criteria', 'gems-inventory', 'gemstone-detail'],
    },
    {
      id: 'jewellery-search-criteria',
      label: t('Jewellery'),
      icon: 'checkroom',
      activeMatch: ['jewellery-search-criteria', 'jewellery-inventory', 'jewellery-detail'],
    },
    {
      id: 'memos',
      label: t('Memos'),
      icon: 'assignment',
      badge: memos.length,
      activeMatch: ['memos'],
    },
    userRole === 'admin'
      ? {
          id: 'admin-profile',
          label: 'Admin',
          icon: 'admin_panel_settings',
          activeMatch: ['admin-profile', 'admin-console', 'admin-kyc', 'admin-markup'],
        }
      : {
          id: 'bag',
          label: t('Bag'),
          icon: 'shopping_bag',
          badge: bagIds.length,
          activeMatch: ['bag'],
        },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-30 max-w-md mx-auto bg-light-surface border-t border-light-outline-variant px-2 py-2 grid grid-cols-5 gap-1"
    >
      {tabs.map((tab) => {
        const isActive = tab.activeMatch.includes(screen);
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => navigateTo(tab.id)}
            aria-current={isActive ? 'page' : undefined}
            className={`relative min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 ${
              isActive ? 'text-light-primary' : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span
              className="material-symbols-outlined text-title-lg"
              style={isActive ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              {tab.icon}
            </span>
            {tab.badge && tab.badge > 0 ? (
              <span className="absolute top-0.5 right-3 px-1 min-w-4 h-4 rounded-full bg-light-primary text-light-on-primary font-mono text-[10px] leading-4 text-center tabular-nums">
                {tab.badge}
              </span>
            ) : null}
            <span className="font-label text-label-sm whitespace-nowrap">{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
};
