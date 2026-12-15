import React, { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  allowDesktopGuide?: boolean;
  label?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  allowDesktopGuide = false,
  label,
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showDesktopGuide, setShowDesktopGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Install DDEAL app"
        title="Install DDEAL App"
        className={
          compact
            ? 'inline-flex items-center gap-1 rounded-full bg-light-primary px-2.5 py-1.5 font-label text-label-sm text-light-on-primary transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
            : 'inline-flex items-center gap-1.5 rounded-lg bg-light-primary px-3 py-1.5 font-label text-label-sm text-light-on-primary transition-colors hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
        }
      >
        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
          install_desktop
        </span>
        <span>{label || 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install DDEAL on iPhone or iPad"
          title="Install on iPhone / iPad"
          className={
            compact
              ? 'inline-flex items-center gap-1 rounded-full border border-light-outline-variant bg-light-surface px-2.5 py-1 font-label text-label-sm text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
              : 'inline-flex items-center gap-1.5 rounded-lg border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-sm text-light-on-surface transition-colors hover:bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary'
          }
        >
          <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
            ios_share
          </span>
          <span>{label || 'Install iOS'}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-lg border border-light-outline-variant bg-light-surface p-5 shadow-xl flex flex-col gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 id="ios-install-title" className="font-title text-title-md text-light-on-surface">
                  Install DDEAL on iPhone / iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <ol className="font-body text-body-md text-light-on-surface-variant flex flex-col gap-2 pl-4 list-decimal">
                <li>
                  Open this page in <strong className="text-light-on-surface">Safari</strong> and tap the{' '}
                  <strong className="text-light-on-surface">Share</strong> button in the toolbar.
                </li>
                <li>
                  Scroll down and tap <strong className="text-light-on-surface">Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong className="text-light-on-surface">Add</strong> to place the DDEAL icon on your Home Screen.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-1 w-full rounded bg-light-primary py-2 font-label text-label-md text-light-on-primary hover:bg-light-primary-container"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  if (allowDesktopGuide) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowDesktopGuide(true)}
          aria-label="Install DDEAL on PC or Mac"
          className={
            compact
              ? 'inline-flex items-center gap-1 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1 font-label text-label-sm text-light-on-surface hover:border-light-primary'
              : 'inline-flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface px-3 py-1.5 font-label text-label-sm text-light-on-surface hover:border-light-primary'
          }
        >
          <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
            desktop_windows
          </span>
          <span>{label || 'Install on PC'}</span>
        </button>

        {showDesktopGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pc-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setShowDesktopGuide(false)}
          >
            <div
              className="w-full max-w-sm rounded-lg border border-light-outline-variant bg-light-surface p-5 shadow-xl flex flex-col gap-3"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 id="pc-install-title" className="font-title text-title-md text-light-on-surface">
                  Install DDEAL on PC
                </h3>
                <button
                  type="button"
                  onClick={() => setShowDesktopGuide(false)}
                  aria-label="Close PC install instructions"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-full text-light-on-surface-variant hover:bg-light-surface-container-low"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>
              <ol className="font-body text-body-md text-light-on-surface-variant flex flex-col gap-2 pl-4 list-decimal">
                <li>
                  Open this app link in <strong className="text-light-on-surface">Chrome</strong> or{' '}
                  <strong className="text-light-on-surface">Edge</strong> on your PC.
                </li>
                <li>
                  Click the <strong className="text-light-on-surface">Install</strong> icon in the address bar (or{' '}
                  <strong className="text-light-on-surface">Menu → Cast, save, and share → Install page as app</strong>).
                </li>
                <li>
                  All inventory, holds, memos, and settings are stored directly inside your PC&apos;s local storage space, with optional file backup on Admin Profile.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowDesktopGuide(false)}
                className="mt-1 w-full rounded bg-light-primary py-2 font-label text-label-md text-light-on-primary hover:bg-light-primary-container"
              >
                Got It
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
