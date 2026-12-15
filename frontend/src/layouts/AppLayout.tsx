import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  Info,
  Calendar,
  ShieldCheck,
  BookOpen,
  Mail,
  Users,
  ArrowRight,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Home', to: '/', icon: Home, isActive: location.pathname === '/' },
    { label: 'About Event', to: '/about', icon: Info, isActive: location.pathname === '/about' },
    { label: 'Schedule', to: '/schedule', icon: Calendar, isActive: location.pathname === '/schedule' },
    { label: 'Rules & Regulations', to: '/rules', icon: ShieldCheck, isActive: location.pathname === '/rules' },
    {
      label: 'Instructions',
      to: '/instructions',
      icon: BookOpen,
      isActive: location.pathname === '/instructions',
    },
    { label: 'Contact', to: '/contact', icon: Mail, isActive: location.pathname === '/contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-100">
      <header className="border-b border-amber-500/20 bg-[#060b18]/75 backdrop-blur-xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center shrink-0 group">
            <div>
              <span className="font-display font-extrabold tracking-wide bg-gradient-to-r from-amber-200 via-amber-300 to-amber-500 bg-clip-text text-transparent block leading-none text-base">
                Christmas Quiz
              </span>
              <span className="text-[10px] text-slate-400 font-semibold tracking-[0.2em] uppercase mt-0.5 block">
                2026
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1.5 text-sm">
            {navItems.map((item) => {
              const Icon = item.icon;
              const baseClasses = item.isActive
                ? 'px-3.5 py-1.5 rounded-full bg-amber-500/15 border border-amber-400/60 text-amber-200 font-medium shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                : 'px-3 py-1.5 rounded-full text-slate-300 hover:text-amber-200 hover:bg-white/5 transition';

              return (
                <Link key={item.label} to={item.to} className={`flex items-center gap-1.5 whitespace-nowrap ${baseClasses}`}>
                  <Icon className="w-3.5 h-3.5 opacity-85" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 text-sm shrink-0">
            {!user && (
              <>
                <Link
                  to="/login"
                  className="px-4 py-1.5 rounded-full border border-amber-400/35 text-amber-200 hover:bg-amber-500/10 hover:border-amber-400/60 font-medium transition text-xs sm:text-sm"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="gold-btn inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full font-semibold text-xs sm:text-sm transition"
                >
                  <span>Register Your Team</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </>
            )}

            {user?.role === 'PARTICIPANT' && (
              <>
                <span className="hidden sm:inline text-xs px-3 py-1 rounded-full bg-amber-950/60 border border-amber-500/40 text-amber-200">
                  {user.team?.name} ({user.team?.teamCode})
                </span>
                <Link
                  to="/instructions"
                  className="px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-amber-200 hover:bg-amber-500/30 transition font-medium"
                >
                  Exam
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-slate-400 hover:text-rose-400 transition cursor-pointer"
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
                  className="flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-medium"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Organizer Console</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-amber-500/15 bg-[#050914] py-5 text-center text-xs text-slate-500">
        Christmas Quiz 2026 &bull; Test Your Knowledge. Celebrate the Spirit!
      </footer>
    </div>
  );
}
