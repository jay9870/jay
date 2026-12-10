import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/inventory';
import { LanguageCode } from '../types';
import { AssetImage } from '../components/AssetImage';

export const SignInScreen: React.FC = () => {
  const { signIn, navigateTo, language, setLanguage, t } = useApp();
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotInput, setForgotInput] = useState('');
  const [forgotSent, setForgotSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const res = signIn(userId, password);
    if (!res.ok) {
      setErrorMsg(res.error || 'Unable to sign in.');
    }
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col justify-between px-page-margin py-6">
      <div className="flex flex-col gap-gutter-lg pt-2">
        {/* Language Selector Pill */}
        <div className="flex justify-end">
          <label className="inline-flex items-center gap-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low px-3 py-1 cursor-pointer">
            <span className="material-symbols-outlined text-label-lg text-light-primary" aria-hidden="true">
              language
            </span>
            <span className="sr-only">Select language</span>
            <select
              id="lang-select"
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
          <AssetImage src={ASSETS.logo} alt="DDEAL logo" className="w-24 h-24 object-contain rounded" />
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface tracking-tight">
            DDEAL
          </h1>
          <p className="font-body text-label-md text-light-on-surface-variant">
            Diamond, Gem &amp; Jewellery
          </p>
        </div>

        {/* Single Centered Auth Card */}
        <section
          aria-label="Member Sign In"
          className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-4"
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="login-email"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                <span>User ID</span> <span className="text-light-error">*</span>
              </label>
              <input
                id="login-email"
                type="text"
                value={userId}
                onChange={(e) => setUserId(e.target.value)}
                placeholder="Enter your User ID"
                autoComplete="username"
                required
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2.5 font-body text-label-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
              />
              <p className="font-body text-label-sm text-light-on-surface-variant">
                Sign in with your Buyer or Admin ID — your workspace opens automatically.
              </p>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="login-password"
                className="font-label text-label-sm text-light-on-surface-variant"
              >
                <span>Password</span> <span className="text-light-error">*</span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="login-password"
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
                <p className="font-body text-label-sm text-light-on-error-container">{errorMsg}</p>
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={keepSignedIn}
                  onChange={(e) => setKeepSignedIn(e.target.checked)}
                  className="rounded border-light-outline-variant text-light-primary focus:ring-0"
                />
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Keep signed in
                </span>
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotInput(userId);
                  setForgotSent(false);
                  setShowForgotModal(true);
                }}
                className="font-label text-label-sm text-light-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
            >
              {t('Sign In')}
            </button>

            <div className="grid grid-cols-3 gap-1.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setUserId('AK4092');
                  setPassword('trade2026');
                  setErrorMsg('');
                }}
                className="py-1.5 px-2 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface-variant hover:border-light-primary hover:text-light-primary truncate"
              >
                Buyer (AK4092)
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserId('SUP-MUM-02');
                  setPassword('sup2026');
                  setErrorMsg('');
                }}
                className="py-1.5 px-2 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface-variant hover:border-light-primary hover:text-light-primary truncate"
              >
                Supplier
              </button>
              <button
                type="button"
                onClick={() => {
                  setUserId('admin');
                  setPassword('admin2026');
                  setErrorMsg('');
                }}
                className="py-1.5 px-2 rounded border border-light-outline-variant bg-light-surface-container-low font-label text-label-sm text-light-on-surface-variant hover:border-light-primary hover:text-light-primary truncate"
              >
                Admin Desk
              </button>
            </div>
          </form>
        </section>

        {/* Footer Links */}
        <div className="flex flex-col items-center gap-2 text-center">
          <button
            type="button"
            onClick={() => navigateTo('kyc-verification')}
            className="font-label text-label-sm text-light-primary hover:underline"
          >
            Sign Up
          </button>
          <button
            type="button"
            onClick={() => navigateTo('contact-us')}
            className="font-label text-label-sm text-light-primary hover:underline"
          >
            {t('Contact Us')}
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="pt-6 text-center">
        <p className="font-label text-label-sm text-light-outline">
          Diamond Deal LLC · Deira Gold Souq, Dubai, UAE
        </p>
      </footer>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-on-surface/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="forgot-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowForgotModal(false);
          }}
        >
          <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 id="forgot-title" className="font-title text-title-md text-light-on-surface">
                Reset Trade Password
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
                Password reset instructions have been sent to the registered email for{' '}
                <span className="font-mono">{forgotInput || 'your account'}</span>.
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
                  Enter your User ID or registered email to receive a reset link from Diamond Deal LLC.
                </p>
                <input
                  type="text"
                  required
                  value={forgotInput}
                  onChange={(e) => setForgotInput(e.target.value)}
                  placeholder="User ID or trade email"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Send Reset Link
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
