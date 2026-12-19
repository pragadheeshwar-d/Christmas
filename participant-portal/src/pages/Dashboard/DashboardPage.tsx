import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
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
import { useDemoSession } from '../../services/demoSession';
import { QuizStatusBadge } from '../../components/common/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../../components/common/StateViews';

export function DashboardPage() {
  const navigate = useNavigate();
  const [ackChecked, setAckChecked] = useState(false);
  const {
    participant,
    dashboard,
    dashboardLoading,
    dashboardError,
    refreshDashboard,
    quizState,
    teamProgress,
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

  const submittedCount =
    dashboard?.teamProgress.completedMembers ??
    teamProgress.filter((m) => m.submissionStatus === 'SUBMITTED').length;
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
        {/* 1. Mini Compact Profile & Squad Header Card */}
        <section className="bg-white border border-[#DADCE0] rounded-2xl shadow-xs overflow-hidden">
          <GoogleColorBar />
          <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DADCE0]/70">
            <div className="flex items-center gap-3 min-w-0">
              <GoogleChristmasTreeSvg className="w-10 h-10 shrink-0" />
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-base sm:text-lg font-extrabold text-[#202124] truncate">
                    {participant.fullName}
                  </h1>
                  <QuizStatusBadge status={quizState} />
                </div>
                <p className="text-xs text-[#5F6368] truncate">
                  {participant.email} &bull; Team: <strong className="text-[#202124]">{participant.teamName}</strong>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#1A73E8] border border-blue-200 font-mono text-xs font-bold">
                ID: {participant.teamId}
              </span>
              <Link
                to="/results/team"
                className="px-3 py-1 rounded-full bg-[#F8F9FA] hover:bg-slate-100 border border-[#DADCE0] text-xs font-semibold text-[#202124] inline-flex items-center gap-1"
              >
                <Users className="w-3.5 h-3.5 text-[#4285F4]" />
                <span>Squad ({submittedCount}/3)</span>
              </Link>
            </div>
          </div>

          <div className="px-5 py-2.5 bg-[#F8F9FA] flex flex-wrap items-center gap-2">
            {teamProgress.map((m) => {
              const statusLabel =
                m.submissionStatus === 'SUBMITTED'
                  ? 'Done'
                  : m.quizStatus === 'IN_PROGRESS'
                    ? 'Active'
                    : 'Pending';
              const dotCls =
                m.submissionStatus === 'SUBMITTED'
                  ? 'bg-[#34A853]'
                  : m.quizStatus === 'IN_PROGRESS'
                    ? 'bg-[#FBBC05]'
                    : 'bg-slate-400';
              return (
                <span
                  key={m.memberId}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#DADCE0] text-[11px]"
                >
                  <span className={`w-2 h-2 rounded-full shrink-0 ${dotCls}`} />
                  <span className="font-semibold text-[#202124]">{m.fullName}</span>
                  <span className="text-[#5F6368]">
                    ({m.memberPosition === 1 ? 'M1 • Captain' : `M${m.memberPosition}`}) &bull; {statusLabel}
                  </span>
                </span>
              );
            })}
          </div>
        </section>

        {/* 2. Compact Test Overview + 4 Fair-Play Rules + Start CTA */}
        {!quiz ? (
          <EmptyState
            title="No Examination Configured"
            description="The organizers have not configured an active examination yet. Please check back shortly."
          />
        ) : (
          <section className="bg-white border border-[#DADCE0] rounded-2xl shadow-xs p-5 space-y-4">
            {/* Compact 3-Pill Metadata Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                <Calendar className="w-4 h-4 text-[#4285F4] shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-[#5F6368] block">Window</span>
                  <span className="font-bold text-[#202124] truncate block">Sun, Dec 20 &bull; 12 AM–11:59 PM</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                <Clock className="w-4 h-4 text-[#EA4335] shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-[#5F6368] block">Format</span>
                  <span className="font-bold text-[#202124] truncate block">30 Shuffled Questions &bull; 30s Each</span>
                </div>
              </div>
              <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                <Users className="w-4 h-4 text-[#34A853] shrink-0" />
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase text-[#5F6368] block">Scoring</span>
                  <span className="font-bold text-[#202124] truncate block">3-Member Team Average</span>
                </div>
              </div>
            </div>

            {/* 4 Clear Pre-Exam Rules */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#EA4335] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <div className="font-bold text-[#202124]">Tab-Switch &amp; Focus Recording</div>
                  <p className="text-[#5F6368] leading-snug mt-0.5">
                    Switching tabs, opening split-screen/AI panels, or exiting fullscreen is recorded, reduces your fair-play score, and auto-submits after 3 warnings.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#4285F4] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <div className="font-bold text-[#202124]">Independent Thinking</div>
                  <p className="text-[#5F6368] leading-snug mt-0.5">
                    Questions are crafted around logical thinking—play independently and test your own knowledge fairly.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#FBBC05] text-[#202124] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <div className="font-bold text-[#202124]">Balanced &amp; Approachable Questions</div>
                  <p className="text-[#5F6368] leading-snug mt-0.5">
                    All 30 questions are straightforward and designed to be solved comfortably within 30 seconds per question.
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0] flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-[#34A853] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                  4
                </span>
                <div>
                  <div className="font-bold text-[#202124]">Auto-Advancing 30s Timer</div>
                  <p className="text-[#5F6368] leading-snug mt-0.5">
                    Each question slides forward automatically at 00:00, and your team&apos;s final score is averaged across all 3 members.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              {mainAction.isStart ? (
                <label className="flex items-center gap-2.5 text-xs text-[#202124] font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ackChecked}
                    onChange={(e) => setAckChecked(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#1A73E8] shrink-0 cursor-pointer"
                  />
                  <span>I agree to fullscreen mode, 30s per-question timer, and fair-play rules.</span>
                </label>
              ) : (
                <span className="text-xs text-[#5F6368]">Your attempt status is synced with your squad.</span>
              )}

              <button
                type="button"
                disabled={mainAction.disabled || (mainAction.isStart && !ackChecked)}
                onClick={handleMainAction}
                className="btn-spring min-h-[46px] px-6 py-3 rounded-xl bg-[#EA4335] hover:bg-[#D92626] disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-sm shadow-xs inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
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
    </PortalLayout>
  );
}
