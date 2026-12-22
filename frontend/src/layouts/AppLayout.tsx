import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Code2, Home, Info, Mail, Menu, MessageCircle, Star, X } from 'lucide-react';
import {
  GdgocLogo,
  GoogleColorBar,
} from '../components/FestiveDecorations';
import { SnowfallCanvas } from '../components/SnowfallCanvas';
import { WHATSAPP_GROUP_URL } from '../utils/round2PortalState';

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
              className="ml-1 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-sm shadow-xs transition-colors cursor-pointer"
            >
              <Code2 className="w-4 h-4 text-white shrink-0" />
              <span>Round 2</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </button>
          </nav>

          {/* Mobile Round 2 + Menu */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                navigate('/round2');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 min-h-[38px] rounded-full bg-[#1A73E8] text-white font-bold text-xs cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5 text-white shrink-0" />
              <span>Round 2</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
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
          <button
            type="button"
            onClick={() => {
              closeMobileMenu();
              navigate('/round2');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="w-full flex items-center justify-between px-4 py-3 rounded-xl font-bold text-sm bg-[#1A73E8] text-white cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Code2 className="w-4 h-4" />
              <span>Round 2</span>
            </span>
            <ArrowRight className="w-4 h-4" />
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
    </div>
  );
}
