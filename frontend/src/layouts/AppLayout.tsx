import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Clock, Mail, Menu, MessageCircle, Shield, X } from 'lucide-react';
import {
  GdgocLogo,
  GoogleColorBar,
} from '../components/FestiveDecorations';
import { SnowfallCanvas } from '../components/SnowfallCanvas';
import { Round2FullscreenModal } from '../components/Round2FullscreenModal';
import { OrganizerAdminModal } from '../components/OrganizerAdminModal';
import {
  ROUND2_START_MS,
  WHATSAPP_GROUP_URL,
  useRound2PortalEnabled,
} from '../utils/round2PortalState';

const BASE_ANCHOR_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Round 2 Finale', href: '#round2-portal' },
  { label: 'Highlights', href: '#features' },
];

function computeRound2Remaining() {
  const diff = Math.max(0, ROUND2_START_MS - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hrs = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  const secs = Math.floor((diff / 1000) % 60);
  return { diff, days, hrs, mins, secs };
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [round2Active, setRound2Active] = useState(false);
  const [round2Open, setRound2Open] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [previewLive, setPreviewLive] = useState(false);
  const [portalEnabled] = useRound2PortalEnabled();
  const [r2, setR2] = useState(() => computeRound2Remaining());
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);

  const anchorLinks = portalEnabled
    ? [...BASE_ANCHOR_LINKS, { label: 'Submit Entry', href: '#round2-submission' }]
    : BASE_ANCHOR_LINKS;

  useEffect(() => {
    const onOpenRound2 = () => {
      setRound2Active(true);
      setRound2Open(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('open-round2-countdown', onOpenRound2);
    return () => window.removeEventListener('open-round2-countdown', onOpenRound2);
  }, []);

  useEffect(() => {
    if (!round2Active && !round2Open) return;
    setR2(computeRound2Remaining());
    const id = window.setInterval(() => setR2(computeRound2Remaining()), 1000);
    return () => window.clearInterval(id);
  }, [round2Active, round2Open]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openMobileMenu = () => mobileDialogRef.current?.showModal();
  const closeMobileMenu = () => mobileDialogRef.current?.close();

  const scrollToSection = (href: string) => {
    const id = href.replace('#', '');
    if (location.pathname !== '/') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const isAdminRoute = location.pathname.startsWith('/admin');
  if (isAdminRoute) {
    return <div className="min-h-screen bg-slate-950 text-slate-100">{children}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--gdg-off-white)] text-[#1E1E1E] relative overflow-x-hidden">
      {/* Lightweight Batched Snowfall */}
      <SnowfallCanvas enabled={true} density={56} />

      {/* Official GDG On Campus Light Header */}
      <header
        className={`no-print sticky top-0 z-40 transition-shadow duration-200 bg-[#FFFFFF] border-b border-[#E8EAED] ${
          scrolled ? 'shadow-sm' : ''
        }`}
      >
        <GoogleColorBar />

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="shrink-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <GdgocLogo variant="light" />
          </a>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-5 lg:gap-6 text-sm">
            {anchorLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.href);
                }}
                className="font-semibold text-[#5F6368] hover:text-[#1A73E8] transition-colors"
              >
                {item.label}
              </a>
            ))}

            {/* Interactive Round 2 Countdown Pill */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setRound2Active(true);
                  setRound2Open((o) => !o);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border border-[#DADCE0] bg-[#E8F0FE] hover:bg-blue-100 text-[#1967D2] font-bold text-xs sm:text-sm transition-all cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#1A73E8] animate-pulse shrink-0" />
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span className="tabular-nums">
                  {previewLive
                    ? 'Round 2 • LIVE NOW'
                    : round2Active
                      ? `Round 2 • ${r2.days}d ${String(r2.hrs).padStart(2, '0')}h ${String(r2.mins).padStart(2, '0')}m`
                      : 'Round 2'}
                </span>
              </button>

              {round2Open && (
                <Round2FullscreenModal
                  open={round2Open}
                  onClose={() => setRound2Open(false)}
                  r2={r2}
                  previewLive={previewLive}
                  onTogglePreviewLive={() => setPreviewLive((v) => !v)}
                />
              )}
            </div>

            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#34A853] hover:bg-[#2B8E44] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>Join WhatsApp Group</span>
            </a>

            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              aria-label="Organizer Admin Panel"
              title="Organizer Admin Panel"
              className="w-9 h-9 rounded-full border border-[#DADCE0] bg-[#F8F9FA] hover:bg-slate-200 flex items-center justify-center text-[#5F6368] hover:text-[#202124] cursor-pointer"
            >
              <Shield className="w-4 h-4" />
            </button>
          </nav>

          {/* Mobile WhatsApp + Menu */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 min-h-[38px] rounded-full bg-[#34A853] text-white font-bold text-xs"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              aria-label="Organizer Admin Panel"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#DADCE0] bg-[#F8F9FA] text-[#5F6368] cursor-pointer shrink-0"
            >
              <Shield className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border-[1.5px] border-[#1E1E1E] bg-white text-[#1E1E1E] hover:bg-[#F0F0F0] cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Anchor Drawer */}
      <dialog
        ref={mobileDialogRef}
        aria-labelledby="mobile-nav-title"
        onClick={(e) => {
          if (e.target === mobileDialogRef.current) closeMobileMenu();
        }}
        className="m-0 ml-auto h-full max-h-none w-72 max-w-[85vw] bg-white text-[#1E1E1E] p-0 shadow-2xl border-l-[1.5px] border-[#1E1E1E]"
      >
        <GoogleColorBar />
        <div className="p-5 flex items-center justify-between border-b border-[#1E1E1E]/15">
          <div id="mobile-nav-title">
            <GdgocLogo compact variant="light" />
          </div>
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
            className="w-8 h-8 rounded-lg bg-[#F0F0F0] hover:bg-[#C3ECF6] border border-[#1E1E1E] flex items-center justify-center text-[#1E1E1E] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMobileMenu}
            className="flex items-center justify-between px-4 py-3 rounded-xl font-bold text-sm bg-[#E6F4EA] border border-emerald-200 text-[#137333]"
          >
            <span className="inline-flex items-center gap-2">
              <MessageCircle className="w-4 h-4" />
              <span>Join WhatsApp Group</span>
            </span>
          </a>

          {anchorLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                closeMobileMenu();
                scrollToSection(item.href);
              }}
              className="block px-4 py-3 rounded-xl font-semibold text-sm text-[#1E1E1E] hover:bg-[#C3ECF6]/50 transition"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </dialog>

      <main className="flex-1 relative z-10 overflow-x-hidden">{children}</main>

      {/* Clean White GDGoC KCE Footer */}
      <footer className="no-print relative z-10 bg-[#FFFFFF] border-t border-[#E8EAED] text-[#5F6368]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="space-y-2">
            <GdgocLogo variant="light" />
            <p className="text-xs sm:text-sm font-medium text-[#202124]">
              Google Developer Groups on Campus &bull; Karpagam College of Engineering
            </p>
            <p className="text-xs text-[#5F6368]">
              Round 2 Online Finale &bull; Friday, December 25, 2026 (12:00 AM &ndash; 11:59 PM IST)
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-end gap-3 text-xs sm:text-sm font-semibold">
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#E6F4EA] hover:bg-emerald-100 text-[#137333] font-bold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 shrink-0" />
              <span>WhatsApp Group</span>
            </a>
            <a
              href="mailto:gdgoc@kce.ac.in"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#F8F9FA] hover:bg-slate-200 text-[#202124] border border-[#DADCE0] font-bold transition-colors"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>gdgoc@kce.ac.in</span>
            </a>
          </div>
        </div>
        <GoogleColorBar />
      </footer>

      <OrganizerAdminModal open={adminOpen} onClose={() => setAdminOpen(false)} />
    </div>
  );
}
