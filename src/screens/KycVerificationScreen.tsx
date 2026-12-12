import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const KycVerificationScreen: React.FC = () => {
  const { goBack, navigateTo, registerKycUser, showToast, t } = useApp();
  const [accountType, setAccountType] = useState<'Customer' | 'Company' | 'Supplier'>('Customer');

  // Customer fields
  const [custName, setCustName] = useState('');
  const [custIdNumber, setCustIdNumber] = useState('');
  const [custCity, setCustCity] = useState('Dubai, UAE');
  const [custEmail, setCustEmail] = useState('');
  const [custPhone, setCustPhone] = useState('');
  const [custIdFile, setCustIdFile] = useState('');
  const [custIdExp, setCustIdExp] = useState('');
  const [custAddrFile, setCustAddrFile] = useState('');
  const [custAddrExp, setCustAddrExp] = useState('');

  // Company fields
  const [compName, setCompName] = useState('');
  const [compLicense, setCompLicense] = useState('');
  const [compCountry, setCompCountry] = useState('Dubai, UAE');
  const [compContact, setCompContact] = useState('');
  const [compPhone, setCompPhone] = useState('');
  const [compEmail, setCompEmail] = useState('');
  const [compAddress, setCompAddress] = useState('');
  const [compLicenseFile, setCompLicenseFile] = useState('');
  const [compLicenseExp, setCompLicenseExp] = useState('');
  const [compSignatoryFile, setCompSignatoryFile] = useState('');
  const [compSignatoryExp, setCompSignatoryExp] = useState('');
  const [compVatFile, setCompVatFile] = useState('');
  const [compVatExp, setCompVatExp] = useState('');

  // Supplier fields
  const [supCompany, setSupCompany] = useState('');
  const [supLicense, setSupLicense] = useState('');
  const [supCity, setSupCity] = useState('Mumbai, India');
  const [supContact, setSupContact] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supCategory, setSupCategory] = useState('Diamonds');
  const [supFeed, setSupFeed] = useState('FTP / SFTP');
  const [supLicenseFile, setSupLicenseFile] = useState('');
  const [supLicenseExp, setSupLicenseExp] = useState('');
  const [supSignatoryFile, setSupSignatoryFile] = useState('');
  const [supSignatoryExp, setSupSignatoryExp] = useState('');
  const [supBankFile, setSupBankFile] = useState('');
  const [supBankExp, setSupBankExp] = useState('');
  const [supKpFile, setSupKpFile] = useState('');
  const [supKpExp, setSupKpExp] = useState('');

  // Login credentials
  const [regUserId, setRegUserId] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [statusError, setStatusError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatusError('');

    if (!regUserId.trim() || regPassword.length < 6) {
      setStatusError('Please enter a User ID and a password (min. 6 characters).');
      return;
    }
    if (regPassword !== regConfirm) {
      setStatusError('Passwords do not match. Please re-enter the same password.');
      return;
    }

    const fullName =
      accountType === 'Customer'
        ? custName.trim()
        : accountType === 'Company'
          ? compContact.trim() || compName.trim()
          : supContact.trim() || supCompany.trim();

    if (!fullName) {
      setStatusError(
        accountType === 'Customer'
          ? 'Please enter your full name.'
          : accountType === 'Company'
            ? 'Please enter the legal company name.'
            : 'Please enter the supplier / company name.'
      );
      return;
    }

    const rawExpiries: Record<string, string> =
      accountType === 'Customer'
        ? { 'Emirates ID / Passport Copy': custIdExp, 'Proof of Address': custAddrExp }
        : accountType === 'Company'
          ? {
              'Trade License / Incorporation': compLicenseExp,
              'Signatory ID / Passport': compSignatoryExp,
              'VAT / Tax Certificate': compVatExp,
            }
          : {
              'Trade License / IEC': supLicenseExp,
              'Signatory ID / Passport': supSignatoryExp,
              'Bank / SWIFT Proof': supBankExp,
              'Kimberley Process / RJC': supKpExp,
            };
    const docExpiries = Object.fromEntries(
      Object.entries(rawExpiries).filter(([, val]) => Boolean(val))
    );

    const rawDocFiles: Record<string, string> =
      accountType === 'Customer'
        ? { 'Emirates ID / Passport Copy': custIdFile, 'Proof of Address': custAddrFile }
        : accountType === 'Company'
          ? {
              'Trade License / Incorporation': compLicenseFile,
              'Signatory ID / Passport': compSignatoryFile,
              'VAT / Tax Certificate': compVatFile,
            }
          : {
              'Trade License / IEC': supLicenseFile,
              'Signatory ID / Passport': supSignatoryFile,
              'Bank / SWIFT Proof': supBankFile,
              'Kimberley Process / RJC': supKpFile,
            };
    const docFiles = Object.fromEntries(
      Object.entries(rawDocFiles).filter(([, val]) => Boolean(val))
    );

    const res = registerKycUser({
      userId: regUserId.trim(),
      password: regPassword,
      accountType,
      fullName,
      companyName:
        accountType === 'Company'
          ? compName.trim()
          : accountType === 'Supplier'
            ? supCompany.trim()
            : undefined,
      email:
        (accountType === 'Supplier'
          ? supEmail.trim()
          : accountType === 'Company'
            ? compEmail.trim()
            : custEmail.trim()) || `${regUserId.trim().toLowerCase()}@trade.ddeal.com`,
      phone:
        (accountType === 'Supplier'
          ? supPhone.trim()
          : accountType === 'Company'
            ? compPhone.trim()
            : custPhone.trim()) || '+971 50 000 0000',
      country:
        accountType === 'Customer'
          ? custCity.trim() || 'Dubai, UAE'
          : accountType === 'Company'
            ? compCountry.trim() || 'Dubai, UAE'
            : supCity.trim() || 'Mumbai, India',
      tradeLicenseNo:
        accountType === 'Customer'
          ? custIdNumber.trim() || undefined
          : accountType === 'Company'
            ? compLicense.trim() || undefined
            : supLicense.trim() || undefined,
      address: accountType === 'Company' ? compAddress.trim() || undefined : undefined,
      stockCategory: accountType === 'Supplier' ? supCategory : undefined,
      feedMethod: accountType === 'Supplier' ? supFeed : undefined,
      docExpiries: Object.keys(docExpiries).length > 0 ? docExpiries : undefined,
      docFiles: Object.keys(docFiles).length > 0 ? docFiles : undefined,
    });

    if (!res.ok) {
      setStatusError(res.error || 'Registration error.');
      return;
    }

    setSubmitted(true);
    showToast('KYC registration submitted for admin approval');
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-12">
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goBack('sign-in')}
            aria-label="Back to Sign In"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <div>
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
              {t('KYC Verification')}
            </h1>
            <span className="font-label text-label-sm text-light-on-surface-variant">
              Diamond Deal LLC Onboarding
            </span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigateTo('contact-us')}
          className="font-label text-label-sm text-light-primary hover:underline"
        >
          Help
        </button>
      </header>

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {submitted ? (
          <section className="rounded-md border border-light-primary bg-light-surface-container-low p-5 flex flex-col gap-3 text-center">
            <span className="material-symbols-outlined text-display-lg text-light-primary mx-auto">
              verified_user
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">
              Application Received — Pending Admin Approval
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              User ID <span className="font-mono font-semibold text-light-on-surface">{regUserId}</span> has
              been created. You can sign in with your password once an admin approves your account.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => navigateTo('sign-in')}
                className="w-full py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
              >
                Return to Sign In
              </button>
            </div>
          </section>
        ) : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-lg">
            <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
              Create your trade account with Diamond Deal LLC. Fields marked{' '}
              <span className="text-light-error font-medium">*</span> are compulsory. You can sign in
              once an admin approves your KYC.
            </p>

            {/* Account Type Tabs: Customer & Company (Buyer Profile), Supplier */}
            <div className="flex flex-col gap-1.5">
              <section
                role="tablist"
                aria-label="KYC application type"
                className="grid grid-cols-3 rounded-md border border-light-outline-variant bg-light-surface-container-low p-1 gap-1"
              >
                {(['Customer', 'Company', 'Supplier'] as const).map((tab) => {
                  const active = accountType === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setAccountType(tab);
                        setStatusError('');
                      }}
                      className={`py-2 rounded font-label text-label-md transition-colors ${
                        active
                          ? 'bg-light-primary text-light-on-primary'
                          : 'text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {t(tab)}
                    </button>
                  );
                })}
              </section>
              <p className="font-body text-label-sm text-light-on-surface-variant px-0.5">
                Customer &amp; Company are under Buyer Profile — both share the same Buyer ID &amp; access all customer trade pages.
              </p>
            </div>

            {/* Customer KYC Panel */}
            {accountType === 'Customer' && (
              <>
                <section
                  aria-label="Customer details"
                  className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3"
                >
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {t('Customer Information')}
                  </h2>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {t('Full Name')} <span className="text-light-error">*</span>
                    </span>
                    <input
                      type="text"
                      required
                      value={custName}
                      onChange={(e) => setCustName(e.target.value)}
                      placeholder="Enter your full name"
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('Emirates ID / Passport')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="text"
                        required
                        value={custIdNumber}
                        onChange={(e) => setCustIdNumber(e.target.value)}
                        placeholder="784-1990-0000000-1"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('City & Country')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="text"
                        required
                        value={custCity}
                        onChange={(e) => setCustCity(e.target.value)}
                        placeholder="Dubai, UAE"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('Phone / WhatsApp')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="tel"
                        required
                        value={custPhone}
                        onChange={(e) => setCustPhone(e.target.value)}
                        placeholder="+971 50 000 0000"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('Email Address')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="email"
                        required
                        value={custEmail}
                        onChange={(e) => setCustEmail(e.target.value)}
                        placeholder="buyer@email.com"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>
                </section>

                <section
                  aria-label="Customer KYC documents"
                  className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title text-title-md text-light-on-surface">
                      {t('Customer Documents')}
                    </h2>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Optional · PDF or JPG
                    </span>
                  </div>
                  {[
                    {
                      label: 'Emirates ID / Passport Copy',
                      file: custIdFile,
                      setFile: setCustIdFile,
                      exp: custIdExp,
                      setExp: setCustIdExp,
                      icon: 'badge',
                      placeholder: 'Tap to upload ID (optional)',
                    },
                    {
                      label: 'Proof of Address',
                      file: custAddrFile,
                      setFile: setCustAddrFile,
                      exp: custAddrExp,
                      setExp: setCustAddrExp,
                      icon: 'home_pin',
                      placeholder: 'Tap to upload address proof (optional)',
                    },
                  ].map((doc) => (
                    <div
                      key={doc.label}
                      className="rounded border border-dashed border-light-outline bg-light-surface-container-low p-3 flex flex-col gap-2"
                    >
                      <label className="flex items-center justify-between gap-2 cursor-pointer">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="material-symbols-outlined text-title-md text-light-primary shrink-0">
                            {doc.icon}
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span className="font-label text-label-md text-light-on-surface truncate">
                              {doc.label}
                            </span>
                            <span className="font-body text-label-sm text-light-on-surface-variant truncate">
                              {doc.file || doc.placeholder}
                            </span>
                          </div>
                        </div>
                        <span className="font-label text-label-sm text-light-primary shrink-0">
                          {t('Upload')}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="sr-only"
                          onChange={(e) =>
                            doc.setFile(e.target.files?.[0]?.name || 'Uploaded_Doc.pdf')
                          }
                        />
                      </label>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/60">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Expiry Date (Optional)
                        </span>
                        <input
                          type="date"
                          value={doc.exp}
                          onChange={(e) => doc.setExp(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface px-2.5 py-1 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </section>
              </>
            )}

            {/* Company KYC Panel */}
            {accountType === 'Company' && (
              <>
                <section
                  aria-label="Company details"
                  className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3"
                >
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {t('Company Information')}
                  </h2>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {t('Company Legal Name')} <span className="text-light-error">*</span>
                    </span>
                    <input
                      type="text"
                      required
                      value={compName}
                      onChange={(e) => setCompName(e.target.value)}
                      placeholder="e.g. Al Noor Jewels Trading LLC"
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('Trade License No.')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="text"
                        required
                        value={compLicense}
                        onChange={(e) => setCompLicense(e.target.value)}
                        placeholder="CN-4920184"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('City & Country')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="text"
                        required
                        value={compCountry}
                        onChange={(e) => setCompCountry(e.target.value)}
                        placeholder="Dubai, UAE"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {t('Authorized Buyer Name')} <span className="text-light-error">*</span>
                    </span>
                    <input
                      type="text"
                      required
                      value={compContact}
                      onChange={(e) => setCompContact(e.target.value)}
                      placeholder="Full name of signatory"
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('Phone / WhatsApp')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="tel"
                        required
                        value={compPhone}
                        onChange={(e) => setCompPhone(e.target.value)}
                        placeholder="+971 50 000 0000"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('Business Email')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="email"
                        required
                        value={compEmail}
                        onChange={(e) => setCompEmail(e.target.value)}
                        placeholder="buyer@company.ae"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Office / Bourse Address
                    </span>
                    <input
                      type="text"
                      value={compAddress}
                      onChange={(e) => setCompAddress(e.target.value)}
                      placeholder="Almas Tower / Gold Souq / BDB"
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>
                </section>

                <section
                  aria-label="Company KYC documents"
                  className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title text-title-md text-light-on-surface">
                      {t('Company Documents')}
                    </h2>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Optional · PDF or JPG
                    </span>
                  </div>
                  {[
                    {
                      label: 'Trade License / Incorporation',
                      file: compLicenseFile,
                      setFile: setCompLicenseFile,
                      exp: compLicenseExp,
                      setExp: setCompLicenseExp,
                      icon: 'upload_file',
                      placeholder: 'Tap to upload document (optional)',
                    },
                    {
                      label: 'Signatory ID / Passport',
                      file: compSignatoryFile,
                      setFile: setCompSignatoryFile,
                      exp: compSignatoryExp,
                      setExp: setCompSignatoryExp,
                      icon: 'badge',
                      placeholder: 'Tap to upload ID (optional)',
                    },
                    {
                      label: 'VAT / Tax Certificate',
                      file: compVatFile,
                      setFile: setCompVatFile,
                      exp: compVatExp,
                      setExp: setCompVatExp,
                      icon: 'receipt_long',
                      placeholder: 'Tap to upload tax certificate (optional)',
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded border border-dashed border-light-outline bg-light-surface-container-low p-3 flex flex-col gap-2"
                    >
                      <label className="flex items-center justify-between gap-2 cursor-pointer">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="material-symbols-outlined text-title-md text-light-primary shrink-0">
                            {item.icon}
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span className="font-label text-label-md text-light-on-surface truncate">
                              {item.label}
                            </span>
                            <span className="font-body text-label-sm text-light-on-surface-variant truncate">
                              {item.file || item.placeholder}
                            </span>
                          </div>
                        </div>
                        <span className="font-label text-label-sm text-light-primary shrink-0">
                          {t('Upload')}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="sr-only"
                          onChange={(e) =>
                            item.setFile(e.target.files?.[0]?.name || 'Uploaded.pdf')
                          }
                        />
                      </label>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/60">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Expiry Date (Optional)
                        </span>
                        <input
                          type="date"
                          value={item.exp}
                          onChange={(e) => item.setExp(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface px-2.5 py-1 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </section>
              </>
            )}

            {/* Supplier KYC Panel */}
            {accountType === 'Supplier' && (
              <>
                <section
                  aria-label="Supplier details"
                  className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3"
                >
                  <h2 className="font-title text-title-md text-light-on-surface">
                    {t('Supplier Information')}
                  </h2>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Supplier / Company Name <span className="text-light-error">*</span>
                    </span>
                    <input
                      type="text"
                      required
                      value={supCompany}
                      onChange={(e) => setSupCompany(e.target.value)}
                      placeholder="e.g. Mehta Sightholders Pvt. Ltd."
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Trade License / GST / IEC <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="text"
                        required
                        value={supLicense}
                        onChange={(e) => setSupLicense(e.target.value)}
                        placeholder="IEC-039402819"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('City & Country')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="text"
                        required
                        value={supCity}
                        onChange={(e) => setSupCity(e.target.value)}
                        placeholder="Mumbai, India"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Authorized Signatory Name <span className="text-light-error">*</span>
                    </span>
                    <input
                      type="text"
                      required
                      value={supContact}
                      onChange={(e) => setSupContact(e.target.value)}
                      placeholder="Full name of signatory"
                      className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('Phone / WhatsApp')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="tel"
                        required
                        value={supPhone}
                        onChange={(e) => setSupPhone(e.target.value)}
                        placeholder="+91 98200 00000"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        {t('Business Email')} <span className="text-light-error">*</span>
                      </span>
                      <input
                        type="email"
                        required
                        value={supEmail}
                        onChange={(e) => setSupEmail(e.target.value)}
                        placeholder="desk@supplier.com"
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Stock Category <span className="text-light-error">*</span>
                      </span>
                      <select
                        value={supCategory}
                        onChange={(e) => setSupCategory(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      >
                        <option value="Diamonds">Diamonds</option>
                        <option value="Colored Gemstones">Colored Gemstones</option>
                        <option value="Jewellery">Jewellery</option>
                        <option value="All Categories">All Categories</option>
                      </select>
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="font-label text-label-sm text-light-on-surface-variant">
                        Feed Method <span className="text-light-error">*</span>
                      </span>
                      <select
                        value={supFeed}
                        onChange={(e) => setSupFeed(e.target.value)}
                        className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                      >
                        <option value="FTP / SFTP">FTP / SFTP</option>
                        <option value="API Feed">API Feed</option>
                        <option value="Manual CSV">Manual CSV</option>
                      </select>
                    </label>
                  </div>
                </section>

                <section
                  aria-label="Supplier KYC documents"
                  className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-title text-title-md text-light-on-surface">
                      {t('Supplier Documents')}
                    </h2>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Optional · PDF or JPG
                    </span>
                  </div>
                  {[
                    {
                      label: 'Trade License / IEC Certificate',
                      file: supLicenseFile,
                      setFile: setSupLicenseFile,
                      exp: supLicenseExp,
                      setExp: setSupLicenseExp,
                      icon: 'upload_file',
                      placeholder: 'Tap to upload document (optional)',
                    },
                    {
                      label: 'Signatory ID / Passport',
                      file: supSignatoryFile,
                      setFile: setSupSignatoryFile,
                      exp: supSignatoryExp,
                      setExp: setSupSignatoryExp,
                      icon: 'badge',
                      placeholder: 'Tap to upload ID (optional)',
                    },
                    {
                      label: 'Bank / SWIFT & Payout Details',
                      file: supBankFile,
                      setFile: setSupBankFile,
                      exp: supBankExp,
                      setExp: setSupBankExp,
                      icon: 'account_balance',
                      placeholder: 'Tap to upload bank proof (optional)',
                    },
                    {
                      label: 'Kimberley Process / RJC Declaration',
                      file: supKpFile,
                      setFile: setSupKpFile,
                      exp: supKpExp,
                      setExp: setSupKpExp,
                      icon: 'verified',
                      placeholder: 'Tap to upload declaration (optional)',
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded border border-dashed border-light-outline bg-light-surface-container-low p-3 flex flex-col gap-2"
                    >
                      <label className="flex items-center justify-between gap-2 cursor-pointer">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="material-symbols-outlined text-title-md text-light-primary shrink-0">
                            {item.icon}
                          </span>
                          <div className="flex flex-col min-w-0">
                            <span className="font-label text-label-md text-light-on-surface truncate">
                              {item.label}
                            </span>
                            <span className="font-body text-label-sm text-light-on-surface-variant truncate">
                              {item.file || item.placeholder}
                            </span>
                          </div>
                        </div>
                        <span className="font-label text-label-sm text-light-primary shrink-0">
                          {t('Upload')}
                        </span>
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="sr-only"
                          onChange={(e) =>
                            item.setFile(e.target.files?.[0]?.name || 'Uploaded.pdf')
                          }
                        />
                      </label>
                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-light-outline-variant/60">
                        <span className="font-label text-label-sm text-light-on-surface-variant">
                          Expiry Date (Optional)
                        </span>
                        <input
                          type="date"
                          value={item.exp}
                          onChange={(e) => item.setExp(e.target.value)}
                          className="rounded border border-light-outline-variant bg-light-surface px-2.5 py-1 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </section>
              </>
            )}

            {/* Create Login Credentials */}
            <section
              aria-label="Create login credentials"
              className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3"
            >
              <h2 className="font-title text-title-md text-light-on-surface">
                Create Login Credentials
              </h2>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  User ID <span className="text-light-error">*</span>
                </span>
                <input
                  type="text"
                  required
                  value={regUserId}
                  onChange={(e) => setRegUserId(e.target.value)}
                  placeholder="Choose your User ID"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Password <span className="text-light-error">*</span>
                  </span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min. 6 chars"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    Confirm Password <span className="text-light-error">*</span>
                  </span>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    placeholder="Re-enter password"
                    className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                  />
                </label>
              </div>
              {statusError && (
                <div
                  role="alert"
                  className="rounded-md border border-light-error bg-light-error-container p-3 flex items-start gap-2"
                >
                  <span className="material-symbols-outlined text-title-md text-light-error shrink-0" aria-hidden="true">
                    error
                  </span>
                  <p className="font-body text-label-sm text-light-on-error-container">
                    {statusError}
                  </p>
                </div>
              )}
              <button
                type="submit"
                className="w-full py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                {t('Submit KYC Application')}
              </button>
            </section>
          </form>
        )}
      </main>
    </div>
  );
};
