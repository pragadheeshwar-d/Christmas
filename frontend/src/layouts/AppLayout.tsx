import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, Menu, X } from 'lucide-react';
import { GdgocLogo, GoogleColorBar, SnowWaveDivider } from '../components/FestiveDecorations';
import { SnowfallCanvas } from '../components/SnowfallCanvas';
import { AnimatedChristmasTree } from '../components/AnimatedChristmasTree';

const ANCHOR_LINKS = [
  { label: 'Register', href: '#register' },
  { label: 'About', href: '#about' },
  { label: 'Features', href: '#features' },
  { label: 'Schedule', href: '#schedule' },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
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
    <div className="min-h-screen flex flex-col bg-transparent text-slate-900 relative overflow-x-clip">
      {/* Full-Page Continuous Snowfall (GPU-batched, reduced-motion aware) */}
      <SnowfallCanvas enabled={true} density={64} />

      {/* Minimal Sticky Navbar (No Login Button) */}
      <header
        className={`no-print sticky top-0 z-40 transition-colors duration-200 ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-[0_8px_24px_-12px_rgba(14,116,144,0.16)] border-b border-sky-200/80'
            : 'bg-white/90 backdrop-blur-sm border-b border-sky-100'
        }`}
      >
        <GoogleColorBar className="h-1" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="shrink-0 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <GdgocLogo />
          </a>

          {/* Smooth-Scroll Anchor Links + Single Register Now CTA */}
          <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-6 text-sm">
            {ANCHOR_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection(item.href);
                }}
                className="font-semibold text-slate-600 hover:text-[#C81E1E] transition-colors"
              >
                {item.label}
              </a>
            ))}

            <motion.a
              href="#register"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#register');
              }}
              whileHover={{ y: -1.5, scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 420, damping: 22 }}
              className="crimson-btn inline-flex items-center gap-1.5 px-5 py-2 rounded-full font-bold text-sm cursor-pointer"
            >
              <span>Register Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </motion.a>
          </nav>

          {/* Mobile Register + Menu */}
          <div className="flex md:hidden items-center gap-2">
            <a
              href="#register"
              onClick={(e) => {
                e.preventDefault();
                scrollToSection('#register');
              }}
              className="crimson-btn inline-flex items-center gap-1 px-4 py-1.5 rounded-full font-bold text-xs"
            >
              <span>Register Now</span>
            </a>

            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl border border-sky-200 bg-white text-slate-700 hover:bg-sky-50 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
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
        className="m-0 ml-auto h-full max-h-none w-72 max-w-[85vw] bg-white text-slate-900 p-0 shadow-2xl border-l border-sky-200"
      >
        <GoogleColorBar />
        <div className="p-5 flex items-center justify-between border-b border-slate-100">
          <div id="mobile-nav-title">
            <GdgocLogo compact />
          </div>
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close navigation menu"
            className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {ANCHOR_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                closeMobileMenu();
                scrollToSection(item.href);
              }}
              className="block px-4 py-3 rounded-xl font-semibold text-sm text-slate-700 hover:bg-sky-50 hover:text-[#C81E1E] transition"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </dialog>

      <main className="flex-1 relative z-10 overflow-x-hidden">{children}</main>

      {/* Snow-Capped Traditional Christmas Footer */}
      <footer className="no-print relative z-10 bg-gradient-to-b from-[#B91C1C] to-[#991B1B] text-white">
        <SnowWaveDivider fill="#FFFDF9" flip />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8 text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <AnimatedChristmasTree size="compact" />
            <div>
              <div className="flex flex-wrap items-baseline justify-center sm:justify-start gap-x-2 gap-y-0.5">
                <span className="font-display font-black text-lg sm:text-xl tracking-tight text-white">
                  TechXmas <span className="font-festive text-[#FEF08A]">2026</span>
                </span>
                <span className="text-xs sm:text-sm font-semibold text-rose-100">
                  &middot; by GDGoC KCE
                </span>
              </div>
              <p className="text-xs sm:text-sm text-rose-100/95 mt-1">
                Help Santa and Save Christmas &bull; Round 1: Dec 20 (Online) &bull; Round 2: Date will be announced soon
              </p>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center md:justify-end gap-x-5 gap-y-3 text-xs sm:text-sm font-semibold text-rose-100"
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
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>Support: gdgoc@kce.ac.in</span>
            </a>
          </nav>
        </div>

        <GoogleColorBar className="h-1" />
      </footer>
    </div>
  );
}
