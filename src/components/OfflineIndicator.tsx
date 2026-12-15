import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full bg-light-tertiary px-3.5 py-1.5 font-label text-label-sm text-light-on-tertiary shadow-lg whitespace-nowrap"
    >
      <span className="h-2 w-2 rounded-full bg-light-on-tertiary animate-pulse" aria-hidden="true" />
      <span>Offline Mode — Cached inventory &amp; saved data active</span>
    </div>
  );
};
