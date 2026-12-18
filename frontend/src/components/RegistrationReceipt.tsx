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
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const exportWidth = Math.max(576, receiptCaptureRef.current.offsetWidth);
      const dataUrl = await toPng(receiptCaptureRef.current, {
        pixelRatio: 3,
        width: exportWidth,
        backgroundColor: '#ffffff',
        cacheBust: true,
        style: {
          width: `${exportWidth}px`,
          maxWidth: 'none',
        },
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

        <div className="print-receipt bg-white rounded-b-3xl sm:rounded-3xl shadow-[0_8px_0_rgba(30,30,30,0.14)] border-[1.5px] border-[#1E1E1E] overflow-hidden">
          {/* Captured Receipt Area (Ribbon -> QR Code) */}
          <div ref={receiptCaptureRef} className="bg-white">
            {/* Google 4-color Top Ribbon */}
            <GoogleColorBar />

            {/* Receipt Header */}
            <div className="px-6 sm:px-8 pt-6 pb-5 bg-[#F0F0F0] border-b-[1.5px] border-dashed border-[#1E1E1E]/30">
              <div className="flex flex-wrap items-center justify-between gap-3 pr-8">
                <div className="flex items-center gap-3">
                  <img
                    src="/gdg-logo.svg"
                    alt="Google Developer Group on Campus KCE Logo"
                    className="w-10 h-6 object-contain shrink-0"
                  />
                  <div>
                    <h1 className="font-display font-extrabold text-base sm:text-xl tracking-normal text-[#1E1E1E] sm:whitespace-nowrap">
                      TechXmas <span className="text-[#EA4335]">2026</span>{' '}
                      <span className="text-xs font-semibold text-[#4285F4] whitespace-nowrap">
                        &middot; by GDGoC KCE
                      </span>
                    </h1>
                    <p className="text-[10px] sm:text-[11px] font-mono-code font-bold uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#434343]">
                      OFFICIAL TEAM REGISTRATION RECEIPT
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#CCF6C5] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-xs font-bold tracking-wider uppercase whitespace-nowrap shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#34A853] shrink-0" />
                  CONFIRMED
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#434343]">
                <span>Issued: {timestamp}</span>
                <span className="inline-flex items-center gap-1 text-[#1E1E1E] font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-[#F9AB00]" />
                  Help Santa and Save Christmas
                </span>
              </div>
            </div>

            {/* Highlighted Registration ID Box */}
            <div className="px-6 sm:px-8 py-5 bg-white">
              <div className="rounded-2xl bg-[#C3ECF6]/65 border-[1.5px] border-[#1E1E1E] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="font-mono-code text-[11px] font-bold uppercase tracking-[0.18em] text-[#1E1E1E] flex items-center gap-1.5">
                    <Ticket className="w-3.5 h-3.5 text-[#4285F4]" />
                    Registration ID
                  </div>
                  <div className="mt-1 font-mono-code text-2xl sm:text-3xl font-bold tracking-wider text-[#1E1E1E]">
                    {teamCode}
                  </div>
                </div>

                <motion.button
                  type="button"
                  data-no-capture="true"
                  onClick={handleCopy}
                  whileTap={{ scale: 0.96 }}
                  className={`no-print inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full font-bold text-xs sm:text-sm transition cursor-pointer shrink-0 border-[1.5px] border-[#1E1E1E] ${
                    copied
                      ? 'bg-[#CCF6C5] text-[#1E1E1E]'
                      : 'bg-white text-[#1E1E1E] hover:bg-[#F0F0F0]'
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
                <div className="flex items-center justify-between gap-4 pb-3 border-b border-dashed border-[#1E1E1E]/25">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#434343] whitespace-nowrap shrink-0">
                    Team Name
                  </span>
                  <span className="text-base font-extrabold text-[#1E1E1E]">{teamName}</span>
                </div>

                <div className="space-y-2.5">
                  <div className="font-mono-code text-[11px] font-bold uppercase tracking-[0.16em] text-[#434343]">
                    Registered Squad
                  </div>

                  {/* Team Lead */}
                  <div className="p-3.5 rounded-xl bg-[#F0F0F0]/70 border border-[#1E1E1E]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-[#C3ECF6] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0">
                          Team Lead
                        </span>
                        <span className="font-bold text-sm text-[#1E1E1E]">{teamLead.fullName}</span>
                      </div>
                      <div className="text-xs text-[#434343] mt-1">{teamLead.email}</div>
                    </div>
                    <div className="text-xs font-semibold text-[#1E1E1E] sm:text-right whitespace-nowrap shrink-0">
                      {teamLead.rollNumber} &bull; {teamLead.department}
                    </div>
                  </div>

                  {/* Member 1 */}
                  <div className="p-3.5 rounded-xl bg-[#F0F0F0]/70 border border-[#1E1E1E]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#FFE7A5] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0">
                        Member 1
                      </span>
                      <span className="font-bold text-sm text-[#1E1E1E]">{member1.fullName}</span>
                    </div>
                    <div className="text-xs font-semibold text-[#1E1E1E] sm:text-right whitespace-nowrap shrink-0">
                      {member1.rollNumber} &bull; {member1.department}
                    </div>
                  </div>

                  {/* Member 2 */}
                  <div className="p-3.5 rounded-xl bg-[#F0F0F0]/70 border border-[#1E1E1E]/25 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#CCF6C5] border border-[#1E1E1E] text-[#1E1E1E] font-mono-code text-[10px] font-bold uppercase tracking-wider whitespace-nowrap shrink-0">
                        Member 2
                      </span>
                      <span className="font-bold text-sm text-[#1E1E1E]">{member2.fullName}</span>
                    </div>
                    <div className="text-xs font-semibold text-[#1E1E1E] sm:text-right whitespace-nowrap shrink-0">
                      {member2.rollNumber} &bull; {member2.department}
                    </div>
                  </div>
                </div>

                {/* Pass Type */}
                <div className="pt-3 border-t border-dashed border-[#1E1E1E]/25 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold uppercase tracking-wider text-[#434343] whitespace-nowrap shrink-0">
                    Entry Fee / Pass Type
                  </span>
                  <span className="font-mono-code font-bold text-[#1E1E1E] bg-[#CCF6C5] px-2.5 py-1 rounded-lg border border-[#1E1E1E] whitespace-nowrap shrink-0">
                    CAMPUS PASS — FREE / CONFIRMED
                  </span>
                </div>
              </div>
            </div>

            {/* Perforated Divider */}
            <div className="relative flex items-center px-4">
              <div className="w-5 h-5 rounded-full bg-[#F0F0F0] border-r-[1.5px] border-[#1E1E1E]/30 -ml-6.5" />
              <div className="flex-1 border-t-2 border-dashed border-[#1E1E1E]/25 mx-2" />
              <div className="w-5 h-5 rounded-full bg-[#F0F0F0] border-l-[1.5px] border-[#1E1E1E]/30 -mr-6.5" />
            </div>

            {/* Unique Scannable QR Code Section */}
            <div className="px-6 sm:px-8 pt-5 pb-6 bg-[#F0F0F0]/60 text-center">
              <div className="inline-flex flex-col items-center p-4 rounded-2xl bg-white border-[1.5px] border-[#1E1E1E]">
                <QRCodeCanvas
                  value={qrPayload}
                  size={132}
                  level="M"
                  bgColor="#FFFFFF"
                  fgColor="#1E1E1E"
                />
                <div className="mt-2.5 font-mono-code text-sm font-bold tracking-[0.2em] text-[#1E1E1E]">
                  {teamCode}
                </div>
                <div className="mt-0.5 text-[11px] font-semibold text-[#434343]">
                  Scan for Event Verification
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons Footer (Excluded from PNG Capture) */}
          <div className="no-print px-6 sm:px-8 pb-6 pt-2 bg-[#F0F0F0]/60 flex flex-col sm:flex-row gap-3">
            <motion.button
              type="button"
              onClick={handleDownloadPng}
              disabled={downloadState === 'saving'}
              whileTap={{ scale: 0.97 }}
              className="gdg-btn-secondary flex-1 py-3 px-5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
            >
              {downloadState === 'done' ? (
                <>
                  <Check className="w-4 h-4 text-[#34A853]" />
                  <span className="text-[#34A853]">Downloaded!</span>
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
                className="gdg-btn-primary flex-1 py-3 px-5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Back to Home</span>
              </button>
            ) : (
              <Link
                to="/"
                className="gdg-btn-primary flex-1 py-3 px-5 rounded-full font-bold text-sm inline-flex items-center justify-center gap-2 transition"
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
