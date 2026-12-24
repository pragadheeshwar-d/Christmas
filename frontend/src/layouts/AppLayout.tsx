import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Home, ImagePlus, Info, Mail, Menu, MessageCircle, Sparkles, Star, X } from 'lucide-react';
import { AnimatedChristmasTree } from '../components/AnimatedChristmasTree';
import {
  GdgocLogo,
  GoogleColorBar,
} from '../components/FestiveDecorations';
import { SnowfallCanvas } from '../components/SnowfallCanvas';
import { ROUND2_PORTAL_URL, WHATSAPP_GROUP_URL } from '../utils/round2PortalState';

const NAV_LINKS = [
  { label: 'Home', href: '#top', icon: Home },
  { label: 'About', href: '#about', icon: Info },
  { label: 'Highlights', href: '#features', icon: Star },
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

          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-2 lg:gap-3 text-sm">
            {NAV_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    if (item.href === '#top') {
                      if (location.pathname !== '/') navigate('/');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                      scrollToSection(item.href);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#F8F9FA] transition-colors"
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.85} />
                  <span>{item.label}</span>
                </a>
              );
            })}

            <button
              type="button"
              onClick={() => {
                navigate('/round2');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold transition-colors cursor-pointer ${
                location.pathname === '/round2'
                  ? 'text-[#1A73E8] bg-[#E8F0FE]'
                  : 'text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#F8F9FA]'
              }`}
            >
              <Sparkles className="w-4 h-4 shrink-0" strokeWidth={1.85} />
              <span>Round 2 Rules</span>
            </button>

            <a
              href={ROUND2_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#4285F4] hover:bg-[#1A73E8] text-white font-semibold text-sm shadow-xs transition-colors cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 text-white shrink-0" />
              <span>Submission Portal</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </a>
          </nav>

          {/* Mobile Round 2 Submission Portal + Menu */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <a
              href={ROUND2_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-full bg-[#4285F4] hover:bg-[#1A73E8] text-white font-bold text-xs cursor-pointer"
            >
              <ImagePlus className="w-3.5 h-3.5 text-white shrink-0" />
              <span>Submission Portal</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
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
            href={ROUND2_PORTAL_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMobileMenu}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl font-bold text-sm bg-[#4285F4] hover:bg-[#1A73E8] text-white cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <ImagePlus className="w-4 h-4" />
              <span>Submission Portal</span>
            </span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              navigate('/round2');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl font-semibold text-sm text-[#202124] hover:bg-[#F8F9FA] transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-[#4285F4] shrink-0" strokeWidth={1.85} />
            <span>Round 2 Rules</span>
          </button>

          {NAV_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  closeMobileMenu();
                  if (item.href === '#top') {
                    if (location.pathname !== '/') navigate('/');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  } else {
                    scrollToSection(item.href);
                  }
                }}
                className="flex items-center gap-2.5 px-4 py-3 rounded-xl font-semibold text-sm text-[#202124] hover:bg-[#F8F9FA] transition"
              >
                <Icon className="w-4 h-4 text-[#5F6368] shrink-0" strokeWidth={1.85} />
                <span>{item.label}</span>
              </a>
            );
          })}
        </nav>
      </dialog>

      <main className="flex-1 relative z-10 overflow-x-hidden">{children}</main>

      {/* Balanced Festive Red Christmas Footer with Official GDG On Campus Lockup */}
      <footer className="no-print relative z-10 bg-[radial-gradient(ellipse_at_top,_#EA4335_0%,_#D93025_55%,_#B31412_100%)] text-white">
        <GoogleColorBar />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-8 flex flex-col lg:flex-row items-center justify-between gap-6 text-center lg:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <AnimatedChristmasTree size="compact" />
            <div className="space-y-1.5">
              <div className="inline-flex rounded-xl bg-white border-[1.5px] border-[#1E1E1E] px-3 py-1.5 shadow-[0_2px_0_rgba(30,30,30,0.2)]">
                <GdgocLogo variant="light" />
              </div>
              <div className="text-xs sm:text-sm text-rose-50">
                <strong className="text-[#FFE7A5]">TechXmas 2026</strong> &bull; by GDGoC KCE
                &bull; Help Santa and Save Christmas &bull;{' '}
                <span className="font-mono-code text-[#C3ECF6] font-bold">#GDGOnCampus</span>
              </div>
              <p className="text-xs text-rose-100/95">
                Round 2 Online Finale &bull; Friday, December 25, 2026 (12:00 AM &ndash; 11:59 PM IST)
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center lg:items-end gap-3">
            <nav
              aria-label="Footer navigation"
              className="flex flex-wrap items-center justify-center lg:justify-end gap-x-5 gap-y-2 text-xs sm:text-sm font-semibold text-rose-50"
            >
              {NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    if (item.href === '#top') {
                      if (location.pathname !== '/') navigate('/');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                      scrollToSection(item.href);
                    }
                  }}
                  className="hover:text-white transition-colors"
                >
                  {item.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  navigate('/round2');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="hover:text-white transition-colors cursor-pointer"
              >
                Round 2 Rules
              </button>
            </nav>

            <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2.5 text-xs sm:text-sm">
              <a
                href={ROUND2_PORTAL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#4285F4] hover:bg-[#1A73E8] text-white font-bold border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] transition-colors"
              >
                <span>Submission Portal</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" />
              </a>
              <a
                href={WHATSAPP_GROUP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#CCF6C5] hover:bg-[#5CDB6D] text-[#1E1E1E] font-bold border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                <span>WhatsApp Group</span>
              </a>
              <a
                href="mailto:gdgoc@kce.ac.in"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#F8F9FA] text-[#1E1E1E] font-bold border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#4285F4] shrink-0" />
                <span>gdgoc@kce.ac.in</span>
              </a>
            </div>
          </div>
        </div>

        <GoogleColorBar />
      </footer>
    </div>
  );
}
