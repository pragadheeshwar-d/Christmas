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
  Trophy,
  Users,
} from 'lucide-react';
import { PortalLayout } from '../../layouts/PortalLayout';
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Participant Profile */}
        <div className="lg:col-span-5 space-y-6">
          <section className="frost-card border border-sky-100 rounded-3xl shadow-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4285F4] bg-blue-50 px-3 py-1 rounded-full">
                Participant Profile
              </span>
              <QuizStatusBadge status={quizState} />
            </div>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-extrabold text-[#202124]">{participant.fullName}</h1>
                <span
                  className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                    participant.memberPosition === 1
                      ? 'bg-amber-100 text-amber-800 border-amber-200'
                      : 'bg-sky-100 text-sky-800 border-sky-200'
                  }`}
                >
                  {participant.memberPosition === 1 ? 'CAPTAIN' : 'TEAMMATE'}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{participant.email}</p>
            </div>

            <div className="rounded-2xl bg-[#F8F9FA] border border-slate-200/80 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Team Name</span>
                <span className="font-extrabold text-[#202124]">{participant.teamName}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Team ID</span>
                <span className="font-mono font-bold text-[#4285F4] bg-blue-50 px-2 py-0.5 rounded-md">
                  {participant.teamId}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Member Position</span>
                <span className="font-bold text-[#34A853]">Member {participant.memberPosition} of 3</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Team Progress</span>
                <span className="font-bold text-slate-700">{submittedCount} / 3 Completed</span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <Link
                to="/results/team"
                className="btn-spring min-h-[44px] flex items-center justify-center py-2.5 px-3 rounded-xl bg-[#E0F2FE] hover:bg-sky-200/70 text-sky-900 font-bold text-xs border border-sky-200 text-center"
              >
                Team Status ({submittedCount}/3)
              </Link>
            </div>
          </section>

          {/* 3-Member Squad Readiness Tracker */}
          <section className="frost-card border border-sky-100 rounded-3xl shadow-md p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#202124]">
                <Users className="w-4 h-4 text-[#4285F4] shrink-0" />
                <span>3-Member Squad Readiness</span>
              </span>
              <span className="text-[11px] font-bold text-[#34A853]">
                {submittedCount} / 3 Ready
              </span>
            </div>
            <div className="space-y-2">
              {teamProgress.map((m) => {
                const statusLabel =
                  m.submissionStatus === 'SUBMITTED'
                    ? 'Completed'
                    : m.quizStatus === 'IN_PROGRESS'
                      ? 'In Progress'
                      : 'Pending';
                const badgeCls =
                  m.submissionStatus === 'SUBMITTED'
                    ? 'bg-emerald-50 text-[#34A853] border-emerald-200'
                    : m.quizStatus === 'IN_PROGRESS'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200';
                return (
                  <div
                    key={m.memberId}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#F8F9FA] border border-slate-200/80 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-bold text-[#202124] truncate block">{m.fullName}</span>
                      <span className="text-[10px] text-slate-500">
                        {m.memberPosition === 1 ? 'Captain' : `Teammate ${m.memberPosition}`}
                      </span>
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${badgeCls}`}>
                      {statusLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Event & Prize Bento + Arena Room */}
        <div className="lg:col-span-7 space-y-6">
          {/* Event & Prize Bento Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="frost-card rounded-2xl border border-slate-200 p-4 border-t-4 border-t-[#4285F4] space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#4285F4]">
                <Calendar className="w-3.5 h-3.5 shrink-0" />
                <span>Round 1 Window</span>
              </div>
              <p className="text-xs sm:text-sm font-extrabold text-[#202124]">Sun, Dec 20</p>
              <p className="text-[11px] text-slate-500 font-medium">12:00 AM &ndash; 11:59 PM</p>
            </div>

            <div className="frost-card rounded-2xl border border-slate-200 p-4 border-t-4 border-t-[#FBBC05] space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-700">
                <Clock className="w-3.5 h-3.5 shrink-0" />
                <span>Format</span>
              </div>
              <p className="text-xs sm:text-sm font-extrabold text-[#202124]">Team-Average</p>
              <p className="text-[11px] text-slate-500 font-medium">Total &divide; 3 &bull; Server Timer</p>
            </div>

            <div className="frost-card rounded-2xl border border-slate-200 p-4 border-t-4 border-t-[#34A853] space-y-1">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#34A853]">
                <Trophy className="w-3.5 h-3.5 shrink-0" />
                <span>Prize Pool</span>
              </div>
              <p className="text-xs sm:text-sm font-extrabold text-[#202124]">₹2,050 Cash Pool</p>
              <p className="text-[11px] text-slate-500 font-medium">₹1,000 | ₹600 | ₹450 + Certs</p>
            </div>
          </div>
          {!quiz ? (
            <EmptyState
              title="No Examination Configured"
              description="The organizers have not configured an active examination yet. Please check back shortly."
            />
          ) : (
            <section className="frost-card border border-sky-100 rounded-3xl shadow-md p-6 flex flex-col justify-between space-y-5">
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <h2 className="text-lg font-extrabold text-[#202124]">
                    Test Details &amp; Arena Room
                  </h2>
                  <span className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-emerald-50 text-[#34A853] border border-emerald-200">
                    {quiz.examStatus}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[#F8F9FA] border border-slate-200/80 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-slate-400">Quiz Title</p>
                    <p className="text-sm font-bold text-[#202124] mt-0.5">{quiz.title}</p>
                  </div>
                  <div className="rounded-2xl bg-[#F8F9FA] border border-slate-200/80 p-3.5">
                    <p className="text-[11px] font-bold uppercase text-slate-400">Format &amp; Marks</p>
                    <p className="text-sm font-bold text-[#202124] mt-0.5">
                      {quiz.totalQuestions} Questions &bull;{' '}
                      <span className="text-[#EA4335]">{quiz.durationMinutes} mins</span> &bull;{' '}
                      {quiz.totalMarks} Marks
                    </p>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs sm:text-sm text-slate-700 bg-[#E0F2FE]/55 border border-sky-200/70 rounded-2xl p-4">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#4285F4] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      <strong>Server-Authoritative Timer:</strong> Countdown and auto-submission are strictly enforced on completion or expiration.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#34A853] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      <strong>Team Average Scoring:</strong>{' '}
                      <span className="font-mono text-xs">(M1 + M2 + M3) ÷ 3</span>. Your team unlocks only after all 3 members finish.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[#EA4335] text-white text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      <strong>Anti-AI Shield:</strong> Questions render on a protected canvas. Fullscreen exit, tab-switching, window blur, or restricted shortcuts are logged for review.
                    </span>
                  </li>
                </ul>
              </div>

              {mainAction.isStart && (
                <label className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-[#F8F9FA] border border-slate-200 cursor-pointer text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={ackChecked}
                    onChange={(e) => setAckChecked(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded accent-[#4285F4] shrink-0 cursor-pointer"
                  />
                  <span className="inline-flex items-start gap-1.5 leading-relaxed">
                    <ShieldCheck className="w-4 h-4 text-[#34A853] shrink-0 mt-0.5" />
                    <span>
                      I agree to fullscreen mode, tab-switch monitoring, and 3-strike anti-cheat rules.
                    </span>
                  </span>
                </label>
              )}

              <button
                type="button"
                disabled={mainAction.disabled || (mainAction.isStart && !ackChecked)}
                onClick={handleMainAction}
                className="btn-spring min-h-[48px] w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-[#EA4335] to-[#D92626] hover:from-[#D92626] hover:to-[#B91C1C] disabled:opacity-50 disabled:cursor-not-allowed text-white font-extrabold text-sm sm:text-base shadow-lg shadow-red-500/25 flex items-center justify-center gap-2 cursor-pointer"
              >
                {mainAction.isStart && <Maximize2 className="w-4 h-4 shrink-0" />}
                <ActionIcon className="w-4 h-4 shrink-0" />
                <span>{mainAction.isStart ? 'Launch Round 1 Quiz' : mainAction.label}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </section>
          )}
        </div>
      </div>
    </PortalLayout>
  );
}
