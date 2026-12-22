import React, { useState } from 'react';
import { Lock, Shield, Unlock, X } from 'lucide-react';
import { GoogleColorBar } from './FestiveDecorations';
import {
  ADMIN_DEMO_PIN,
  WHATSAPP_GROUP_URL,
  useRound2PortalEnabled,
} from '../utils/round2PortalState';

interface OrganizerAdminModalProps {
  open: boolean;
  onClose: () => void;
}

export function OrganizerAdminModal({ open, onClose }: OrganizerAdminModalProps) {
  const [portalEnabled, setPortalEnabled] = useRound2PortalEnabled();
  const [pin, setPin] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === ADMIN_DEMO_PIN) {
      setUnlocked(true);
      setError('');
    } else {
      setError('Invalid organizer PIN.');
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Organizer Admin Panel"
    >
      <div className="bg-white border border-[#DADCE0] rounded-2xl shadow-2xl max-w-md w-full overflow-hidden">
        <GoogleColorBar />
        <div className="px-6 py-4 border-b border-[#E8EAED] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Shield className="w-5 h-5 text-[#1A73E8]" />
            <h2 className="font-display text-base font-bold text-[#202124]">
              GDGoC KCE &bull; TechXmas 2026 Admin Controls
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Admin Panel"
            className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-[#5F6368] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!unlocked ? (
            <form onSubmit={handleUnlock} className="space-y-4">
              <p className="text-xs text-[#5F6368] leading-relaxed">
                Enter the organizer PIN to manage Round 2 Submission Portal visibility.
              </p>
              {error && (
                <p className="text-xs font-semibold text-[#EA4335] bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}
              <input
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Organizer PIN"
                className="w-full h-11 px-3.5 rounded-xl border border-[#DADCE0] text-sm text-[#202124] focus:outline-none focus:border-[#1A73E8]"
              />
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>Unlock Admin Controls</span>
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#202124]">
                    Round 2 Submission Portal Visibility
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase ${
                      portalEnabled
                        ? 'bg-[#E6F4EA] text-[#137333]'
                        : 'bg-amber-50 text-amber-800 border border-amber-200'
                    }`}
                  >
                    {portalEnabled ? 'ENABLED / LIVE' : 'DISABLED / HIDDEN'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setPortalEnabled(!portalEnabled)}
                  className={`w-full h-11 px-4 rounded-xl font-semibold text-sm text-white transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                    portalEnabled
                      ? 'bg-[#EA4335] hover:bg-[#D92626]'
                      : 'bg-[#34A853] hover:bg-[#2B8E44]'
                  }`}
                >
                  {portalEnabled ? (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Disable Submission Portal</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-4 h-4" />
                      <span>Enable Round 2 Submission Portal</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-[#E8F0FE] text-xs text-[#1967D2] space-y-1">
                <div>
                  <strong>Active Window:</strong> Fri, Dec 25, 2026 &bull; 12:00 AM &ndash; 11:59 PM IST
                </div>
                <div className="truncate">
                  <strong>WhatsApp Group:</strong>{' '}
                  <a
                    href={WHATSAPP_GROUP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-semibold"
                  >
                    Official Channel Link
                  </a>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
