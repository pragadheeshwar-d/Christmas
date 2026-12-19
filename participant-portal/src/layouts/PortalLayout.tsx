import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ChevronDown, LogOut, Menu, Trophy, User, X } from 'lucide-react';
import { useDemoSession } from '../services/demoSession';
import { FairyLightGarland, GdgLogo, GoogleColorBar } from '../components/common/GdgLogo';
import { SnowfallCanvas } from '../components/common/SnowfallCanvas';
import { ConnectionIndicator } from '../components/common/ConnectionIndicator';
import { NetworkDisconnectedBanner, SessionExpiredState } from '../components/common/StateViews';
import { TeamStatusDrawer } from '../components/common/TeamStatusDrawer';

export function PortalLayout({ children }: { children: React.ReactNode }) {
  const { participant, logoutDemo, isOffline, setIsOffline, isSessionExpired } = useDemoSession();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [teamDrawerOpen, setTeamDrawerOpen] = useState(false);

  const handleLogout = () => {
    logoutDemo();
    navigate('/login', { replace: true });
  };

  const navLinkCls = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-1.5 rounded-xl text-xs font-bold transition ${
      isActive
        ? 'bg-[#4285F4] text-white shadow-xs'
        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
    }`;

  return (
    <div className="min-h-screen flex flex-col relative bg-[#F8F9FA] overflow-x-hidden">
      <SnowfallCanvas />
      <GoogleColorBar />

      <header className="sticky top-1 z-40 bg-white/95 backdrop-blur-md border-b border-[#DADCE0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2">
          <Link to="/dashboard" className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full border border-[#DADCE0] flex items-center justify-center shrink-0">
              <GdgLogo className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs sm:text-sm font-extrabold tracking-tight text-[#202124] truncate">
                  GDGoC <span className="text-[#4285F4]">KCE</span> &times;{' '}
                  <span className="text-[#EA4335]">Christmas</span>
                </span>
                <span className="hidden sm:inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F8F9FA] text-[#5F6368] border border-[#DADCE0]">
                  TechXmas 2026
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium truncate">
                Round 1 Online Quiz Portal
              </p>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-1" aria-label="Portal Navigation">
            <NavLink to="/dashboard" className={navLinkCls}>
              Lobby
            </NavLink>
            <button
              type="button"
              onClick={() => setTeamDrawerOpen(true)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
            >
              Team Status
            </button>
            <NavLink to="/leaderboard" className={navLinkCls}>
              Leaderboard
            </NavLink>
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <ConnectionIndicator isOffline={isOffline} />
            </div>

            {participant && (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setMenuOpen((o) => !o)}
                  aria-expanded={menuOpen}
                  aria-label="Participant profile menu"
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 transition cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#4285F4]" />
                  <span className="hidden sm:inline max-w-[120px] truncate">{participant.fullName}</span>
                  <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-blue-50 text-[#4285F4]">
                    {participant.teamId}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 mt-2 w-60 bg-white border border-sky-100 rounded-2xl shadow-xl p-2 z-50">
                    <div className="px-3 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-slate-900 truncate">{participant.fullName}</p>
                      <p className="text-[11px] text-slate-500 truncate">{participant.email}</p>
                      <p className="text-[11px] text-[#34A853] font-semibold mt-0.5">
                        Member {participant.memberPosition} &bull; {participant.teamName}
                      </p>
                    </div>
                    <Link
                      to="/results/individual"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 rounded-xl mt-1"
                    >
                      <Trophy className="w-3.5 h-3.5 text-[#FBBC05]" />
                      Individual Result
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-[#EA4335] hover:bg-red-50 rounded-xl mt-1 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileNavOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
            >
              {mobileNavOpen ? <X className="w-4 h-4 shrink-0" /> : <Menu className="w-4 h-4 shrink-0" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden max-w-5xl mx-auto mt-2 bg-white border border-[#DADCE0] rounded-2xl shadow-md px-4 py-3 flex flex-col gap-1.5">
            <NavLink to="/dashboard" onClick={() => setMobileNavOpen(false)} className={navLinkCls}>
              Lobby
            </NavLink>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                setTeamDrawerOpen(true);
              }}
              className="text-left px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
            >
              Team Status
            </button>
            <NavLink to="/leaderboard" onClick={() => setMobileNavOpen(false)} className={navLinkCls}>
              Leaderboard
            </NavLink>
          </div>
        )}
        <FairyLightGarland />
      </header>

      <main className="relative z-10 flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4 animate-slide-x">
        {isOffline && <NetworkDisconnectedBanner onRetry={() => setIsOffline(false)} />}
        {isSessionExpired ? <SessionExpiredState onRelogin={handleLogout} /> : children}
      </main>

      <TeamStatusDrawer open={teamDrawerOpen} onClose={() => setTeamDrawerOpen(false)} />

      <footer className="relative z-10 py-3 px-4 text-center text-xs text-[#5F6368] border-t border-[#DADCE0] bg-white/90">
        GDGoC KCE &times; Christmas &bull; TechXmas 2026 &nbsp;|&nbsp; Support:{' '}
        <a href="mailto:gdgoc@kce.ac.in" className="font-semibold text-[#1A73E8] hover:underline">
          gdgoc@kce.ac.in
        </a>
      </footer>
    </div>
  );
}
