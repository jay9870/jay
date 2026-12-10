import React, { useState } from 'react';
import { useApp } from '../context/AppContext';

export const AdminChatDrawer: React.FC = () => {
  const { chatOpen, setChatOpen, chatMessages, sendChatMessage, userRole } = useApp();
  const [input, setInput] = useState('');

  if (!chatOpen) return null;

  const isAdmin = userRole === 'admin';

  const presets = isAdmin
    ? [
        {
          label: 'Approve 48h',
          text: '48h memo extension approved for MEM-9041. Updated due window active.',
        },
        {
          label: 'Schedule pickup',
          text: 'Malca-Amit armored pickup scheduled for tomorrow 11:00 AM.',
        },
        {
          label: 'Approve KYC',
          text: 'Your KYC verification is approved and trade markup tier is now live.',
        },
      ]
    : [
        { label: 'Best price?', text: 'Can you confirm availability and best price?' },
        { label: '24h Hold', text: 'Please place a 24h hold on this item.' },
        { label: 'Lab & BGM', text: 'Can you share Lab Certificate & BGM details?' },
      ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    sendChatMessage(input);
    setInput('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-light-on-surface/40 p-3"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-chat-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setChatOpen(false);
      }}
    >
      <div className="w-full max-w-md rounded-md border border-light-outline-variant bg-light-surface flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-light-outline-variant bg-light-surface-container-low">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                support_agent
              </span>
            </span>
            <div className="flex flex-col">
              <h2 id="admin-chat-title" className="font-title text-title-md text-light-on-surface">
                {isAdmin ? 'Live Buyer Desk Chat' : 'Live Chat to Admin'}
              </h2>
              <span className="font-label text-label-sm text-light-primary">
                {isAdmin ? '4 Active Buyer Threads · Online' : 'DDEAL Trade Desk · Online'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setChatOpen(false)}
            aria-label="Close admin chat"
            className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-light-outline-variant bg-light-surface text-light-on-surface hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        <div className="p-4 flex flex-col gap-2.5 bg-light-background min-h-44 max-h-72 overflow-y-auto">
          {isAdmin && (
            <div className="self-start max-w-[85%] rounded-md border border-light-outline-variant bg-light-surface px-3 py-2">
              <p className="font-body text-label-md text-light-on-surface">
                Aarav Kapadia (DDEAL-TRD-4092): Requesting 48h memo extension on MEM-9041.
              </p>
              <span className="block mt-0.5 font-label text-label-sm text-light-on-surface-variant">
                Buyer Inquiry · 2m ago
              </span>
            </div>
          )}

          {chatMessages.map((msg) => {
            if (isAdmin && msg.id === 'msg-1') return null;
            const isOwn = isAdmin ? msg.sender === 'admin' : msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={
                  isOwn
                    ? 'self-end max-w-[85%] rounded-md bg-light-primary text-light-on-primary px-3 py-2'
                    : 'self-start max-w-[85%] rounded-md border border-light-outline-variant bg-light-surface px-3 py-2'
                }
              >
                <p className="font-body text-label-md">{msg.text}</p>
                <span
                  className={`block mt-0.5 font-label text-label-sm ${
                    isOwn ? 'text-light-on-primary/80' : 'text-light-on-surface-variant'
                  }`}
                >
                  {msg.senderLabel} · {msg.timestamp}
                </span>
              </div>
            );
          })}

          <div className="flex flex-wrap gap-1.5 pt-1">
            {presets.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setInput(p.text)}
                className="px-2.5 py-1 rounded-full border border-light-outline-variant bg-light-surface font-label text-label-sm text-light-on-surface hover:border-light-primary"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 p-3 border-t border-light-outline-variant bg-light-surface"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isAdmin ? 'Reply to buyer thread...' : 'Message admin...'}
            aria-label={isAdmin ? 'Reply to buyer thread' : 'Message admin'}
            className="flex-1 rounded border border-light-outline-variant bg-light-surface-container-low px-3 py-2 font-body text-label-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none"
          />
          <button
            type="submit"
            aria-label={isAdmin ? 'Send buyer reply' : 'Send message to admin'}
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              send
            </span>
          </button>
        </form>
      </div>
    </div>
  );
};
