import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { getDirectCertPdfUrl, getDirectCertUrl } from '../utils/certUrl';

export const CertPreviewModal: React.FC = () => {
  const { certPreview, setCertPreview } = useApp();

  const directVerifyUrl = useMemo(() => {
    if (!certPreview) return '';
    return getDirectCertUrl(certPreview.lab, certPreview.certNumber, certPreview.certUrl);
  }, [certPreview]);

  const directPdfUrl = useMemo(() => {
    if (!certPreview) return '';
    return getDirectCertPdfUrl({
      lab: certPreview.lab,
      certNumber: certPreview.certNumber,
      stockId: certPreview.stockId,
      title: certPreview.title,
      subtitle: certPreview.details,
      certUrl: certPreview.certUrl,
      specs: [
        ['Laboratory', certPreview.lab],
        ['Report Number', certPreview.certNumber],
        ['Stock ID', certPreview.stockId],
        ['Summary', certPreview.details],
      ],
    });
  }, [certPreview]);

  if (!certPreview) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cert-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCertPreview(null);
      }}
    >
      <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface overflow-hidden flex flex-col">
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-light-outline-variant bg-light-surface-container-low">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
              verified
            </span>
            <div>
              <h2 id="cert-modal-title" className="font-title text-title-md text-light-on-surface">
                {certPreview.lab} Report #{certPreview.certNumber}
              </h2>
              <span className="font-mono text-mono-sm text-light-on-surface-variant">
                Stock ID: {certPreview.stockId}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setCertPreview(null)}
            aria-label="Close certificate preview"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-4 flex flex-col gap-3 bg-light-background">
          <div className="rounded border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between border-b border-light-surface-container pb-2">
              <span className="font-label text-label-sm uppercase tracking-wider text-light-primary">
                Certified Dossier
              </span>
              <span className="px-2 py-0.5 rounded-sm bg-emerald-50 text-emerald-700 border border-emerald-200 font-label text-label-sm">
                Authentic
              </span>
            </div>
            <p className="font-title text-title-md text-light-on-surface">{certPreview.title}</p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant">{certPreview.details}</p>
            <div className="mt-2 pt-2 border-t border-light-surface-container grid grid-cols-2 gap-2 font-mono text-mono-sm">
              <div>
                <span className="block font-label text-label-sm text-light-on-surface-variant">Laboratory</span>
                <span className="text-light-on-surface">{certPreview.lab}</span>
              </div>
              <div>
                <span className="block font-label text-label-sm text-light-on-surface-variant">Report No.</span>
                <span className="text-light-on-surface tabular-nums">{certPreview.certNumber}</span>
              </div>
            </div>
            <div className="mt-2 pt-2 border-t border-light-surface-container flex items-center justify-between gap-2">
              <span className="font-mono text-[11px] text-light-on-surface-variant truncate">
                {directVerifyUrl}
              </span>
              <a
                href={directVerifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 font-label text-label-sm text-light-primary hover:underline"
              >
                Verify Report
              </a>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={directPdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                picture_as_pdf
              </span>
              <span>Open Direct PDF</span>
            </a>
            <button
              type="button"
              onClick={() => setCertPreview(null)}
              className="py-2.5 px-4 rounded border border-light-outline-variant bg-light-surface text-light-on-surface font-label text-label-md hover:bg-light-surface-container-low"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
