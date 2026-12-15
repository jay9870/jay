import React from 'react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/inventory';
import { AssetImage } from './AssetImage';
import { PWAInstallButton } from './PWAInstallButton';

interface AppHeaderProps {
  subtitle?: string;
  showProfileButton?: boolean;
  showSettingsButton?: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  subtitle,
  showProfileButton = true,
  showSettingsButton = false,
}) => {
  const { navigateTo, setChatOpen, userRole } = useApp();

  return (
    <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin pt-3 pb-3 flex items-center justify-between gap-gutter-sm">
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={() => navigateTo('diamond-search-criteria')}
          className="flex items-center gap-2 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
        >
          <AssetImage src={ASSETS.logo} alt="DDEAL logo" className="w-8 h-8 object-contain shrink-0" />
          <div className="flex flex-col min-w-0">
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight truncate">
              DDEAL
            </h1>
            {subtitle && (
              <span className="font-label text-label-sm text-light-on-surface-variant truncate">
                {subtitle}
              </span>
            )}
          </div>
        </button>
      </div>
      <div className="flex items-center gap-gutter-sm shrink-0">
        <PWAInstallButton compact allowDesktopGuide />
        <button
          type="button"
          onClick={() => setChatOpen(true)}
          aria-label="Live chat to admin"
          title="Live Chat to Admin"
          className="relative inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
        >
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            support_agent
          </span>
          <span
            className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-light-primary ring-2 ring-light-surface"
            aria-hidden="true"
          />
        </button>
        {showSettingsButton && (
          <button
            type="button"
            onClick={() => navigateTo('company-settings')}
            aria-label="Company settings"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              settings
            </span>
          </button>
        )}
        {showProfileButton && (
          <button
            type="button"
            onClick={() => navigateTo(userRole === 'admin' ? 'admin-profile' : 'customer-profile')}
            aria-label="Open customer profile"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              person
            </span>
          </button>
        )}
      </div>
    </header>
  );
};
