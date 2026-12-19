import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/inventory';
import { LanguageCode } from '../types';
import { AssetImage } from '../components/AssetImage';
import { getCustomerAppUrl } from '../config/portalConfig';

export const PortalSignInScreen: React.FC = () => {
  const { signIn, language, setLanguage, t } = useApp();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotInput, setForgotInput] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const customerUrl = getCustomerAppUrl();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const res = signIn(userId, password);
    if (!res.ok) {
      setErrorMsg(res.error || 'Unable to sign in.');
    }
  };

  return (
    <div className="min-h-screen w-full bg-light-surface-container-low flex flex-col justify-between px-4 py-8">
      <div className="w-full max-w-md mx-auto flex flex-col gap-6 pt-2">
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded border border-light-outline-variant bg-light-surface px-2.5 py-1 font-label text-label-sm text-light-primary">
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              admin_panel_settings
            </span>
            <span>Admin &amp; Supplier Portal</span>
          </span>
          <label className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface px-3 py-1 cursor-pointer">
            <span className="material-symbols-outlined text-label-lg text-light-primary" aria-hidden="true">
              language
            </span>
            <span className="sr-only">Select language</span>
            <select
              id="portal-lang-select"
              aria-label="Select language"
              value={language}
              onChange={(e) => setLanguage(e.target.value as LanguageCode)}
              className="border-0 bg-transparent p-0 pr-1 font-label text-label-sm text-light-on-surface focus:outline-none cursor-pointer"
            >
              <option value="en">English</option>
              <option value="ar">العربية</option>
              <option value="hi">हिन्दी</option>
              <option value="zh">中文</option>
            </select>
          </label>
        </div>

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center gap-2">
          <AssetImage src={ASSETS.logo} alt="DDEAL logo" className="w-20 h-20 object-contain rounded" />
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight">
            DDEAL Operations Portal
          </h1>
          <p className="font-body text-label-md text-light-on-surface-variant">
            Dedicated web desk for Trade Admins &amp; Suppliers
          </p>
        </div>

        {/* Portal Auth Card */}
        <section
          aria-label="Admin and Supplier Sign In"
          className="rounded-md border border-light-outline-variant bg-light-surface p-5 flex flex-col gap-4"
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="portal-login-id"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                <span>Admin / Supplier User ID</span> <span className="text-light-error">*</span>
              </label>
              <input
                id="portal-login-id"
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter Admin or Supplier ID"
                autoComplete="username"
                required
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-label-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="portal-login-password"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                <span>Password</span> <span className="text-light-error">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="portal-login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full rounded border border-light-outline-variant bg-light-surface-container-low pl-3 pr-10 py-2.5 font-body text-label-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 inline-flex items-center justify-center text-light-on-surface-variant hover:text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {showPassword ? 'visibility_off' : 'visibility'}
                  </span>
                </button>
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="rounded border border-light-error bg-light-error-container px-3 py-2 flex items-start gap-2"
              >
                <span className="material-symbols-outlined text-title-md text-light-error shrink-0" aria-hidden="true">
                  error
                </span>
                <div className="flex flex-col gap-1">
                  <p className="font-body text-label-sm text-light-on-error-container">{errorMsg}</p>
                  {errorMsg.toLowerCase().includes('buyer app') && (
                    <a
                      href={customerUrl}
                      className="font-label text-label-sm text-light-primary underline w-fit"
                    >
                      Open Buyer Application
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <span className="font-body text-label-sm text-light-on-surface-variant">
                PC Space &amp; live control inside Admin Desk
              </span>
              <button
                type="button"
                onClick={() => {
                  setForgotInput(userId);
                  setForgotSent(false);
                  setShowForgotModal(true);
                }}
                className="font-label text-label-sm text-light-primary hover:underline shrink-0"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
            >
              {t('Sign In')} to Portal
            </button>
          </form>
        </section>

        {/* Link back to Buyer App */}
        <div className="flex flex-col items-center gap-2 text-center">
          <a
            href={customerUrl}
            className="inline-flex items-center gap-1 font-label text-label-sm text-light-primary hover:underline"
          >
            <span>Open Buyer / Customer Application</span>
            <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
              open_in_new
            </span>
          </a>
        </div>
      </div>

      <footer className="pt-8 text-center">
        <p className="font-label text-label-sm text-light-outline">
          Diamond Deal LLC · Deira Gold Souq, Dubai, UAE
        </p>
      </footer>

      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="portal-forgot-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowForgotModal(false);
          }}
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 id="portal-forgot-title" className="font-title text-title-md text-light-on-surface">
                Reset Portal Password
              </h3>
              <button
                type="button"
                onClick={() => setShowForgotModal(false)}
                aria-label="Close modal"
                className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant text-light-on-surface"
              >
                <span className="material-symbols-outlined text-title-md">close</span>
              </button>
            </div>
            {forgotSent ? (
              <div className="rounded border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 font-body text-body-md">
                Password reset request logged for{' '}
                <span className="font-mono">{forgotInput || 'your account'}</span>. Please contact the Super Admin if you need immediate access.
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setForgotSent(true);
                }}
                className="flex flex-col gap-3"
              >
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Enter your Admin or Supplier User ID to request a password reset.
                </p>
                <input
                  type="text"
                  required
                  value={forgotInput}
                  onChange={(e) => setForgotInput(e.target.value)}
                  placeholder="Admin or Supplier ID"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Request Reset
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
