import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowLeft, Award, LogOut, Users } from 'lucide-react';
import { useDemoSession } from '../services/demoSession';
import { GdgLogo, GoogleColorBar } from '../components/common/GdgLogo';
import { SnowfallCanvas } from '../components/common/SnowfallCanvas';

export function ResultsLayout({ children }: { children: React.ReactNode }) {
  const { participant, logoutDemo } = useDemoSession();
  const navigate = useNavigate();

  const tabCls = ({ isActive }: { isActive: boolean }) =>
    `btn-spring inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold border transition ${
      isActive
        ? 'bg-[#4285F4] text-white border-[#4285F4] shadow-sm'
        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
    }`;

  return (
    <div className="min-h-screen flex flex-col relative">
      <SnowfallCanvas />
      <GoogleColorBar />

      <header className="sticky top-1.5 z-40 px-4 sm:px-6 pt-3">
        <div className="max-w-5xl mx-auto frost-card border border-sky-100 rounded-2xl shadow-sm px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3">
          <Link to="/dashboard" className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full border border-slate-200/80 flex items-center justify-center shrink-0">
              <GdgLogo className="w-8 h-8" />
            </div>
            <div className="min-w-0">
              <span className="block text-sm sm:text-base font-extrabold text-[#202124] truncate">
                GDGoC <span className="text-[#EA4335]">x Christmas</span>
              </span>
              <span className="block text-[11px] font-medium text-slate-500 truncate">
                TechXmas 2026 &bull; Results &amp; Live Standings
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className="btn-spring inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Lobby
            </Link>
            {participant && (
              <button
                type="button"
                onClick={() => {
                  logoutDemo();
                  navigate('/login', { replace: true });
                }}
                className="btn-spring inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-[#EA4335] hover:bg-red-100 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-slide-x">
        <div className="flex flex-wrap items-center gap-2" role="navigation" aria-label="Results Navigation">
          <NavLink to="/results/individual" className={tabCls}>
            <Award className="w-4 h-4" />
            Individual Result
          </NavLink>
          <NavLink to="/results/team" className={tabCls}>
            <Users className="w-4 h-4" />
            Your Team Status
          </NavLink>
        </div>

        {children}
      </main>

      <footer className="relative z-10 py-4 px-4 text-center text-xs text-slate-500">
        GDGoC KCE x Christmas &bull; TechXmas 2026 Round 1 Portal
      </footer>
    </div>
  );
}
