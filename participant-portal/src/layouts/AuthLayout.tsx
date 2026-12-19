import { GdgLogo, GoogleColorBar } from '../components/common/GdgLogo';
import { SnowfallCanvas } from '../components/common/SnowfallCanvas';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-between relative overflow-x-hidden">
      <SnowfallCanvas />
      <GoogleColorBar />

      <header className="relative z-20 pt-4 px-4 sm:px-6">
        <div className="max-w-5xl mx-auto frost-card border border-sky-100 rounded-2xl shadow-sm px-4 py-2.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border border-slate-200/80 flex items-center justify-center shrink-0">
              <GdgLogo className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm sm:text-base font-extrabold tracking-tight text-[#202124]">
                  GDGoC <span className="text-[#EA4335]">x Christmas</span>
                </span>
                <span className="hidden sm:inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#E0F2FE] text-sky-800 border border-sky-200">
                  TechXmas 2026
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Christmas Tech Quest 2026 &bull; Round 1 Quiz Portal
              </p>
            </div>
          </div>
          <span className="text-[11px] font-bold text-[#34A853] bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            GDG On Campus KCE
          </span>
        </div>
      </header>

      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-lg animate-slide-x">{children}</div>
      </main>

      <footer className="relative z-10 py-4 px-4 text-center text-xs text-slate-500">
        GDGoC KCE x Christmas &bull; TechXmas 2026 Round 1 Portal
      </footer>
    </div>
  );
}
