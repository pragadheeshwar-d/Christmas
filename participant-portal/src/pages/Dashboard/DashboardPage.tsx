import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Maximize2,
  Play,
  Users,
} from 'lucide-react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { GoogleChristmasTreeSvg, GoogleColorBar } from '../../components/common/GdgLogo';
import { TeamStatusDrawer } from '../../components/common/TeamStatusDrawer';
import { useDemoSession } from '../../services/demoSession';
import { QuizStatusBadge } from '../../components/common/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/StateViews';

const SINGLE_LINE_RULES = [
  {
    num: 1,
    bg: 'bg-[#EA4335] text-white',
    text: 'Tab switches, AI panels, or fullscreen exits are recorded and auto-submit at 3 warnings.',
  },
  {
    num: 2,
    bg: 'bg-[#4285F4] text-white',
    text: 'Questions test independent logical thinking—play fairly and solve on your own.',
  },
  {
    num: 3,
    bg: 'bg-[#FBBC05] text-[#202124]',
    text: 'All 30 questions are straightforward and designed to be solved within 30 seconds each.',
  },
  {
    num: 4,
    bg: 'bg-[#34A853] text-white',
    text: 'Each question auto-advances at 00:00, and your final score is averaged across 3 members.',
  },
];

export function DashboardPage() {
  const navigate = useNavigate();
  const [ackChecked, setAckChecked] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const {
    participant,
    dashboard,
    dashboardLoading,
    dashboardError,
    refreshDashboard,
    quizState,
    pushToast,
  } = useDemoSession();

  if (!participant) return null;

  if (dashboardLoading && !dashboard) {
    return (
      <PortalLayout>
        <LoadingState message="Loading your participant dashboard..." />
      </PortalLayout>
    );
  }

  if (dashboardError && !dashboard) {
    return (
      <PortalLayout>
        <ErrorState description={dashboardError} onRetry={() => void refreshDashboard()} />
      </PortalLayout>
    );
  }

  const quiz = dashboard?.quiz ?? null;

  const getMainAction = () => {
    switch (quizState) {
      case 'NOT_STARTED':
      case 'WAITING':
      case 'STARTING_SOON':
        return { label: 'Quiz Not Active Yet', to: '/exam', icon: Clock, isStart: false, disabled: true };
      case 'ACTIVE':
        return { label: 'Start Round 1 Quiz', to: '/exam', icon: Play, isStart: true, disabled: false };
      case 'ENDED':
      case 'COMPLETED':
        return { label: 'View Submission', to: '/submission', icon: CheckCircle2, isStart: false, disabled: false };
    }
  };

  const mainAction = getMainAction();
  const ActionIcon = mainAction.icon;

  const handleMainAction = async () => {
    if (mainAction.isStart) {
      try {
        if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        }
      } catch {
        pushToast({
          tone: 'warning',
          title: 'Fullscreen Not Active',
          description: 'Browser declined fullscreen. Use the Fullscreen button inside the exam.',
        });
      }
    }
    navigate(mainAction.to);
  };

  return (
    <PortalLayout>
      <div className="max-w-4xl mx-auto space-y-4">
        {/* 1. Compact Profile & Squad Card (No Pending Member Pills) */}
        <section className="bg-white border border-[#DADCE0] rounded-2xl shadow-xs overflow-hidden">
          <GoogleColorBar />
          <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <GoogleChristmasTreeSvg className="w-10 h-10 shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#202124] truncate">
                    {participant.fullName}
                  </h1>
                  <QuizStatusBadge status={quizState} />
                </div>
                <p className="text-sm md:text-[15px] text-[#5F6368] truncate">
                  {participant.email} &bull; Team: <strong className="text-[#202124]">{participant.teamName}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#1A73E8] border border-blue-200 font-mono text-xs font-bold">
                ID: {participant.teamId}
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="btn-spring px-3.5 py-1.5 rounded-full bg-[#F8F9FA] hover:bg-slate-100 border border-[#DADCE0] text-xs font-bold text-[#1A73E8] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Team Status &rarr;</span>
              </button>
            </div>
          </div>
        </section>

        {/* 2. Compact Test Overview + 4 Single-Line Rules + Start CTA */}
        {!quiz ? (
          <EmptyState
            title="No Examination Configured"
            description="The organizers have not configured an active examination yet. Please check back shortly."
          />
        ) : (
          <section className="bg-white border border-[#DADCE0] rounded-2xl shadow-xs p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                <Calendar className="w-5 h-5 text-[#4285F4] shrink-0" />
                <div className="min-w-0">
                  <span className="text-xs font-bold uppercase text-[#5F6368] block">Window</span>
                  <span className="font-bold text-[#202124] truncate block">Sun, Dec 20 &bull; 12 AM–11:59 PM</span>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                <Clock className="w-5 h-5 text-[#EA4335] shrink-0" />
                <div className="min-w-0">
                  <span className="text-xs font-bold uppercase text-[#5F6368] block">Format</span>
                  <span className="font-bold text-[#202124] truncate block">30 Shuffled Questions &bull; 30s</span>
                </div>
              </div>
              <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                <Users className="w-5 h-5 text-[#34A853] shrink-0" />
                <div className="min-w-0">
                  <span className="text-xs font-bold uppercase text-[#5F6368] block">Scoring</span>
                  <span className="font-bold text-[#202124] truncate block">3-Member Team Average</span>
                </div>
              </div>
            </div>

            {/* 4 Clean Single-Line Rules */}
            <div className="space-y-2">
              {SINGLE_LINE_RULES.map((rule) => (
                <div
                  key={rule.num}
                  className="py-2.5 px-4 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] flex items-center gap-3 text-[15px] md:text-base leading-relaxed text-[#202124]"
                >
                  <span
                    className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${rule.bg}`}
                  >
                    {rule.num}
                  </span>
                  <span className="font-medium lg:whitespace-nowrap truncate">{rule.text}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              {mainAction.isStart ? (
                <label className="flex items-center gap-2.5 text-sm md:text-[15px] text-[#202124] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ackChecked}
                    onChange={(e) => setAckChecked(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#1A73E8] shrink-0 cursor-pointer"
                  />
                  <span>I agree to fullscreen mode, 30s per-question timer, and fair-play rules.</span>
                </label>
              ) : (
                <span className="text-sm text-[#5F6368]">Your attempt status is synced with your squad.</span>
              )}

              <button
                type="button"
                disabled={mainAction.disabled || (mainAction.isStart && !ackChecked)}
                onClick={handleMainAction}
                className="btn-spring h-12 px-6 rounded-xl bg-[#EA4335] hover:bg-[#D92626] disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-base shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                {mainAction.isStart && <Maximize2 className="w-4 h-4 shrink-0" />}
                <ActionIcon className="w-4 h-4 shrink-0" />
                <span>{mainAction.label}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </section>
        )}
      </div>

      <TeamStatusDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </PortalLayout>
  );
}
