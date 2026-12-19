import { FairyLightGarland, GdgLogo, GoogleColorBar } from '../components/common/GdgLogo';
import { ConnectionIndicator } from '../components/common/ConnectionIndicator';
import { NetworkDisconnectedBanner } from '../components/common/StateViews';

interface ExamLayoutProps {
  quizTitle: string;
  participantName: string;
  teamId: string;
  isOffline: boolean;
  onReconnect: () => void;
  timerNode: React.ReactNode;
  children: React.ReactNode;
  footerNode: React.ReactNode;
}

export function ExamLayout({
  quizTitle,
  participantName,
  teamId,
  isOffline,
  onReconnect,
  timerNode,
  children,
  footerNode,
}: ExamLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#202124] exam-no-select overflow-x-hidden">
      <GoogleColorBar />
      <FairyLightGarland />

      <header className="sticky top-1.5 z-30 px-3 sm:px-6 pt-2">
        <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-md border border-[#DADCE0] rounded-2xl shadow-xs px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full border border-slate-200/80 flex items-center justify-center shrink-0">
              <GdgLogo className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-[#202124]">
                  GDGoC <span className="text-[#EA4335]">x Christmas</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-50 border border-red-200 text-[#EA4335] text-[10px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#EA4335] animate-ping" />
                  Quiz In Progress
                </span>
              </div>
              <h1 className="text-xs sm:text-sm font-bold text-slate-700 truncate">{quizTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3.5 flex-wrap">
            <div className="hidden lg:flex items-center gap-2 text-xs text-slate-600 bg-[#F8F9FA] border border-slate-200 rounded-xl px-3 py-1.5">
              <span className="font-bold text-[#202124]">{participantName}</span>
              <span className="text-slate-300">|</span>
              <span className="font-mono font-bold text-[#4285F4]">{teamId}</span>
            </div>

            {timerNode}

            <ConnectionIndicator isOffline={isOffline} />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6 space-y-4">
        {isOffline && <NetworkDisconnectedBanner onRetry={onReconnect} />}
        {children}
      </main>

      <footer className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-md border-t border-[#DADCE0]">
        <div className="max-w-4xl mx-auto px-3 sm:px-6 py-2.5 space-y-1.5">
          {footerNode}
          <div className="text-center text-[11px] text-[#5F6368] pt-1 border-t border-[#DADCE0]/50">
            GDGoC KCE &times; Christmas &bull; TechXmas 2026 &nbsp;|&nbsp; Support:{' '}
            <a href="mailto:gdgoc@kce.ac.in" className="font-semibold text-[#1A73E8] hover:underline">
              gdgoc@kce.ac.in
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
