import { useEffect, useState } from 'react';
import { Clock, Trophy, Users } from 'lucide-react';
import { ResultsLayout } from '../../layouts/ResultsLayout';
import { useDemoSession } from '../../services/demoSession';
import { apiFetch, ApiError } from '../../services/api';
import { ErrorState, LoadingState, ResultsUnpublishedState } from '../../components/common/StateViews';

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

export function TeamResultsPage() {
  const { dashboard } = useDemoSession();
  const examId = dashboard?.quiz?.id;
  const [loading, setLoading] = useState(true);
  const [unpublished, setUnpublished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [teamResult, setTeamResult] = useState<TeamResultDto | null>(null);

  useEffect(() => {
    if (!examId) {
      setLoading(false);
      setUnpublished(true);
      return;
    }
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      setUnpublished(false);
      try {
        const res = await apiFetch<{ teamResult: TeamResultDto }>(
          `/api/participant/team-results/${examId}`
        );
        if (active) setTeamResult(res.teamResult);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 403) {
          setUnpublished(true);
        } else {
          setError(err instanceof Error ? err.message : 'Unable to load team results');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [examId]);

  return (
    <ResultsLayout>
      {loading ? (
        <LoadingState message="Loading team result..." />
      ) : unpublished ? (
        <ResultsUnpublishedState />
      ) : error ? (
        <ErrorState description={error} />
      ) : !teamResult ? (
        <ResultsUnpublishedState />
      ) : (
        <div className="frost-card border border-sky-100 rounded-3xl shadow-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-center text-[#4285F4]">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4285F4]">
                  Your Team Status
                </span>
                <h1 className="text-2xl font-extrabold text-[#202124]">{teamResult.teamName}</h1>
                <p className="text-xs font-mono font-bold text-slate-500">
                  Team ID: <span className="text-[#202124]">{teamResult.teamCode}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3.5 py-1.5 rounded-full bg-[#E0F2FE] text-sky-900 font-extrabold text-xs border border-sky-200">
                {teamResult.submittedMembersCount} / 3 Completed
              </span>
              <span
                className={`px-3 py-1.5 rounded-full text-xs font-extrabold border ${
                  teamResult.completionStatus === 'COMPLETED'
                    ? 'bg-emerald-50 text-[#34A853] border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border-amber-200'
                }`}
              >
                {teamResult.completionStatus}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2" aria-label="Team completion progress">
            {[1, 2, 3].map((step) => (
              <div
                key={step}
                className={`h-2.5 rounded-full transition-colors duration-300 ${
                  step <= teamResult.submittedMembersCount ? 'bg-[#34A853]' : 'bg-slate-200'
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {teamResult.members.map((m) => (
              <div
                key={m.memberPosition}
                className={`rounded-2xl border p-4 space-y-3 ${
                  m.submissionStatus === 'SUBMITTED'
                    ? 'bg-emerald-50/50 border-emerald-200'
                    : 'bg-[#F8F9FA] border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                    Member {m.memberPosition} {m.memberPosition === 1 ? '• CAPTAIN' : '• TEAMMATE'}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      m.submissionStatus === 'SUBMITTED'
                        ? 'bg-emerald-100 text-[#34A853]'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {m.submissionStatus}
                  </span>
                </div>

                <p className="text-base font-extrabold text-[#202124]">{m.fullName}</p>

                <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">Individual Score</span>
                  <span className="font-mono font-extrabold text-[#202124]">
                    {m.score !== null ? m.score.toFixed(2) : '—'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {teamResult.completionStatus === 'COMPLETED' && teamResult.teamTotalScore !== null ? (
            <div className="rounded-2xl border-2 border-[#34A853] bg-emerald-50/70 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#34A853]">
                  Team Status: COMPLETED (3/3)
                </span>
                <h2 className="text-xl font-extrabold text-[#202124] mt-1">
                  Team Total Score:{' '}
                  <span className="font-mono text-[#34A853]">
                    {teamResult.teamTotalScore.toFixed(2)}
                  </span>
                </h2>
              </div>
              <div className="flex items-center gap-3 sm:text-right">
                <div>
                  <span className="text-xs font-bold text-slate-500 block">Published Rank</span>
                  <span className="text-3xl font-extrabold font-mono text-[#4285F4]">
                    {teamResult.rank !== null ? `#${teamResult.rank}` : '—'}
                  </span>
                </div>
                <Trophy className="w-8 h-8 text-[#FBBC05]" />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border-2 border-amber-300 bg-amber-50/70 p-5 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
              <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 block">
                  Team Status: PENDING ({teamResult.submittedMembersCount}/3)
                </span>
                <p className="mt-1">
                  All three registered members must be evaluated before the Team Total Score and Rank can be finalized.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </ResultsLayout>
  );
}
