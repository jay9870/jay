import React, { useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';

const DOC_TYPES = ['Trade License', 'GST / Tax', 'PAN / ID', 'Vault ID'] as const;

export const CompanySettingsScreen: React.FC = () => {
  const { profile, kycDocs, addKycDoc, renewKycDoc, goBack, setChatOpen, navigateTo, showToast, t } = useApp();
  const [selectedDocType, setSelectedDocType] = useState<string>('Trade License');
  const [customTitle, setCustomTitle] = useState('');

  const verifiedCount = kycDocs.filter((d) => d.status === 'Verified').length;
  const expiredDoc = kycDocs.find((d) => d.expiryStatus === 'Expired');
  const expiredCount = kycDocs.filter((d) => d.expiryStatus === 'Expired').length;
  const [reminderSent, setReminderSent] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    addKycDoc({
      type: selectedDocType,
      title: customTitle.trim() || `${selectedDocType} Document`,
      fileName: file.name,
    });
    setCustomTitle('');
    e.target.value = '';
  };

  const handleRenewKycUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const targetDocId = expiredDoc?.id || kycDocs[0]?.id;
    if (targetDocId) {
      renewKycDoc(targetDocId, file.name);
      setReminderSent(false);
    }
    e.target.value = '';
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin pt-3 pb-3 flex items-center justify-between gap-gutter-sm">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => goBack('customer-profile')}
            aria-label="Back to Customer Profile"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low shrink-0"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight truncate">
            {t('Company Settings')}
          </h1>
        </div>
        <span
          className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-label-sm ${
            expiredCount > 0
              ? 'bg-light-error-container text-light-on-error-container'
              : 'bg-light-secondary-container text-light-on-secondary-container'
          }`}
        >
          {expiredCount > 0 ? 'KYC Expired' : 'KYC Verified'}
        </span>
      </header>

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {/* Registered Entity Card */}
        <section
          aria-label="Company details"
          className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
        >
          <h2 className="font-title text-title-md text-light-on-surface">{t('Registered Entity')}</h2>
          <dl className="grid grid-cols-1 gap-2 text-label-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Buyer / Customer ID</dt>
              <dd className="font-mono text-mono-sm text-light-primary tabular-nums">{profile.tradeId}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Profile</dt>
              <dd className="font-label text-label-sm text-light-on-surface">
                Buyer ({profile.accountType || 'Company'})
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Company</dt>
              <dd className="font-body text-label-sm text-light-on-surface text-right">{profile.companyName}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Trade / GST</dt>
              <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">{profile.gst}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">PAN</dt>
              <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">{profile.pan}</dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="font-label text-label-sm text-light-on-surface-variant">Vault Office</dt>
              <dd className="font-body text-label-sm text-light-on-surface text-right">{profile.bourseAddress}</dd>
            </div>
          </dl>
        </section>

        {/* KYC Expiry & Admin Reminder */}
        <section
          aria-label="KYC expiry and admin reminder"
          className={`rounded-md border bg-light-surface p-card-padding flex flex-col gap-gutter-sm ${
            expiredCount > 0 ? 'border-light-tertiary' : 'border-light-outline-variant'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="material-symbols-outlined text-title-md text-light-tertiary shrink-0" aria-hidden="true">
                notification_important
              </span>
              <h2 className="font-title text-title-md text-light-on-surface truncate">
                KYC Expiry &amp; Admin Reminder
              </h2>
            </div>
            <span
              className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-label-sm tabular-nums ${
                expiredCount > 0
                  ? 'bg-light-error-container text-light-error'
                  : 'bg-light-secondary-container text-light-on-secondary-container'
              }`}
            >
              {expiredCount > 0 ? `${expiredCount} Expired` : 'All Valid'}
            </span>
          </div>

          <p className="font-body text-label-sm text-light-on-surface-variant">
            {reminderSent && expiredDoc
              ? `Admin Reminder sent to ${profile.companyName} (email & WhatsApp) for expired ${expiredDoc.title}.`
              : expiredDoc
                ? `Admin Reminder: ${expiredDoc.title} expired on ${expiredDoc.expiryDate || '15 Nov 2026'}. Upload renewed document or send reminder.`
                : 'All company KYC documents are active and verified.'}
          </p>

          <div className="flex flex-col divide-y divide-light-surface-container">
            {kycDocs.slice(0, 3).map((doc) => (
              <div key={doc.id} className="py-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-body text-label-sm text-light-on-surface truncate">{doc.title}</p>
                  <p className="font-mono text-[11px] text-light-on-surface-variant tabular-nums">
                    Exp: {doc.expiryDate || '30 Jun 2027'}
                  </p>
                </div>
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-sm font-label text-[11px] ${
                    doc.expiryStatus === 'Expired'
                      ? 'bg-light-error-container text-light-error'
                      : doc.expiryStatus === 'Expiring Soon'
                        ? 'bg-light-tertiary-container text-light-on-tertiary-container'
                        : 'bg-light-secondary-container text-light-on-secondary-container'
                  }`}
                >
                  {doc.expiryStatus || 'Valid'}
                </span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <label className="py-2 px-3 rounded bg-light-primary text-light-on-primary font-label text-label-sm text-center cursor-pointer hover:opacity-95 transition-opacity">
              Upload Renewed Doc
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={handleRenewKycUpload}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() => {
                setReminderSent(true);
                showToast('Company KYC renewal reminder sent');
              }}
              className={`py-2 px-3 rounded border font-label text-label-sm transition-colors ${
                reminderSent
                  ? 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                  : 'border-light-tertiary text-light-tertiary hover:bg-light-tertiary-container/20'
              }`}
            >
              {reminderSent ? 'Reminder Sent' : 'Remind Company'}
            </button>
          </div>
        </section>

        {/* KYC Documents Upload & List */}
        <section
          aria-label="KYC and trade documents"
          className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">{t('KYC Documents')}</h2>
            <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums">
              {verifiedCount} Verified
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            {DOC_TYPES.map((type) => {
              const active = selectedDocType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedDocType(type)}
                  className={`px-2.5 py-1 rounded-full border font-label text-label-sm transition-colors ${
                    active
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>

          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder={`Optional title for ${selectedDocType}...`}
            aria-label="Document title"
            className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md text-light-on-surface placeholder:text-light-outline focus:border-light-primary focus:outline-none"
          />

          <label
            htmlFor="kyc-doc-upload-input"
            className="rounded border border-dashed border-light-outline bg-light-surface-container-low p-4 flex flex-col items-center justify-center gap-1 text-center cursor-pointer hover:border-light-primary transition-colors"
          >
            <span className="material-symbols-outlined text-title-lg text-light-primary" aria-hidden="true">
              upload_file
            </span>
            <span className="font-label text-label-md text-light-on-surface">
              Tap to upload {selectedDocType}
            </span>
            <span className="font-body text-label-sm text-light-on-surface-variant">
              PDF, JPG, or PNG · Max 10 MB
            </span>
            <input
              id="kyc-doc-upload-input"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={handleFileUpload}
              className="sr-only"
            />
          </label>

          <div className="flex flex-col divide-y divide-light-surface-container">
            {kycDocs.map((doc) => (
              <div key={doc.id} className="py-2.5 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-title-md text-light-primary shrink-0" aria-hidden="true">
                    description
                  </span>
                  <div className="min-w-0 flex flex-col">
                    <span className="font-body text-label-sm text-light-on-surface truncate">
                      {doc.type} · {doc.fileName}
                    </span>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {doc.title} · {doc.uploadedAt}
                      {doc.expiryDate ? ` · Exp: ${doc.expiryDate}` : ''}
                    </span>
                  </div>
                </div>
                <span
                  className={`shrink-0 font-label text-label-sm ${
                    doc.status === 'Verified' ? 'text-light-primary' : 'text-light-tertiary'
                  }`}
                >
                  {doc.status}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Compliance Support */}
        <section className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex items-center justify-between gap-2">
          <div>
            <p className="font-title text-title-md text-light-on-surface">Compliance Desk</p>
            <p className="font-body text-label-sm text-light-on-surface-variant">
              Need to update credit line or add vault signatory?
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setChatOpen(true)}
              className="px-3 py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
            >
              Chat Desk
            </button>
            <button
              type="button"
              onClick={() => navigateTo('contact-us')}
              className="px-3 py-2 rounded border border-light-outline-variant font-label text-label-sm text-light-on-surface"
            >
              Contact
            </button>
          </div>
        </section>
      </main>

      <BottomNav variant="5-tab-trade" />
    </div>
  );
};
