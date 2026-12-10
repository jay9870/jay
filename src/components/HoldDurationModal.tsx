import React from 'react';
import { useApp } from '../context/AppContext';

export const HoldDurationModal: React.FC = () => {
  const { holdTarget, closeHoldModal, confirmHold } = useApp();

  if (!holdTarget) return null;

  const durations = ['1 hr', '5 hr', '12 hr', '1 day'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-light-on-surface/40 p-3"
      role="dialog"
      aria-modal="true"
      aria-labelledby="hold-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeHoldModal();
      }}
    >
      <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 id="hold-modal-title" className="font-title text-title-md text-light-on-surface">
              Select Hold Duration
            </h2>
            <p className="font-label text-label-sm text-light-on-surface-variant">
              {holdTarget.stockId} · {holdTarget.title}
            </p>
          </div>
          <button
            type="button"
            onClick={closeHoldModal}
            aria-label="Close hold duration modal"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {durations.map((dur) => (
            <button
              key={dur}
              type="button"
              onClick={() => confirmHold(dur)}
              className="py-2.5 px-3 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-md text-light-on-surface hover:border-light-primary hover:text-light-primary transition-colors duration-state-change"
            >
              {dur}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
