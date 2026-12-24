import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Award,
  Calendar,
  CheckCircle2,
  Copy,
  Check,
  MapPin,
  Search,
  ShieldCheck,
  ShieldAlert,
  Users,
  Hash,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { GdgBracketMark, GoogleColorBar } from '../components/FestiveDecorations';

interface VerifiedCertificate {
  participantName: string;
  teamName?: string | null;
  teamCode?: string | null;
  certificateNumber: string;
  credentialId: string;
  verifyUrl: string;
  eventName?: string;
  eventTagline?: string;
  eventDate?: string;
  eventVenue?: string;
  issuer?: string;
}

function extractQueryCode(search: string, paramCode?: string): string {
  if (paramCode && paramCode.trim()) {
    return paramCode.trim();
  }
  if (!search) return '';
  const params = new URLSearchParams(search);
  const direct =
    params.get('') ||
    params.get('code') ||
    params.get('credentialId') ||
    params.get('id');
  if (direct && direct.trim()) {
    return direct.trim();
  }
  // Fallback for raw `?=CODE`
  if (search.startsWith('?=')) {
    return decodeURIComponent(search.slice(2)).trim();
  }
  return '';
}

async function verifyCertificateCode(code: string): Promise<VerifiedCertificate | null> {
  const normalized = code.trim().toUpperCase();
  if (!normalized) return null;

  // 1. Try live backend API first
  try {
    const res = await fetch(`/api/certificates/verify?code=${encodeURIComponent(normalized)}`);
    if (res.ok) {
      const data = await res.json();
      if (data?.verified && data?.certificate) {
        return data.certificate as VerifiedCertificate;
      }
    } else if (res.status === 404) {
      return null;
    }
  } catch {
    // Fall through to static verification registry
  }

  // 2. Fallback to static verification registry (for standalone Vercel deployments)
  const fallbackRes = await fetch('/certificates-verify.json');
  if (!fallbackRes.ok) {
    throw new Error('Verification service is temporarily unavailable.');
  }
  const list = (await fallbackRes.json()) as VerifiedCertificate[];
  const match = list.find(
    (item) =>
      item.credentialId.toUpperCase() === normalized ||
      item.certificateNumber.toUpperCase() === normalized
  );
  return match ?? null;
}

export function VerifyCertificatePage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { code: paramCode } = useParams<{ code?: string }>();

  const urlCode = extractQueryCode(location.search, paramCode);

  const [inputCode, setInputCode] = useState(urlCode);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFoundCode, setNotFoundCode] = useState<string | null>(null);
  const [certificate, setCertificate] = useState<VerifiedCertificate | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setInputCode(urlCode);
    if (!urlCode) {
      setCertificate(null);
      setNotFoundCode(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);
    setNotFoundCode(null);

    verifyCertificateCode(urlCode)
      .then((result) => {
        if (cancelled) return;
        if (result) {
          setCertificate(result);
        } else {
          setCertificate(null);
          setNotFoundCode(urlCode);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setCertificate(null);
        setError(err instanceof Error ? err.message : 'Unable to verify certificate.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [urlCode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputCode.trim();
    if (!trimmed) return;
    navigate(`/verify?=${encodeURIComponent(trimmed)}`);
  };

  const handleCopyLink = async () => {
    if (!certificate) return;
    const link = certificate.verifyUrl || `${window.location.origin}/verify?=${certificate.credentialId}`;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  return (
    <div className="relative z-10">
      {/* Festive Red Hero Header */}
      <div className="bg-[radial-gradient(ellipse_at_top,_#EA4335_0%,_#D93025_55%,_#B31412_100%)] text-white pt-10 pb-20 px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] text-xs font-semibold">
            <GdgBracketMark className="w-6 h-3" outlined />
            <span className="text-[#202124]">
              TechXmas 2026 <span className="text-[#1A73E8]">&middot; by GDGoC KCE</span>
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            TechXmas <span className="text-[#FFE7A5]">2026</span> Credential Registry
          </h1>
          <p className="text-sm sm:text-base text-white/90 max-w-xl mx-auto">
            Verify the authenticity of any TechXmas 2026 Certificate of Participation by scanning its QR code or entering the Credential ID.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 pb-14">
      {/* Search Bar */}
      <form
        onSubmit={handleSubmit}
        className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl overflow-hidden shadow-[0_4px_0_#1E1E1E] mb-8"
      >
        <GoogleColorBar />
        <div className="p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value)}
              placeholder="Enter Credential ID (e.g. CTQ26-E715E3858E) or Certificate No."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm sm:text-base text-[#1E1E1E] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#4285F4] focus:border-[#4285F4]"
              aria-label="Credential ID or Certificate Number"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#4285F4] hover:bg-[#3367D6] text-white font-semibold text-sm sm:text-base border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] active:translate-y-[1px] active:shadow-none transition-all cursor-pointer"
          >
            Verify Certificate
          </button>
        </div>
        {!urlCode && (
          <div className="mt-2.5 flex items-center gap-2 text-xs text-[#5F6368]">
            <span>Sample:</span>
            <button
              type="button"
              onClick={() => navigate('/verify?=CTQ26-E715E3858E')}
              className="font-mono text-[#4285F4] hover:underline cursor-pointer"
            >
              CTQ26-E715E3858E
            </button>
          </div>
        )}
        </div>
      </form>

      {/* Loading */}
      {loading && (
        <div className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl p-10 text-center shadow-[0_4px_0_#1E1E1E]">
          <div className="inline-block w-8 h-8 border-4 border-[#4285F4] border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm font-medium text-[#5F6368]">Verifying credential in registry…</p>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-[#FEF2F2] border-[1.5px] border-[#EA4335] rounded-2xl p-6 text-center">
          <ShieldAlert className="w-8 h-8 text-[#EA4335] mx-auto mb-2" />
          <h2 className="text-lg font-bold text-[#1E1E1E]">Verification Error</h2>
          <p className="text-sm text-[#5F6368] mt-1">{error}</p>
        </div>
      )}

      {/* Not Found */}
      {!loading && !error && notFoundCode && (
        <div className="bg-white border-[1.5px] border-[#EA4335] rounded-2xl p-8 text-center shadow-[0_4px_0_#EA4335]">
          <div className="w-12 h-12 rounded-full bg-[#FDE8E8] flex items-center justify-center mx-auto mb-3">
            <ShieldAlert className="w-6 h-6 text-[#EA4335]" />
          </div>
          <h2 className="text-xl font-bold text-[#1E1E1E]">Certificate Not Found</h2>
          <p className="text-sm text-[#5F6368] mt-1.5 max-w-md mx-auto">
            No official TechXmas 2026 certificate matched{' '}
            <span className="font-mono font-semibold text-[#1E1E1E]">{notFoundCode}</span>. Please double-check the Credential ID and try again.
          </p>
        </div>
      )}

      {/* Verified Result */}
      {!loading && !error && certificate && (
        <div className="bg-white border-[1.5px] border-[#1E1E1E] rounded-2xl overflow-hidden shadow-[0_6px_0_#1E1E1E]">
          {/* Top Google-colored stripe */}
          <div className="h-2 grid grid-cols-4">
            <div className="bg-[#4285F4]" />
            <div className="bg-[#EA4335]" />
            <div className="bg-[#FBBC05]" />
            <div className="bg-[#34A853]" />
          </div>

          <div className="p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EA] text-[#137333] text-xs font-bold uppercase tracking-wider mb-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Verified Official Certificate
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#1E1E1E]">
                  {certificate.participantName}
                </h2>
                <p className="text-sm text-[#5F6368] mt-1">
                  Certificate of Participation ·{' '}
                  <span className="font-semibold text-[#1E1E1E]">
                    {certificate.eventName || 'TechXmas 2026'}
                  </span>
                </p>
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-2 self-start sm:self-center px-4 py-2 rounded-xl bg-[#F8F9FA] hover:bg-slate-100 border border-slate-300 text-xs font-semibold text-[#1E1E1E] transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#34A853]" />
                    <span>Link Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#5F6368]" />
                    <span>Copy Verification Link</span>
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 items-center">
              <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5F6368] uppercase tracking-wide">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#34A853]" />
                    Credential ID
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold text-[#1E1E1E]">
                    {certificate.credentialId}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5F6368] uppercase tracking-wide">
                    <Hash className="w-3.5 h-3.5 text-[#4285F4]" />
                    Certificate Number
                  </div>
                  <div className="mt-1 font-mono text-sm font-bold text-[#1E1E1E]">
                    {certificate.certificateNumber}
                  </div>
                </div>

                {certificate.teamName && (
                  <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-slate-200">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5F6368] uppercase tracking-wide">
                      <Users className="w-3.5 h-3.5 text-[#F9AB00]" />
                      Team
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#1E1E1E]">
                      {certificate.teamName}{' '}
                      {certificate.teamCode && (
                        <span className="font-mono text-xs text-[#5F6368]">
                          ({certificate.teamCode})
                        </span>
                      )}
                    </div>
                  </div>
                )}

                <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5F6368] uppercase tracking-wide">
                    <Award className="w-3.5 h-3.5 text-[#EA4335]" />
                    Issued By
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#1E1E1E]">
                    {certificate.issuer || 'Organizers, GDGoC KCE'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5F6368] uppercase tracking-wide">
                    <Calendar className="w-3.5 h-3.5 text-[#4285F4]" />
                    Event Date
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#1E1E1E]">
                    {certificate.eventDate || 'December 20, 2026'}
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F8F9FA] border border-slate-200">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-[#5F6368] uppercase tracking-wide">
                    <MapPin className="w-3.5 h-3.5 text-[#34A853]" />
                    Venue
                  </div>
                  <div className="mt-1 text-sm font-semibold text-[#1E1E1E]">
                    {certificate.eventVenue || 'KCE Campus'}
                  </div>
                </div>
              </div>

              {/* Scannable QR Preview */}
              <div className="flex flex-col items-center justify-center p-4 rounded-2xl bg-[#F8F9FA] border border-slate-200">
                <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                  <QRCodeSVG
                    value={
                      certificate.verifyUrl ||
                      `https://gdg-christmas.vercel.app/verify?=${certificate.credentialId}`
                    }
                    size={120}
                    fgColor="#1E1E1E"
                    bgColor="#FFFFFF"
                  />
                </div>
                <span className="mt-2.5 text-[11px] font-medium text-[#5F6368] text-center">
                  Scan to verify credential
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}
