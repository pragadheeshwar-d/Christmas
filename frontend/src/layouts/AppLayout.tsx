import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Clock, Mail, Menu, Trophy, X } from 'lucide-react';
import {
  GdgocLogo,
  GoogleColorBar,
  SnowWaveDivider,
} from '../components/FestiveDecorations';
import { SnowfallCanvas } from '../components/SnowfallCanvas';
import { AnimatedChristmasTree } from '../components/AnimatedChristmasTree';

const ANCHOR_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Highlights', href: '#features' },
];

const ROUND2_START_MS = new Date('2026-12-23T16:30:00+05:30').getTime();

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
  const [previewLive, setPreviewLive] = useState(false);
  const [r2, setR2] = useState(() => computeRound2Remaining());
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);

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
        className={`no-print sticky top-0 z-40 transition-shadow duration-200 bg-white border-b-[1.5px] border-[#1E1E1E] ${
          scrolled ? 'shadow-[0_4px_0_rgba(30,30,30,0.08)]' : ''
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

          {/* Navigation Links + Highlighted Quiz Button + Primary CTA */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-5 lg:gap-6 text-sm">
            {ANCHOR_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.href);
                }}
                className="font-semibold text-[#434343] hover:text-[#4285F4] transition-colors"
              >
                {item.label}
              </a>
            ))}

            {/* Interactive Round 2 Countdown Pill + Executive Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setRound2Active(true);
                  setRound2Open((o) => !o);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border-[1.5px] border-[#EA4335] bg-amber-50 hover:bg-amber-100 text-[#202124] font-bold text-xs sm:text-sm transition-all cursor-pointer"
              >
                <span className="w-2 h-2 rounded-full bg-[#EA4335] animate-pulse shrink-0" />
                <Clock className="w-3.5 h-3.5 text-[#EA4335] shrink-0" />
                <span className="tabular-nums">
                  {previewLive
                    ? 'Round 2 • LIVE NOW'
                    : round2Active
                      ? `Round 2 • ${r2.days}d ${String(r2.hrs).padStart(2, '0')}h ${String(r2.mins).padStart(2, '0')}m`
                      : 'Round 2'}
                </span>
              </button>

              {round2Open && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-[#DADCE0] rounded-2xl shadow-xl p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-[#202124]">
                      Round 2 Finale Countdown
                    </span>
                    <button
                      type="button"
                      onClick={() => setRound2Open(false)}
                      aria-label="Close Round 2 countdown"
                      className="p-1 rounded-lg hover:bg-slate-100 text-[#5F6368] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-[#5F6368]">
                    Wed, Dec 23, 2026 &bull; <strong className="text-[#202124]">4:30 PM – 6:30 PM IST</strong>
                  </p>

                  {previewLive ? (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#137333]">
                        <span className="w-2 h-2 rounded-full bg-[#34A853] animate-ping" />
                        4:30 PM – 6:30 PM LIVE NOW
                      </span>
                      <p className="text-[11px] text-[#5F6368]">On-Campus Finale in Progress</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 gap-2 text-center">
                      {[
                        { label: 'DAYS', val: r2.days },
                        { label: 'HRS', val: r2.hrs },
                        { label: 'MIN', val: r2.mins },
                        { label: 'SEC', val: r2.secs },
                      ].map((u) => (
                        <div
                          key={u.label}
                          className="p-2 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]"
                        >
                          <div className="text-lg font-extrabold font-mono text-[#202124] tabular-nums">
                            {String(u.val).padStart(2, '0')}
                          </div>
                          <div className="text-[10px] font-bold text-[#5F6368]">{u.label}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setPreviewLive((v) => !v)}
                    className="w-full py-1.5 px-3 rounded-xl bg-[#F8F9FA] hover:bg-slate-100 border border-[#DADCE0] text-[11px] font-semibold text-[#1A73E8] cursor-pointer"
                  >
                    {previewLive ? 'Show Countdown Timer' : 'Preview "4:30 PM – 6:30 PM LIVE NOW"'}
                  </button>
                </div>
              )}
            </div>

            <a
              href="https://gdg-christmas.vercel.app/leaderboard"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-[#FBBC05]" />
              <span>Leaderboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </nav>

          {/* Mobile Leaderboard + Menu */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <a
              href="https://gdg-christmas.vercel.app/leaderboard"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-full bg-[#1A73E8] text-white font-bold text-xs"
            >
              <Trophy className="w-3.5 h-3.5 text-[#FBBC05] shrink-0" />
              <span>Leaderboard</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </a>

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
            href="https://gdg-christmas-quiz-gold.vercel.app/leaderboard"
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMobileMenu}
            className="flex items-center justify-between px-4 py-3 rounded-xl font-bold text-sm bg-[#E8F0FE] border-[1.5px] border-[#1E1E1E] text-[#1E1E1E]"
          >
            <span className="inline-flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#FBBC05]" />
              <span>Leaderboard</span>
            </span>
            <ArrowRight className="w-4 h-4" />
          </a>

          {ANCHOR_LINKS.map((item) => (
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

      {/* Festive Red Christmas Footer with Official GDG On Campus Lockup */}
      <footer className="no-print relative z-10 bg-gradient-to-b from-[#B91C1C] to-[#991B1B] text-white">
        <SnowWaveDivider fill="#F0F0F0" flip />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex flex-col md:flex-row items-center justify-between gap-8 text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <AnimatedChristmasTree size="compact" />
            <div className="space-y-2.5">
              <div className="inline-block rounded-2xl bg-white border-[1.5px] border-[#1E1E1E] px-3.5 py-2 shadow-[0_3px_0_rgba(30,30,30,0.2)]">
                <GdgocLogo variant="light" />
              </div>
              <div className="text-xs sm:text-sm text-rose-50">
                <strong className="text-[#FFE7A5]">TechXmas 2026</strong> &bull; Help Santa and Save
                Christmas &bull;{' '}
                <span className="font-mono-code text-[#C3ECF6] font-bold">#GDGOnCampus</span>
              </div>
              <p className="text-xs text-rose-100/95">
                Round 1: Dec 20 (Online) &bull; Round 2: Dec 23 (Campus Finale)
              </p>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center md:justify-end gap-x-6 gap-y-3 text-xs sm:text-sm font-semibold text-rose-100"
          >
            {ANCHOR_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.href);
                }}
                className="hover:text-white transition-colors"
              >
                {item.label}
              </a>
            ))}
            <a
              href="mailto:gdgoc@kce.ac.in"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C3ECF6] hover:bg-[#57CAFF] text-[#1E1E1E] font-bold border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] transition-colors"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>gdgoc@kce.ac.in</span>
            </a>
          </nav>
        </div>

        <GoogleColorBar />
      </footer>
    </div>
  );
}
