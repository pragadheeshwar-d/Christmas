import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home,
  Info,
  Calendar,
  ShieldCheck,
  BookOpen,
  Mail,
  ArrowRight,
  LogOut,
  Snowflake,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { GdgocLogo, GoogleColorBar } from '../components/FestiveDecorations';
import { SnowfallCanvas } from '../components/SnowfallCanvas';
import { AnimatedChristmasTree } from '../components/AnimatedChristmasTree';
import { TransitionProvider, useFrostNavigation } from '../contexts/TransitionContext';

function AppLayoutInner({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { navigateWithFrost } = useFrostNavigation();

  const [scrolled, setScrolled] = useState(false);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const openMobileMenu = () => {
    mobileDialogRef.current?.showModal();
  };

  const closeMobileMenu = () => {
    mobileDialogRef.current?.close();
  };

  const navItems = [
    { label: 'Home', to: '/', icon: Home, isActive: location.pathname === '/' },
    { label: 'About', to: '/about', icon: Info, isActive: location.pathname === '/about' },
    { label: 'Schedule', to: '/schedule', icon: Calendar, isActive: location.pathname === '/schedule' },
    { label: 'Rules', to: '/rules', icon: ShieldCheck, isActive: location.pathname === '/rules' },
    {
      label: 'Instructions',
      to: '/instructions',
      icon: BookOpen,
      isActive: location.pathname === '/instructions',
    },
    { label: 'Contact', to: '/contact', icon: Mail, isActive: location.pathname === '/contact' },
  ];

  const isAdminRoute = location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return <div className="min-h-screen bg-slate-950 text-slate-100">{children}</div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-900 relative">
      <SnowfallCanvas enabled={snowEnabled} density={50} />

      <header
        className={`no-print sticky top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-white/90 backdrop-blur-xl shadow-[0_10px_30px_-12px_rgba(14,116,144,0.18)] border-b border-sky-200/80'
            : 'bg-white/80 backdrop-blur-lg border-b border-sky-100'
        }`}
      >
        <GoogleColorBar className="h-1" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded-xl">
            <GdgocLogo />
          </Link>

          {/* Desktop Navigation with Animated Active Pill */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1 text-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  to={item.to}
                  className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full whitespace-nowrap font-semibold transition-colors ${
                    item.isActive
                      ? 'text-[#D92626]'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-sky-50/80'
                  }`}
                >
                  {item.isActive && (
                    <motion.span
                      layoutId="activeNavPill"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      className="absolute inset-0 rounded-full bg-red-50 border border-red-200/80 shadow-sm -z-10"
                    />
                  )}
                  <Icon className="w-3.5 h-3.5 opacity-85" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2.5 text-sm shrink-0">
            <motion.button
              type="button"
              onClick={() => setSnowEnabled((s) => !s)}
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.94 }}
              title={snowEnabled ? 'Pause snowfall' : 'Enable snowfall'}
              aria-label={snowEnabled ? 'Pause snowfall' : 'Enable snowfall'}
              className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-full border transition cursor-pointer ${
                snowEnabled
                  ? 'bg-sky-50 border-sky-200 text-sky-600 hover:bg-sky-100'
                  : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-slate-100'
              }`}
            >
              <Snowflake className="w-4 h-4" />
            </motion.button>

            {!user && (
              <>
                <motion.div whileHover={{ y: -1 }} whileTap={{ scale: 0.96 }}>
                  <Link
                    to="/login"
                    className="hidden sm:inline-flex items-center px-4 py-2 rounded-full border border-sky-300 bg-white hover:bg-sky-50 text-slate-800 font-semibold transition text-xs sm:text-sm shadow-xs"
                  >
                    Login
                  </Link>
                </motion.div>

                <motion.button
                  type="button"
                  onClick={() => navigateWithFrost('/register')}
                  whileHover={{ y: -1.5, scale: 1.02 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 22 }}
                  className="crimson-btn inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-bold text-xs sm:text-sm cursor-pointer"
                >
                  <span>Register Your Team</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </motion.button>
              </>
            )}

            {user?.role === 'PARTICIPANT' && (
              <>
                <span className="hidden sm:inline text-xs font-semibold px-3 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-sky-800">
                  {user.team?.name} ({user.team?.teamCode})
                </span>
                <Link
                  to="/instructions"
                  className="crimson-btn px-4 py-1.5 rounded-full font-bold text-xs sm:text-sm transition"
                >
                  Exam
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-slate-500 hover:text-[#D92626] transition cursor-pointer font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}

            {user?.role === 'ADMIN' && (
              <>
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sky-50 border border-sky-200 text-[#1967D2] hover:bg-sky-100 font-semibold text-xs sm:text-sm"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Organizer Console</span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-slate-500 hover:text-[#D92626] transition cursor-pointer font-medium"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={openMobileMenu}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl border border-sky-200 bg-white text-slate-700 hover:bg-sky-50 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Native Accessible Mobile Drawer Dialog */}
      <dialog
        ref={mobileDialogRef}
        aria-labelledby="mobile-nav-title"
        onClick={(e) => {
          if (e.target === mobileDialogRef.current) closeMobileMenu();
        }}
        className="m-0 ml-auto h-full max-h-none w-80 max-w-[85vw] bg-white text-slate-900 p-0 shadow-2xl border-l border-sky-200"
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

        <nav className="p-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={closeMobileMenu}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm transition ${
                  item.isActive
                    ? 'bg-red-50 text-[#D92626] border border-red-200'
                    : 'text-slate-700 hover:bg-sky-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}

          {!user && (
            <div className="pt-4 mt-4 border-t border-slate-100 space-y-2.5">
              <Link
                to="/login"
                onClick={closeMobileMenu}
                className="w-full py-2.5 px-4 rounded-full border border-sky-300 text-slate-800 font-semibold text-sm flex items-center justify-center"
              >
                Login
              </Link>
              <button
                type="button"
                onClick={() => {
                  closeMobileMenu();
                  navigateWithFrost('/register');
                }}
                className="crimson-btn w-full py-2.5 px-4 rounded-full font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Register Your Team</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </nav>
      </dialog>

      <main className="flex-1 relative z-10 overflow-x-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 48 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -48 }}
            transition={{ type: 'spring', stiffness: 95, damping: 18 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="no-print relative z-10 border-t border-sky-200/70 bg-white/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-3 font-semibold text-slate-700">
            <AnimatedChristmasTree size="compact" />
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#4285F4]" />
                  <span className="w-2 h-2 rounded-full bg-[#EA4335]" />
                  <span className="w-2 h-2 rounded-full bg-[#FBBC05]" />
                  <span className="w-2 h-2 rounded-full bg-[#34A853]" />
                </span>
                <span>GDGoC KCE × Christmas Tech Quest 2026</span>
              </div>
              <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                Test Your Knowledge. Celebrate the Spirit!
              </div>
            </div>
          </div>
          <div className="text-slate-500 font-medium">
            Dec 20 (Round 1 Online) &bull; Dec 22 (Campus Finale)
          </div>
        </div>
      </footer>
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <TransitionProvider>
      <AppLayoutInner>{children}</AppLayoutInner>
    </TransitionProvider>
  );
}
