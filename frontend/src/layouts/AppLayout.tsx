import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Mail, Menu, X } from 'lucide-react';
import {
  GdgQuizChristmasIcon,
  GdgocLogo,
  GoogleColorBar,
  SnowWaveDivider,
} from '../components/FestiveDecorations';
import { SnowfallCanvas } from '../components/SnowfallCanvas';
import { AnimatedChristmasTree } from '../components/AnimatedChristmasTree';

const ANCHOR_LINKS = [
  { label: 'Register', href: '#register' },
  { label: 'About', href: '#about' },
  { label: 'Highlights', href: '#features' },
  { label: 'Schedule', href: '#schedule' },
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

            {/* Highlighted Separate Quiz Portal Pill with Animated GDG Christmas-Cap Icon */}
            <Link
              to="/quiz"
              className={`group relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border-[1.5px] border-[#1E1E1E] font-bold text-sm transition-all shadow-[0_2px_0_#1E1E1E] hover:-translate-y-0.5 ${
                location.pathname === '/quiz'
                  ? 'bg-[#FFE7A5] text-[#1E1E1E]'
                  : 'bg-[#E8F0FE] hover:bg-[#C3ECF6] text-[#1E1E1E]'
              }`}
            >
              <GdgQuizChristmasIcon />
              <span>Quiz</span>
              <span className="px-1.5 py-0.5 rounded-full bg-[#EA4335] text-white text-[10px] font-extrabold uppercase tracking-wider leading-none">
                R1
              </span>
            </Link>

            <a
              href="#register"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#register');
              }}
              className="gdg-btn-primary inline-flex items-center gap-1.5 px-5 py-2 rounded-full font-bold text-sm cursor-pointer"
            >
              <span>Register Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </nav>

          {/* Mobile Quiz + Register + Menu */}
          <div className="flex md:hidden items-center gap-1.5 shrink-0">
            <Link
              to="/quiz"
              className="inline-flex items-center gap-1 px-2.5 min-h-[38px] rounded-full border-[1.5px] border-[#1E1E1E] bg-[#E8F0FE] text-[#1E1E1E] font-bold text-[11px] shadow-[0_2px_0_#1E1E1E]"
            >
              <GdgQuizChristmasIcon className="w-4 h-4 shrink-0" />
              <span>Quiz</span>
            </Link>

            <a
              href="#register"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#register');
              }}
              className="gdg-btn-primary inline-flex items-center gap-1 px-3 min-h-[38px] rounded-full font-bold text-[11px]"
            >
              <span>Register</span>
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
          <Link
            to="/quiz"
            onClick={closeMobileMenu}
            className="flex items-center justify-between px-4 py-3 rounded-xl font-bold text-sm bg-[#E8F0FE] border-[1.5px] border-[#1E1E1E] text-[#1E1E1E]"
          >
            <span className="inline-flex items-center gap-2">
              <GdgQuizChristmasIcon />
              <span>Quiz Countdown</span>
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#EA4335] text-white text-[10px] font-extrabold uppercase">
              Round 1
            </span>
          </Link>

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
                Round 1: Dec 20 (Online) &bull; Round 2: Date will be announced soon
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
