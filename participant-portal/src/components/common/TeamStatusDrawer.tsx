import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Clock, Lock, Trophy, Users, X } from 'lucide-react';
import { useDemoSession } from '../../services/demoSession';
import { apiFetch } from '../../services/api';

interface TeamResultDto {
  examId: string;
  examTitle: string;
  teamName: string;
  teamCode: string;
  completionStatus: 'PENDING' | 'COMPLETED';
  submittedMembersCount: number;
  teamTotalScore: number | null;
  rank: number | null;
  members: {
    memberPosition: number;
    fullName: string;
    submissionStatus: 'PENDING' | 'SUBMITTED';
    score: number | null;
  }[];
}

interface TeamStatusDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function TeamStatusDrawer({ open, onClose }: TeamStatusDrawerProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { participant, dashboard, quizState, teamProgress } = useDemoSession();
  const examId = dashboard?.quiz?.id;

  const [teamResult, setTeamResult] = useState<TeamResultDto | null>(null);
  const [loading, setLoading] = useState(false);

  const feedbackSubmitted = (() => {
    if (!participant) return false;
    try {
      return Boolean(localStorage.getItem(`techxmas_feedback_${participant.id}`));
    } catch {
      return false;
    }
  })();

  const selfCompleted =
    quizState === 'COMPLETED' ||
    teamProgress.some(
      (m) => m.memberPosition === participant?.memberPosition && m.submissionStatus === 'SUBMITTED'
    );
  const scoresLocked = selfCompleted && !feedbackSubmitted;

  useEffect(() => {
    if (!open || !examId) return;
    let active = true;
    setLoading(true);
    apiFetch<{ teamResult: TeamResultDto }>(`/api/participant/team-results/${examId}`)
      .then((res) => {
        if (active) setTeamResult(res.teamResult);
      })
      .catch(() => {
        if (active) setTeamResult(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, examId]);

  if (!participant) return null;

  const members =
    teamResult?.members ??
    teamProgress.map((m) => ({
      memberPosition: m.memberPosition,
      fullName: m.fullName,
      submissionStatus: m.submissionStatus,
      score: null as number | null,
    }));

  const submittedCount =
    teamResult?.submittedMembersCount ??
    members.filter((m) => m.submissionStatus === 'SUBMITTED').length;

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-300 ${
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      <div
        className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <aside
        className={`fixed inset-y-0 right-0 w-full max-w-md bg-white shadow-2xl border-l-[1.5px] border-[#202124] z-50 flex flex-col transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : 'translate-x-full'
        }`}
        role="dialog"
        aria-modal="true"
        aria-label="Team Status"
      >
        <div className="h-1 w-full bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853]" />

        <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#1A73E8] shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg md:text-xl font-bold tracking-tight text-[#202124] truncate">
                {teamResult?.teamName ?? participant.teamName}
              </h2>
              <div className="flex items-center gap-2 mt-0.5">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[#FAF8F5] border-[1.5px] border-[#202124]/30 text-[#202124]">
                  {teamResult?.teamCode ?? participant.teamId}
                </span>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1A73E8] border-[1.5px] border-[#202124] shadow-[0_2px_0_#202124]">
                  {submittedCount} / 3 Completed
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Team Status drawer"
            className="w-9 h-9 rounded-full border border-[#DADCE0] bg-[#F8F9FA] hover:bg-slate-200 flex items-center justify-center text-[#202124] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 flex-1 overflow-y-auto space-y-5">
          {scoresLocked && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-3">
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-amber-950 leading-relaxed">
                  Complete the quick feedback form to unlock your Individual &amp; Team Average scores.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  if (location.pathname !== '/submission') {
                    navigate('/submission');
                  }
                }}
                className="w-full py-2 px-3 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-bold cursor-pointer"
              >
                {location.pathname === '/submission' ? 'Go to Feedback Form' : 'Open Feedback Form →'}
              </button>
            </div>
          )}

          {loading ? (
            <div className="py-8 text-center text-xs font-semibold text-[#5F6368]">
              Syncing squad status...
            </div>
          ) : (
            <div className="space-y-3">
              {members.map((m) => (
                <div
                  key={m.memberPosition}
                  className={`rounded-2xl border p-4 space-y-2.5 ${
                    m.submissionStatus === 'SUBMITTED'
                      ? 'bg-emerald-50/40 border-emerald-200'
                      : 'bg-[#F8F9FA] border-[#DADCE0]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5F6368]">
                      {m.memberPosition === 1 ? 'Captain (M1)' : `Teammate (M${m.memberPosition})`}
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        m.submissionStatus === 'SUBMITTED'
                          ? 'bg-emerald-100 text-[#34A853]'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {m.submissionStatus === 'SUBMITTED' ? 'Submitted' : 'Pending'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-extrabold text-[#202124]">{m.fullName}</span>
                    {scoresLocked ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-[#DADCE0] text-xs font-mono font-bold text-[#5F6368]">
                        <Lock className="w-3 h-3 text-amber-600" />
                        <span>•••</span>
                      </span>
                    ) : (
                      <span className="text-sm font-mono font-extrabold text-[#1A73E8]">
                        {m.score !== null ? m.score.toFixed(2) : '—'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Bottom 3-Member Team Average Score Card */}
          <div className="rounded-2xl border border-[#DADCE0] bg-[#F8F9FA] p-4 flex items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#5F6368] block">
                3-Member Team Average
              </span>
              {scoresLocked ? (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-amber-800 mt-1">
                  <Lock className="w-3.5 h-3.5" />
                  <span>••• (Locked until feedback)</span>
                </span>
              ) : teamResult?.teamTotalScore !== null && teamResult?.teamTotalScore !== undefined ? (
                <span className="text-2xl font-extrabold font-mono text-[#34A853] mt-0.5 block">
                  {teamResult.teamTotalScore.toFixed(2)}
                </span>
              ) : (
                <span className="text-xs font-medium text-[#5F6368] inline-flex items-center gap-1 mt-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Pending all 3 members</span>
                </span>
              )}
            </div>
            <Trophy className="w-7 h-7 text-[#FBBC05] shrink-0" />
          </div>
        </div>
      </aside>
    </div>
  );
}
