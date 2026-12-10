import React, { useState } from 'react';
import { AssetImage } from '../components/AssetImage';
import { BottomNav } from '../components/BottomNav';
import { useApp } from '../context/AppContext';
import { ASSETS } from '../data/inventory';

export const ContactUsScreen: React.FC = () => {
  const { goBack, userRole, showToast, t } = useApp();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [subject, setSubject] = useState('Stone Sourcing & Availability');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contact.trim() || !message.trim()) return;
    setSent(true);
    showToast('Inquiry dispatched to Diamond Deal LLC desk');
  };

  return (
    <div className="min-h-screen w-full max-w-md mx-auto bg-light-background flex flex-col pb-24">
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant px-page-margin py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goBack(userRole ? 'customer-profile' : 'sign-in')}
            aria-label="Go back"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container-low"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-headline text-headline-lg-mobile text-light-on-surface">
            {t('Contact Us')}
          </h1>
        </div>
        <span className="px-2 py-0.5 rounded-sm bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm">
          Trade Desk
        </span>
      </header>

      <main className="flex-1 px-page-margin pt-4 flex flex-col gap-gutter-lg">
        {/* Company Identity */}
        <section
          aria-label="Company details"
          className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex items-center gap-3"
        >
          <AssetImage
            src={ASSETS.logo}
            alt="Diamond Deal LLC"
            className="w-11 h-11 object-contain shrink-0"
          />
          <div className="flex flex-col gap-0.5 min-w-0">
            <h2 className="font-headline text-title-md text-light-on-surface">
              Diamond Deal LLC
            </h2>
            <p className="font-label text-label-sm text-light-primary">
              {t('Diamond, Gem & Jewellery')}
            </p>
          </div>
        </section>

        {/* Office Info Card */}
        <section
          aria-label="Office location and phone"
          className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3"
        >
          <h3 className="font-title text-title-md text-light-on-surface">
            {t('Office & Trading Desk')}
          </h3>
          <div className="flex flex-col gap-3 pt-1">
            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-title-md text-light-primary mt-0.5 shrink-0">
                location_on
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t('Location Address')}
                </span>
                <p className="font-body text-body-md text-light-on-surface">
                  103 Hind Plaza 4B, Gold Souq, Deira, Dubai, UAE
                </p>
              </div>
            </div>

            <div className="h-px bg-light-surface-container" />

            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-title-md text-light-primary mt-0.5 shrink-0">
                call
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t('Phone Number')}
                </span>
                <a
                  href="tel:+97142291127"
                  className="font-mono text-mono-md text-light-on-surface tabular-nums hover:text-light-primary transition-colors"
                >
                  +971 4 2291127
                </a>
              </div>
            </div>

            <div className="h-px bg-light-surface-container" />

            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-title-md text-light-primary mt-0.5 shrink-0">
                mail
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t('Email')}
                </span>
                <a
                  href="mailto:sales.ddeal@gmail.com"
                  className="font-mono text-mono-sm text-light-on-surface hover:text-light-primary transition-colors"
                >
                  sales.ddeal@gmail.com
                </a>
              </div>
            </div>

            <div className="h-px bg-light-surface-container" />

            <div className="flex items-start gap-3">
              <span className="material-symbols-outlined text-title-md text-light-primary mt-0.5 shrink-0">
                schedule
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t('Trading Hours')}
                </span>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {t('Mon – Sat, 10:00 AM – 7:00 PM')} GST
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Send Inquiry Card */}
        <section
          aria-label="Send an inquiry"
          className="rounded-md border border-light-outline-variant bg-light-surface p-4 flex flex-col gap-3"
        >
          <h3 className="font-title text-title-md text-light-on-surface">
            {t('Send an Inquiry')}
          </h3>
          {sent ? (
            <div className="rounded border border-emerald-200 bg-emerald-50 p-4 flex flex-col gap-2">
              <div className="flex items-center gap-2 text-emerald-800">
                <span className="material-symbols-outlined text-title-lg">check_circle</span>
                <span className="font-title text-title-md">Inquiry Received</span>
              </div>
              <p className="font-body text-body-md text-emerald-800">
                Thank you, {name}. Our Dubai trade desk will respond to {contact} within 2 business hours.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSent(false);
                  setMessage('');
                }}
                className="self-start px-3 py-1.5 rounded border border-emerald-300 bg-white font-label text-label-sm text-emerald-800"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col gap-3">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t('Your Name')}
                </span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t('Phone or User ID')}
                </span>
                <input
                  type="text"
                  required
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="Phone number or User ID"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  Topic
                </span>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                >
                  <option>Stone Sourcing &amp; Availability</option>
                  <option>Memo / Consignment Terms</option>
                  <option>KYC Account Approval</option>
                  <option>Vault Viewing Appointment</option>
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {t('Message')}
                </span>
                <textarea
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can Diamond Deal LLC help you?"
                  className="rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
                />
              </label>
              <button
                type="submit"
                className="w-full py-2.5 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container"
              >
                {t('Send Inquiry')}
              </button>
            </form>
          )}
        </section>
      </main>

      {userRole && <BottomNav variant="5-tab-trade" />}
    </div>
  );
};
