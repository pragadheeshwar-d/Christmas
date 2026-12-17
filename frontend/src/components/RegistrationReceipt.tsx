import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { QRCodeCanvas } from 'qrcode.react';
import { toPng } from 'html-to-image';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Home,
  Sparkles,
  Ticket,
} from 'lucide-react';
import { GoogleColorBar } from './FestiveDecorations';

export interface ReceiptMember {
  fullName: string;
  rollNumber: string;
  department: string;
  email: string;
}

export interface RegistrationReceiptProps {
  teamCode: string;
  teamName: string;
  teamLead: ReceiptMember;
  member1: ReceiptMember;
  member2: ReceiptMember;
  registeredAt?: string;
  onClose?: () => void;
}

export function RegistrationReceipt({
  teamCode,
  teamName,
  teamLead,
  member1,
  member2,
  registeredAt,
  onClose,
}: RegistrationReceiptProps) {
  const [copied, setCopied] = useState(false);
  const [downloadState, setDownloadState] = useState<'idle' | 'saving' | 'done'>('idle');
  const receiptCaptureRef = useRef<HTMLDivElement | null>(null);

  const timestamp = useMemo(() => {
    const d = registeredAt ? new Date(registeredAt) : new Date();
    return d.toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  }, [registeredAt]);

  const qrPayload = useMemo(
    () =>
      JSON.stringify({
        registrationId: teamCode,
        teamName,
        teamLeadName: teamLead.fullName,
        event: 'TechXmas 2026 · by GDGoC KCE',
      }),
    [teamCode, teamName, teamLead.fullName]
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(teamCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownloadPng = async () => {
    if (!receiptCaptureRef.current || downloadState === 'saving') return;
    setDownloadState('saving');
    try {
      const dataUrl = await toPng(receiptCaptureRef.current, {
        pixelRatio: 2,
        backgroundColor: '#ffffff',
        cacheBust: true,
        filter: (node) => {
          if (node instanceof HTMLElement && node.dataset?.noCapture === 'true') {
            return false;
          }
          return true;
        },
      });
      const link = document.createElement('a');
      link.download = `TechXmas-2026-Receipt-${teamCode}.png`;
      link.href = dataUrl;
      link.click();
      setDownloadState('done');
      window.setTimeout(() => setDownloadState('idle'), 2400);
    } catch {
      setDownloadState('idle');
    }
  };

  return (
    <div className="flex items-center justify-center py-2">
      <motion.div
        initial={{ opacity: 0, x: 80, scale: 0.98 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 90, damping: 18 }}
        className="w-full max-w-xl"
      >
        {/* Top Serrated Thermal Edge */}
        <div className="receipt-serrated-top h-2.5 w-full no-print" />

        <div className="print-receipt bg-white rounded-b-3xl sm:rounded-3xl shadow-[0_28px_70px_-18px_rgba(14,116,144,0.28)] border border-sky-200 overflow-hidden">
          {/* Captured Receipt Area (Ribbon -> QR Code) */}
          <div ref={receiptCaptureRef} className="bg-white">
            {/* Google 4-color Top Ribbon */}
            <GoogleColorBar />

            {/* Receipt Header */}
            <div className="px-6 sm:px-8 pt-6 pb-5 bg-gradient-to-b from-sky-50/80 to-white border-b border-dashed border-sky-200">
              <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
                <div className="flex items-center gap-2.5">
                  <img
                    src="/gdg-logo.svg"
                    alt="GDGoC KCE Logo"
                    className="w-9 h-9 rounded-full object-contain shrink-0"
                  />
                  <div>
                    <h1 className="font-display font-extrabold text-lg sm:text-xl tracking-tight text-slate-900 flex items-center gap-1.5">
                      <span className="text-[#D92626]">TechXmas</span>
                      <span>2026</span>
                      <span className="text-xs font-semibold text-slate-500">· by GDGoC KCE</span>
                    </h1>
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-500">
                      OFFICIAL TEAM REGISTRATION RECEIPT
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#34A853]/12 border border-[#34A853]/35 text-[#1E8E3E] text-xs font-extrabold tracking-wider uppercase">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  CONFIRMED
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>Issued: {timestamp}</span>
                <span className="inline-flex items-center gap-1 text-sky-700 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-[#4285F4]" />
                  Help Santa and Save Christmas
                </span>
              </div>
            </div>

            {/* Highlighted Registration ID Box */}
            <div className="px-6 sm:px-8 py-5 bg-white">
              <div className="rounded-2xl bg-gradient-to-br from-[#E0F2FE]/80 via-white to-sky-50 border-2 border-sky-300/80 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-[0.18em] text-sky-700 flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-[#4285F4]" />
                    Registration ID
                  </div>
                  <div className="mt-1 font-mono-code text-2xl sm:text-3xl font-bold tracking-wider text-slate-900">
                    {teamCode}
                  </div>
                </div>

                <motion.button
                  type="button"
                  data-no-capture="true"
                  onClick={handleCopy}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  className={`no-print inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer shrink-0 border ${
                    copied
                      ? 'bg-[#34A853] text-white border-[#34A853] shadow-md'
                      : 'bg-white text-slate-800 border-sky-300 hover:bg-sky-50 shadow-sm'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 text-[#4285F4]" />
                      <span>Copy ID</span>
                    </>
                  )}
                </motion.button>
              </div>

              {/* Itemized Team Summary */}
              <div className="mt-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-200">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Team Name
                  </span>
                  <span className="text-base font-extrabold text-slate-900">{teamName}</span>
                </div>

                <div className="space-y-2.5">
                  <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400">
                    Registered Squad
                  </div>

                  {/* Team Lead */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#4285F4]/12 text-[#1967D2] text-[10px] font-extrabold uppercase tracking-wider">
                          Team Lead
                        </span>
                        <span className="font-bold text-sm text-slate-900">{teamLead.fullName}</span>
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">{teamLead.email}</div>
                    </div>
                    <div className="text-xs font-semibold text-slate-700 sm:text-right">
                      {teamLead.rollNumber} &bull; {teamLead.department}
                    </div>
                  </div>

                  {/* Member 1 */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#FBBC05]/18 text-[#B06000] text-[10px] font-extrabold uppercase tracking-wider">
                        Member 1
                      </span>
                      <span className="font-bold text-sm text-slate-900">{member1.fullName}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-700 sm:text-right">
                      {member1.rollNumber} &bull; {member1.department}
                    </div>
                  </div>

                  {/* Member 2 */}
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#34A853]/15 text-[#1E8E3E] text-[10px] font-extrabold uppercase tracking-wider">
                        Member 2
                      </span>
                      <span className="font-bold text-sm text-slate-900">{member2.fullName}</span>
                    </div>
                    <div className="text-xs font-semibold text-slate-700 sm:text-right">
                      {member2.rollNumber} &bull; {member2.department}
                    </div>
                  </div>
                </div>

                {/* Pass Type */}
                <div className="pt-3 border-t border-dashed border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold uppercase tracking-wider text-slate-500">
                    Entry Fee / Pass Type
                  </span>
                  <span className="font-mono-code font-bold text-[#1E8E3E] bg-[#34A853]/10 px-2.5 py-1 rounded-lg border border-[#34A853]/25">
                    CAMPUS PASS — FREE / CONFIRMED
                  </span>
                </div>
              </div>
            </div>

            {/* Perforated Divider */}
            <div className="relative flex items-center px-4">
              <div className="w-5 h-5 rounded-full bg-[#F8FAFC] border-r border-sky-200 -ml-6.5" />
              <div className="flex-1 border-t-2 border-dashed border-sky-200 mx-2" />
              <div className="w-5 h-5 rounded-full bg-[#F8FAFC] border-l border-sky-200 -mr-6.5" />
            </div>

            {/* Unique Scannable QR Code Section */}
            <div className="px-6 sm:px-8 pt-5 pb-6 bg-sky-50/40 text-center">
              <div className="inline-flex flex-col items-center p-4 rounded-2xl bg-white border border-sky-200 shadow-xs">
                <QRCodeCanvas
                  value={qrPayload}
                  size={132}
                  level="M"
                  bgColor="#FFFFFF"
                  fgColor="#0F172A"
                />
                <div className="mt-2.5 font-mono-code text-sm font-bold tracking-[0.2em] text-slate-900">
                  {teamCode}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-slate-500">
                  Scan for Event Verification
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons Footer (Excluded from PNG Capture) */}
          <div className="no-print px-6 sm:px-8 pb-6 pt-2 bg-sky-50/40 flex flex-col sm:flex-row gap-3">
            <motion.button
              type="button"
              onClick={handleDownloadPng}
              disabled={downloadState === 'saving'}
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.97 }}
              className="ice-btn flex-1 py-3 px-5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {downloadState === 'done' ? (
                <>
                  <Check className="w-4 h-4 text-[#34A853]" />
                  <span className="text-[#1E8E3E]">Downloaded!</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-[#4285F4]" />
                  <span>{downloadState === 'saving' ? 'Saving...' : 'Download Receipt'}</span>
                </>
              )}
            </motion.button>

            {onClose ? (
              <button
                type="button"
                onClick={onClose}
                className="crimson-btn flex-1 py-3 px-5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Back to Home</span>
              </button>
            ) : (
              <Link
                to="/"
                className="crimson-btn flex-1 py-3 px-5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 transition"
              >
                <Home className="w-4 h-4" />
                <span>Back to Home</span>
              </Link>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
