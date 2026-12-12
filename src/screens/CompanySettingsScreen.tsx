import React, { useEffect, useState } from 'react';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';

const COMPANY_DOC_TYPES = ['Trade License', 'GST / Tax', 'PAN / ID', 'Vault ID'] as const;
const INDIVIDUAL_DOC_TYPES = ['Emirates ID / Passport', 'Proof of Address'] as const;

export const CompanySettingsScreen: React.FC = () => {
  const {
    profile,
    updateProfile,
    kycDocs,
    addKycDoc,
    renewKycDoc,
    goBack,
    setChatOpen,
    navigateTo,
    showToast,
    t,
  } = useApp();
  const isIndividual = profile.accountType === 'Customer';
  const docTypes = isIndividual ? INDIVIDUAL_DOC_TYPES : COMPANY_DOC_TYPES;
  const [selectedDocType, setSelectedDocType] = useState<string>(docTypes[0]);
  const [customTitle, setCustomTitle] = useState('');

  const [editingInfo, setEditingInfo] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftCompanyName, setDraftCompanyName] = useState(profile.companyName || '');
  const [draftIdNumber, setDraftIdNumber] = useState(profile.idNumber || '');
  const [draftCityCountry, setDraftCityCountry] = useState(profile.cityCountry || profile.hubs || '');
  const [draftHubs, setDraftHubs] = useState(profile.hubs || '');
  const [draftPhone, setDraftPhone] = useState(profile.phone);
  const [draftEmail, setDraftEmail] = useState(profile.email);
  const [draftGst, setDraftGst] = useState(profile.gst || '');
  const [draftPan, setDraftPan] = useState(profile.pan || '');
  const [draftAddress, setDraftAddress] = useState(profile.bourseAddress || '');

  useEffect(() => {
    setSelectedDocType(isIndividual ? INDIVIDUAL_DOC_TYPES[0] : COMPANY_DOC_TYPES[0]);
  }, [isIndividual]);

  const startEditingInfo = () => {
    setDraftName(profile.name);
    setDraftCompanyName(profile.companyName || '');
    setDraftIdNumber(profile.idNumber || '');
    setDraftCityCountry(profile.cityCountry || profile.hubs || '');
    setDraftHubs(profile.hubs || '');
    setDraftPhone(profile.phone);
    setDraftEmail(profile.email);
    setDraftGst(profile.gst || '');
    setDraftPan(profile.pan || '');
    setDraftAddress(profile.bourseAddress || '');
    setEditingInfo(true);
  };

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
            {isIndividual ? t('KYC Documents') : t('Company Settings')}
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
        {/* Identity / Entity Card */}
        <section
          aria-label={isIndividual ? 'Customer information' : 'Company details'}
          className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">
              {isIndividual ? t('Customer Information') : t('Registered Entity')}
            </h2>
            {!editingInfo && (
              <button
                type="button"
                onClick={startEditingInfo}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-primary hover:border-light-primary"
              >
                <span className="material-symbols-outlined text-label-md" aria-hidden="true">
                  edit
                </span>
                <span>Edit Details</span>
              </button>
            )}
          </div>

          {editingInfo ? (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (isIndividual) {
                  updateProfile({
                    name: draftName.trim() || profile.name,
                    idNumber: draftIdNumber.trim(),
                    cityCountry: draftCityCountry.trim(),
                    hubs: draftCityCountry.trim() || profile.hubs,
                    phone: draftPhone.trim(),
                    email: draftEmail.trim() || profile.email,
                    bourseAddress: draftAddress.trim(),
                  });
                  showToast('Personal details updated');
                } else {
                  updateProfile({
                    name: draftName.trim() || profile.name,
                    companyName: draftCompanyName.trim() || profile.companyName,
                    hubs: draftHubs.trim(),
                    cityCountry: draftHubs.trim() || profile.cityCountry,
                    gst: draftGst.trim(),
                    pan: draftPan.trim(),
                    phone: draftPhone.trim(),
                    email: draftEmail.trim() || profile.email,
                    bourseAddress: draftAddress.trim(),
                  });
                  showToast('Company & personal details updated');
                }
                setEditingInfo(false);
              }}
              className="flex flex-col gap-2.5 pt-1"
            >
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {isIndividual ? t('Full Name') : 'Signatory / Full Name'}
                </span>
                <input
                  type="text"
                  required
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                />
              </label>

              {!isIndividual && (
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">Company Name</span>
                  <input
                    type="text"
                    value={draftCompanyName}
                    onChange={(e) => setDraftCompanyName(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {t('Phone / WhatsApp')}
                  </span>
                  <input
                    type="text"
                    value={draftPhone}
                    onChange={(e) => setDraftPhone(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {t('Email Address')}
                  </span>
                  <input
                    type="email"
                    required
                    value={draftEmail}
                    onChange={(e) => setDraftEmail(e.target.value)}
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                  />
                </label>
              </div>

              {isIndividual ? (
                <>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {t('Emirates ID / Passport')}
                    </span>
                    <input
                      type="text"
                      value={draftIdNumber}
                      onChange={(e) => setDraftIdNumber(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {t('City & Country')}
                    </span>
                    <input
                      type="text"
                      value={draftCityCountry}
                      onChange={(e) => setDraftCityCountry(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Delivery Address
                    </span>
                    <textarea
                      rows={2}
                      value={draftAddress}
                      onChange={(e) => setDraftAddress(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Primary Hub</span>
                    <input
                      type="text"
                      value={draftHubs}
                      onChange={(e) => setDraftHubs(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">Trade / GST</span>
                      <input
                        type="text"
                        value={draftGst}
                        onChange={(e) => setDraftGst(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">PAN</span>
                      <input
                        type="text"
                        value={draftPan}
                        onChange={(e) => setDraftPan(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">Vault Office</span>
                    <textarea
                      rows={2}
                      value={draftAddress}
                      onChange={(e) => setDraftAddress(e.target.value)}
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md"
                    />
                  </label>
                </>
              )}

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="submit"
                  className="py-2 rounded bg-light-primary text-light-on-primary font-label text-label-sm"
                >
                  Save Details
                </button>
                <button
                  type="button"
                  onClick={() => setEditingInfo(false)}
                  className="py-2 rounded border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <dl className="grid grid-cols-1 gap-2 text-label-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="font-label text-label-sm text-light-on-surface-variant">
                  {isIndividual ? 'Customer ID' : 'Buyer / Customer ID'}
                </dt>
                <dd className="font-mono text-mono-sm text-light-primary tabular-nums">{profile.tradeId}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="font-label text-label-sm text-light-on-surface-variant">Profile</dt>
                <dd className="font-label text-label-sm text-light-on-surface">
                  {isIndividual ? 'Individual Buyer' : `Buyer (${profile.accountType || 'Company'})`}
                </dd>
              </div>
              {isIndividual ? (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      {t('Full Name')}
                    </dt>
                    <dd className="font-body text-label-sm text-light-on-surface text-right">{profile.name}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      {t('Emirates ID / Passport')}
                    </dt>
                    <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">
                      {profile.idNumber || '—'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      {t('City & Country')}
                    </dt>
                    <dd className="font-body text-label-sm text-light-on-surface text-right">
                      {profile.cityCountry || profile.hubs}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      {t('Phone / WhatsApp')}
                    </dt>
                    <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">{profile.phone}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      {t('Email Address')}
                    </dt>
                    <dd className="font-body text-label-sm text-light-on-surface text-right">{profile.email}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">
                      Delivery Address
                    </dt>
                    <dd className="font-body text-label-sm text-light-on-surface text-right">
                      {profile.bourseAddress || profile.cityCountry || '—'}
                    </dd>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">Signatory Name</dt>
                    <dd className="font-body text-label-sm text-light-on-surface text-right">{profile.name}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">Company</dt>
                    <dd className="font-body text-label-sm text-light-on-surface text-right">
                      {profile.companyName}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">Primary Hub</dt>
                    <dd className="font-body text-label-sm text-light-on-surface text-right">{profile.hubs || '—'}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">Phone</dt>
                    <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">{profile.phone}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">Email</dt>
                    <dd className="font-body text-label-sm text-light-on-surface text-right">{profile.email}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">Trade / GST</dt>
                    <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">{profile.gst || '—'}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">PAN</dt>
                    <dd className="font-mono text-mono-sm text-light-on-surface tabular-nums">{profile.pan || '—'}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="font-label text-label-sm text-light-on-surface-variant">Vault Office</dt>
                    <dd className="font-body text-label-sm text-light-on-surface text-right">
                      {profile.bourseAddress}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          )}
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
              ? `Admin Reminder sent to ${isIndividual ? profile.name : profile.companyName} (email & WhatsApp) for expired ${expiredDoc.title}.`
              : expiredDoc
                ? `Admin Reminder: ${expiredDoc.title} expired on ${expiredDoc.expiryDate || '15 Nov 2026'}. Upload renewed document or send reminder.`
                : isIndividual
                  ? 'All individual buyer KYC documents are active and verified.'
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
                showToast(isIndividual ? 'Buyer KYC renewal reminder sent' : 'Company KYC renewal reminder sent');
              }}
              className={`py-2 px-3 rounded border font-label text-label-sm transition-colors ${
                reminderSent
                  ? 'border-light-outline-variant bg-light-surface-container-low text-light-on-surface-variant'
                  : 'border-light-tertiary text-light-tertiary hover:bg-light-tertiary-container/20'
              }`}
            >
              {reminderSent ? 'Reminder Sent' : isIndividual ? 'Remind Buyer' : 'Remind Company'}
            </button>
          </div>
        </section>

        {/* KYC Documents Upload & List */}
        <section
          aria-label="KYC and trade documents"
          className="rounded-md border border-light-outline-variant bg-light-surface p-card-padding flex flex-col gap-gutter-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-title text-title-md text-light-on-surface">
              {isIndividual ? t('Customer Documents') : t('KYC Documents')}
            </h2>
            <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm tabular-nums">
              {verifiedCount} Verified
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            {docTypes.map((type) => {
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
              {isIndividual
                ? 'Need to update your Emirates ID, passport, or proof of address?'
                : 'Need to update credit line or add vault signatory?'}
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
