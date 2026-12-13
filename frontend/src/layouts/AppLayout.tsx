import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070d1b] text-slate-100">
      <header className="border-b border-emerald-900/50 bg-[#0b1326]/90 backdrop-blur sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-emerald-500 to-amber-500 flex items-center justify-center text-[#070d1b] shadow-lg shadow-emerald-950/50">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold tracking-tight text-slate-100 block leading-none">
                Christmas Tech Quest
              </span>
              <span className="text-[11px] text-amber-400/90 font-medium tracking-wider uppercase">
                Operation: Save Christmas
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-4 text-sm">
            {!user && (
              <>
                <Link to="/register" className="text-slate-300 hover:text-emerald-400 transition">
                  Register Team
                </Link>
                <Link
                  to="/login"
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium transition"
                >
                  Login
                </Link>
              </>
            )}

            {user?.role === 'PARTICIPANT' && (
              <>
                <span className="hidden sm:inline text-xs px-2.5 py-1 rounded-full bg-emerald-950 border border-emerald-700/50 text-emerald-300">
                  {user.team?.name} ({user.team?.teamCode})
                </span>
                <Link to="/instructions" className="text-slate-300 hover:text-emerald-400">
                  Exam
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            )}

            {user?.role === 'ADMIN' && (
              <>
                <Link
                  to="/admin"
                  className="flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-medium"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Organizer Console</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        Christmas Tech Quest &bull; Operation: Save Christmas &bull; Official Qualifier Platform
      </footer>
    </div>
  );
}
