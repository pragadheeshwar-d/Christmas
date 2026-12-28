import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { GdgocLogo, GoogleColorBar } from '../components/FestiveDecorations';
import { FullScreenConfetti, triggerReplayConfetti } from '../components/FullScreenConfetti';
import {
  GeminiSparkleIcon,
  GoogleArrowForwardIcon,
  GoogleCloseIcon,
  GoogleGroupsIcon,
  GoogleHeartIcon,
  GoogleMailIcon,
  GooglePaletteSparkleIcon,
  GoogleRankedListIcon,
  GoogleVerifiedCheckIcon,
} from '../components/GdgMaterialIcons';
import { WHATSAPP_GROUP_URL } from '../utils/round2PortalState';

const NAV_LINKS = [
  { label: 'Nano Banana Gallery', href: '#podium', Icon: GooglePaletteSparkleIcon },
  { label: 'All Teams List', href: '#teams-list', Icon: GoogleRankedListIcon },
  { label: 'Vote of Thanks', href: '#vote-of-thanks', Icon: GoogleHeartIcon },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);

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
    if (location.pathname !== '/' && location.pathname !== '/leaderboard') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const isAdminRoute = location.pathname.startsWith('/admin');
  if (isAdminRoute) {
    return <div className="min-h-screen bg-slate-950 text-slate-100">{children}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#202124] relative overflow-x-hidden">
      {/* Unclipped Full-Viewport Celebration Confetti Canvas */}
      <FullScreenConfetti />

      {/* Crisp Sticky White Google Material Header */}
      <header
        className={`no-print sticky top-0 z-40 transition-shadow duration-200 bg-[#FFFFFF]/95 backdrop-blur-sm border-b border-[#E8EAED] ${
          scrolled ? 'shadow-sm' : ''
        }`}
      >
        <GoogleColorBar />

        <div className="max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 min-w-0 shrink-0">
            <a
              href="#podium"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#podium');
              }}
              className="shrink-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <GdgocLogo variant="light" />
            </a>

            <span className="hidden min-[1420px]:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EA] border border-[#34A853]/30 text-[#137333] text-[11px] font-semibold uppercase tracking-wider whitespace-nowrap shrink-0">
              <GoogleVerifiedCheckIcon className="w-3.5 h-3.5 shrink-0" />
              <span>TECHXMAS 2026 &bull; OFFICIAL RESULTS</span>
            </span>
          </div>

          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-1 xl:gap-1.5 text-sm min-w-0">
            {NAV_LINKS.map((item) => {
              const Icon = item.Icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.href);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 xl:px-3 py-1.5 rounded-full font-semibold text-[#5F6368] hover:text-[#202124] hover:bg-[#F1F3F4] transition-all duration-200 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </a>
              );
            })}

            <button
              type="button"
              onClick={triggerReplayConfetti}
              title="Replay Celebration"
              aria-label="Replay Celebration"
              className="group relative ml-1 inline-flex items-center justify-center gap-1.5 px-2.5 xl:px-4 py-2 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-sm shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer whitespace-nowrap overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] focus-visible:ring-offset-2 shrink-0"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent"
              />
              <GeminiSparkleIcon className="w-4 h-4 shrink-0 relative z-10" color="#FFFFFF" />
              <span className="hidden xl:inline relative z-10">Replay Celebration</span>
            </button>

            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#34A853] hover:bg-[#2D9147] text-white font-semibold text-xs xl:text-sm rounded-full px-3.5 xl:px-4 py-2 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34A853] focus-visible:ring-offset-2"
            >
              <GoogleGroupsIcon className="w-4 h-4 shrink-0" color="#FFFFFF" />
              <span>Join Future Events Group</span>
              <GoogleArrowForwardIcon className="w-3.5 h-3.5 shrink-0" />
            </a>
          </nav>

          {/* Mobile / Tablet Actions */}
          <div className="flex lg:hidden items-center gap-1.5 shrink-0">
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Join Future Events Group"
              className="inline-flex items-center gap-1 sm:gap-1.5 bg-[#34A853] hover:bg-[#2D9147] text-white font-semibold text-xs rounded-full px-2.5 sm:px-3.5 h-9 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34A853]"
            >
              <GoogleGroupsIcon className="w-3.5 h-3.5 shrink-0" color="#FFFFFF" />
              <span className="hidden sm:inline">Join Future Events Group</span>
              <span className="hidden min-[380px]:inline sm:hidden">Join Group</span>
              <span className="min-[380px]:hidden">Join</span>
              <GoogleArrowForwardIcon className="w-3 h-3 shrink-0" />
            </a>

            <button
              type="button"
              onClick={triggerReplayConfetti}
              title="Replay Celebration"
              aria-label="Replay Celebration"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white shadow-sm transition-all duration-200 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <GeminiSparkleIcon className="w-4 h-4 shrink-0" color="#FFFFFF" />
            </button>

            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#DADCE0] bg-white text-[#202124] hover:bg-[#F1F3F4] transition-colors cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <Menu className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <dialog
        ref={mobileDialogRef}
        aria-labelledby="mobile-nav-title"
        onClick={(e) => {
          if (e.target === mobileDialogRef.current) closeMobileMenu();
        }}
        className="m-0 ml-auto h-full max-h-none w-72 max-w-[85vw] bg-white text-[#202124] p-0 shadow-2xl border-l border-[#DADCE0]"
      >
        <GoogleColorBar />
        <div className="p-5 flex items-center justify-between border-b border-[#E8EAED]">
          <div id="mobile-nav-title">
            <GdgocLogo compact variant="light" />
          </div>
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
            className="w-9 h-9 rounded-full bg-white hover:bg-[#F1F3F4] border border-[#DADCE0] flex items-center justify-center text-[#202124] cursor-pointer transition-colors"
          >
            <GoogleCloseIcon className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          <div className="inline-flex w-full items-center justify-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E6F4EA] border border-[#34A853]/30 text-[#137333] text-[10px] font-semibold uppercase tracking-wider">
            <GoogleVerifiedCheckIcon className="w-3.5 h-3.5 shrink-0" />
            <span>TECHXMAS 2026 &bull; OFFICIAL RESULTS</span>
          </div>

          {NAV_LINKS.map((item) => {
            const Icon = item.Icon;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  closeMobileMenu();
                  scrollToSection(item.href);
                }}
                className="flex items-center gap-2.5 px-4 py-3 rounded-full font-semibold text-sm text-[#202124] hover:bg-[#F1F3F4] transition-colors"
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </a>
            );
          })}

          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMobileMenu}
            className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#34A853] hover:bg-[#2D9147] text-white font-semibold text-sm shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all"
          >
            <GoogleGroupsIcon className="w-4 h-4 shrink-0" color="#FFFFFF" />
            <span>Join Future Events Group</span>
            <GoogleArrowForwardIcon className="w-3.5 h-3.5 shrink-0" />
          </a>

          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              triggerReplayConfetti();
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full font-semibold text-sm bg-[#1A73E8] hover:bg-[#1557B0] text-white shadow-sm transition-all duration-200 cursor-pointer"
          >
            <GeminiSparkleIcon className="w-4 h-4 shrink-0" color="#FFFFFF" />
            <span>Replay Celebration</span>
          </button>
        </nav>
      </dialog>

      <main className="flex-1 relative z-10 overflow-x-hidden">{children}</main>

      {/* Clean Minimal GDGoC KCE Footer */}
      <footer className="no-print relative z-10 bg-[#FFFFFF] border-t border-[#E8EAED] text-[#5F6368]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <GdgocLogo compact variant="light" />
            <span className="hidden sm:inline text-[#DADCE0]">|</span>
            <p className="text-xs sm:text-sm font-medium text-[#5F6368]">
              Google Developer Groups on Campus &bull; Karpagam College of Engineering
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={WHATSAPP_GROUP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#34A853] hover:bg-[#2D9147] text-white shadow-sm hover:shadow-md hover:-translate-y-0.5 text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#34A853]"
            >
              <GoogleGroupsIcon className="w-3.5 h-3.5 shrink-0" color="#FFFFFF" />
              <span>Future Events Group</span>
              <GoogleArrowForwardIcon className="w-3 h-3 shrink-0" />
            </a>

            <a
              href="mailto:gdgoc@kce.ac.in"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#F8F9FA] text-[#202124] border border-[#DADCE0] hover:border-[#4285F4] shadow-xs hover:-translate-y-0.5 text-xs font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <GoogleMailIcon className="w-4 h-4 shrink-0" />
              <span>gdgoc@kce.ac.in</span>
            </a>
          </div>
        </div>
        <GoogleColorBar />
      </footer>
    </div>
  );
}
