import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Maximize2,
  Play,
  ShieldCheck,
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

  const submittedCount = dashboard?.teamProgress.completedMembers ?? teamProgress.filter((m) => m.submissionStatus === 'SUBMITTED').length;
  const quiz = dashboard?.quiz ?? null;

  const getMainAction = () => {
    switch (quizState) {
      case 'NOT_STARTED':
      case 'WAITING':
      case 'STARTING_SOON':
        return { label: 'Quiz Not Active Yet', to: '/exam', icon: Clock, isStart: false, disabled: true };
      case 'ACTIVE':
        return { label: 'Start Quiz Now →', to: '/exam', icon: Play, isStart: true, disabled: false };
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
          description: 'Browser declined fullscreen. Use the "Enter Fullscreen" button inside the exam to retry.',
        });
      }
    }
    navigate(mainAction.to);
  };

  return (
    <PortalLayout>
      <div className="space-y-8">
        {/* 1. Unified Squad Banner Card */}
        <section className="gdg-festive-card rounded-3xl shadow-sm overflow-hidden">
          <GoogleColorBar />
          <div className="bg-[#D93829] px-6 py-6 sm:px-8 sm:py-7 text-white flex items-center justify-between gap-6">
            <div className="space-y-3 min-w-0 flex-1">
              <div className="flex items-center gap-2.5 flex-wrap">
                <QuizStatusBadge status={quizState} />
                <span
                  className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    participant.memberPosition === 1
                      ? 'bg-amber-300/20 text-amber-100 border-amber-200/40'
                      : 'bg-white/15 text-white border-white/25'
                  }`}
                >
                  {participant.memberPosition === 1 ? 'CAPTAIN' : `TEAMMATE ${participant.memberPosition}`}
                </span>
              </div>

              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight truncate">
                  {participant.fullName}
                </h1>
                <p className="text-red-50 text-xs sm:text-sm mt-0.5 truncate">{participant.email}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 font-bold">
                  Team: {participant.teamName}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white text-[#202124] font-mono font-extrabold">
                  ID: {participant.teamId}
                </span>
              </div>
            </div>

            <div className="hidden md:flex items-center justify-center shrink-0">
              <GoogleChristmasTreeSvg className="w-28 h-28 drop-shadow-md" />
            </div>
          </div>

          <div className="p-5 sm:px-8 sm:py-5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2.5 flex-1">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#202124]">
                <Users className="w-4 h-4 text-[#4285F4] shrink-0" />
                <span>Squad Status ({submittedCount}/3 Completed)</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {teamProgress.map((m) => {
                  const statusLabel =
                    m.submissionStatus === 'SUBMITTED'
                      ? 'Completed'
                      : m.quizStatus === 'IN_PROGRESS'
                        ? 'In Progress'
                        : 'Pending';
                  const dotCls =
                    m.submissionStatus === 'SUBMITTED'
                      ? 'bg-[#34A853]'
                      : m.quizStatus === 'IN_PROGRESS'
                        ? 'bg-[#FBBC05]'
                        : 'bg-slate-400';
                  return (
                    <div
                      key={m.memberId}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#FAF8F5] border border-[#202124]/20 text-xs"
                    >
                      <span className={`w-2 h-2 rounded-full shrink-0 ${dotCls}`} />
                      <span className="font-bold text-[#202124]">{m.fullName}</span>
                      <span className="text-[11px] font-semibold text-slate-500">
                        ({m.memberPosition === 1 ? 'Captain' : `M${m.memberPosition}`}) &bull; {statusLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <Link
              to="/results/team"
              className="btn-spring min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#D6EEF8] hover:bg-sky-200/80 text-[#202124] font-bold text-xs border border-[#202124]/25 shrink-0"
            >
              <span>Team Details</span>
              <ArrowRight className="w-3.5 h-3.5 shrink-0" />
            </Link>
          </div>
        </section>

        {/* 2. Focused Round 1 Arena Card */}
        <div className="max-w-3xl mx-auto">
          {!quiz ? (
            <EmptyState
              title="No Examination Configured"
              description="The organizers have not configured an active examination yet. Please check back shortly."
            />
          ) : (
            <section className="gdg-festive-card rounded-3xl shadow-sm p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4285F4]">
                    TechXmas 2026 &bull; Round 1 Arena
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[#202124] mt-0.5">
                    {quiz.title}
                  </h2>
                </div>
                <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-50 text-[#34A853] border border-emerald-300">
                  {quiz.examStatus}
                </span>
              </div>

              {/* 3 Clear Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[#FAF8F5] border border-[#202124]/20 p-4 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#4285F4]">
                    <Calendar className="w-3.5 h-3.5 shrink-0" />
                    <span>Window</span>
                  </div>
                  <p className="text-sm font-extrabold text-[#202124]">Sun, Dec 20</p>
                  <p className="text-xs text-slate-600 font-medium">12:00 AM &ndash; 11:59 PM</p>
                </div>

                <div className="rounded-2xl bg-[#FAF8F5] border border-[#202124]/20 p-4 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#EA4335]">
                    <Clock className="w-3.5 h-3.5 shrink-0" />
                    <span>Format</span>
                  </div>
                  <p className="text-sm font-extrabold text-[#202124]">
                    {quiz.totalQuestions} Questions &bull; {quiz.durationMinutes} Mins
                  </p>
                  <p className="text-xs text-slate-600 font-medium">Team-Average Score</p>
                </div>

                <div className="rounded-2xl bg-[#D6EEF8]/65 border border-[#202124]/20 p-4 space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#34A853]">
                    <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                    <span>Integrity</span>
                  </div>
                  <p className="text-sm font-extrabold text-[#202124]">Proctored Canvas</p>
                  <p className="text-xs text-slate-600 font-medium">Anti-AI Shield Active</p>
                </div>
              </div>

              <ul className="space-y-3 text-xs sm:text-sm text-slate-700 bg-[#FAF8F5] border border-[#202124]/15 rounded-2xl p-4 sm:p-5">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#4285F4] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    <strong>Team Average Scoring:</strong> Your final squad score is{' '}
                    <span className="font-mono text-xs">(M1 + M2 + M3) &divide; 3</span> once all 3 members submit.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#EA4335] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    <strong>Strict Anti-AI &amp; Anti-Tab Shield:</strong> Opening Ask Gemini, Gemini Live, another tab, split-screen, or exiting fullscreen immediately blurs &amp; locks the exam (3 strikes auto-submit).
                  </span>
                </li>
              </ul>

              {mainAction.isStart && (
                <label className="flex items-start gap-3 p-4 rounded-2xl bg-[#D6EEF8]/45 border border-[#202124]/25 cursor-pointer text-xs sm:text-sm text-[#202124] font-medium">
                  <input
                    type="checkbox"
                    checked={ackChecked}
                    onChange={(e) => setAckChecked(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-[#D93829] shrink-0 cursor-pointer"
                  />
                  <span>
                    I agree to fullscreen mode, anti-AI screen monitoring, and 3-strike plagiarism rules.
                  </span>
                </label>
              )}

              <button
                type="button"
                disabled={mainAction.disabled || (mainAction.isStart && !ackChecked)}
                onClick={handleMainAction}
                className="btn-spring min-h-[50px] w-full py-4 px-6 rounded-2xl bg-[#D93829] hover:bg-[#B91C1C] disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-sm sm:text-base shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                {mainAction.isStart && <Maximize2 className="w-4 h-4 shrink-0" />}
                <ActionIcon className="w-4 h-4 shrink-0" />
                <span>{mainAction.isStart ? 'Start Round 1 Quiz' : mainAction.label}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </section>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}
