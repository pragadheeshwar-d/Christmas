import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ListOrdered, Mail, Menu, PartyPopper, Trophy, X } from 'lucide-react';
import { GdgocLogo, GoogleColorBar } from '../components/FestiveDecorations';
import { FullScreenConfetti, triggerReplayConfetti } from '../components/FullScreenConfetti';

const NAV_LINKS = [
  { label: 'Top 3 Champions', href: '#podium', icon: Trophy },
  { label: 'All Teams List', href: '#teams-list', icon: ListOrdered },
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

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-3 min-w-0">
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

            <span className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EA] border border-[#34A853]/30 text-[#137333] text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#34A853] shrink-0" />
              <span>TECHXMAS 2026 &bull; OFFICIAL RESULTS</span>
            </span>
          </div>

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-2 text-sm">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToSection(item.href);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full font-semibold text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#F8F9FA] transition-colors whitespace-nowrap"
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.85} />
                  <span>{item.label}</span>
                </a>
              );
            })}

            <button
              type="button"
              onClick={triggerReplayConfetti}
              title="Replay Celebration"
              aria-label="Replay Celebration"
              className="ml-1 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FEF7E0] hover:bg-[#FEEFC3] border border-[#FBBC05]/50 text-[#B06000] font-semibold text-xs transition-colors cursor-pointer whitespace-nowrap"
            >
              <PartyPopper className="w-3.5 h-3.5 shrink-0" />
              <span>Replay Celebration</span>
            </button>
          </nav>

          {/* Mobile Replay + Menu */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={triggerReplayConfetti}
              title="Replay Celebration"
              aria-label="Replay Celebration"
              className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#FEF7E0] border border-[#FBBC05]/50 text-[#B06000] cursor-pointer shrink-0"
            >
              <PartyPopper className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-[#DADCE0] bg-white text-[#202124] hover:bg-[#F8F9FA] cursor-pointer shrink-0"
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
            className="w-8 h-8 rounded-lg bg-[#F8F9FA] hover:bg-[#E8EAED] border border-[#DADCE0] flex items-center justify-center text-[#202124] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          <div className="px-3 py-1.5 rounded-full bg-[#E6F4EA] border border-[#34A853]/30 text-[#137333] text-[10px] font-extrabold uppercase tracking-wider text-center">
            TECHXMAS 2026 &bull; OFFICIAL RESULTS
          </div>

          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  closeMobileMenu();
                  scrollToSection(item.href);
                }}
                className="flex items-center gap-2.5 px-4 py-3 rounded-xl font-semibold text-sm text-[#202124] hover:bg-[#F8F9FA] transition"
              >
                <Icon className="w-4 h-4 text-[#5F6368] shrink-0" strokeWidth={1.85} />
                <span>{item.label}</span>
              </a>
            );
          })}

          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              triggerReplayConfetti();
            }}
            className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl font-semibold text-sm bg-[#FEF7E0] border border-[#FBBC05]/50 text-[#B06000] cursor-pointer"
          >
            <PartyPopper className="w-4 h-4 shrink-0" />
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

          <a
            href="mailto:gdgoc@kce.ac.in"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F8F9FA] hover:bg-[#E8F0FE] hover:text-[#1A73E8] text-[#202124] border border-[#DADCE0] text-xs font-semibold transition-colors"
          >
            <Mail className="w-3.5 h-3.5 shrink-0" />
            <span>gdgoc@kce.ac.in</span>
          </a>
        </div>
        <GoogleColorBar />
      </footer>
    </div>
  );
}
