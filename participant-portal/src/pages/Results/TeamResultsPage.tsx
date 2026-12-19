import { useEffect, useState } from 'react';
import { BarChart3, Clock, Trophy, Users, X } from 'lucide-react';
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

interface IndividualResultDto {
  totalScore: number;
  maxMarks: number;
  accuracy: number;
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
}

export function TeamResultsPage() {
  const { dashboard, participant } = useDemoSession();
  const examId = dashboard?.quiz?.id;
  const [loading, setLoading] = useState(true);
  const [unpublished, setUnpublished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [teamResult, setTeamResult] = useState<TeamResultDto | null>(null);

  // Right-to-left sliding Individual Score Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamResultDto['members'][number] | null>(null);
  const [individualDetail, setIndividualDetail] = useState<IndividualResultDto | null>(null);
  const [loadingIndividual, setLoadingIndividual] = useState(false);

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

  const openIndividualDrawer = async (member?: TeamResultDto['members'][number]) => {
    const targetMember =
      member ??
      teamResult?.members.find((m) => m.memberPosition === participant?.memberPosition) ??
      teamResult?.members[0] ??
      null;
    setSelectedMember(targetMember);
    setDrawerOpen(true);

    if (examId && (!member || member.memberPosition === participant?.memberPosition)) {
      setLoadingIndividual(true);
      try {
        const res = await apiFetch<{ result: IndividualResultDto }>(
          `/api/participant/results/${examId}`
        );
        setIndividualDetail(res.result);
      } catch {
        setIndividualDetail(null);
      } finally {
        setLoadingIndividual(false);
      }
    } else {
      setIndividualDetail(null);
    }
  };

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
        <div className="bg-white border border-[#DADCE0] rounded-2xl shadow-xs p-6 sm:p-8 space-y-6">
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
                <p className="text-xs font-mono font-bold text-[#5F6368]">
                  Team ID: <span className="text-[#202124]">{teamResult.teamCode}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void openIndividualDrawer()}
                className="btn-spring min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[#F8F9FA] hover:bg-slate-100 border border-[#DADCE0] text-xs font-bold text-[#1A73E8] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <BarChart3 className="w-4 h-4" />
                <span>View Individual Breakdown</span>
              </button>
              <span className="px-3 py-1.5 rounded-full bg-blue-50 text-[#1A73E8] font-extrabold text-xs border border-blue-200">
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
                className={`h-2 rounded-full transition-colors duration-300 ${
                  step <= teamResult.submittedMembersCount ? 'bg-[#34A853]' : 'bg-[#E8EAED]'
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
                    ? 'bg-emerald-50/40 border-emerald-200'
                    : 'bg-[#F8F9FA] border-[#DADCE0]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#5F6368]">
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

                <div className="pt-2 border-t border-[#DADCE0]/70 flex items-center justify-between text-xs">
                  <span className="text-[#5F6368] font-medium">Individual Score</span>
                  <span className="font-mono font-extrabold text-[#202124]">
                    {m.score !== null ? m.score.toFixed(2) : '—'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => void openIndividualDrawer(m)}
                  className="w-full py-2 px-3 rounded-xl bg-white hover:bg-[#F8F9FA] border border-[#DADCE0] text-xs font-bold text-[#1A73E8] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>View Individual Breakdown</span>
                </button>
              </div>
            ))}
          </div>

          {teamResult.completionStatus === 'COMPLETED' && teamResult.teamTotalScore !== null ? (
            <div className="rounded-2xl border border-[#34A853] bg-emerald-50/60 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-[#34A853]">
                  Team Status: COMPLETED (3/3)
                </span>
                <h2 className="text-xl font-extrabold text-[#202124] mt-1">
                  Team Average Score:{' '}
                  <span className="font-mono text-[#34A853]">
                    {teamResult.teamTotalScore.toFixed(2)}
                  </span>
                </h2>
              </div>
              <div className="flex items-center gap-3 sm:text-right">
                <div>
                  <span className="text-xs font-bold text-[#5F6368] block">Published Rank</span>
                  <span className="text-3xl font-extrabold font-mono text-[#4285F4]">
                    {teamResult.rank !== null ? `#${teamResult.rank}` : '—'}
                  </span>
                </div>
                <Trophy className="w-8 h-8 text-[#FBBC05]" />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-5 flex items-start gap-3 text-xs sm:text-sm text-amber-950">
              <Clock className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800 block">
                  Team Status: PENDING ({teamResult.submittedMembersCount}/3)
                </span>
                <p className="mt-1">
                  All three registered members must finish before the 3-Member Team Average Score and Rank are finalized.
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Right-to-Left Sliding Individual Score Drawer */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-300 ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!drawerOpen}
      >
        <div
          className="absolute inset-0 bg-slate-900/35 backdrop-blur-[1px]"
          onClick={() => setDrawerOpen(false)}
        />
        <aside
          className={`absolute top-0 right-0 h-full w-full max-w-md bg-white border-l border-[#DADCE0] shadow-2xl flex flex-col transition-transform duration-300 ease-out ${
            drawerOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Individual Score Breakdown"
        >
          <div className="h-1 w-full bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853]" />
          <div className="px-6 py-4 border-b border-[#DADCE0] flex items-center justify-between gap-3">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1A73E8]">
                Individual Score Breakdown
              </span>
              <h2 className="text-lg font-extrabold text-[#202124]">
                {selectedMember?.fullName ?? participant?.fullName}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close individual score drawer"
              className="w-9 h-9 rounded-full border border-[#DADCE0] bg-[#F8F9FA] hover:bg-slate-200 flex items-center justify-center text-[#202124] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 flex-1 overflow-y-auto space-y-5">
            {loadingIndividual ? (
              <LoadingState message="Loading individual breakdown..." />
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0]">
                    <span className="text-[11px] font-bold uppercase text-[#5F6368] block">
                      Individual Score
                    </span>
                    <span className="text-2xl font-extrabold font-mono text-[#1A73E8] mt-1 block">
                      {selectedMember?.score !== null && selectedMember?.score !== undefined
                        ? selectedMember.score.toFixed(2)
                        : individualDetail
                          ? individualDetail.totalScore.toFixed(2)
                          : '—'}
                    </span>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0]">
                    <span className="text-[11px] font-bold uppercase text-[#5F6368] block">
                      Status
                    </span>
                    <span className="text-sm font-extrabold text-[#34A853] mt-2 block">
                      {selectedMember?.submissionStatus ?? 'SUBMITTED'}
                    </span>
                  </div>
                </div>

                {individualDetail ? (
                  <div className="space-y-3">
                    <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex items-center justify-between text-sm">
                      <span className="font-semibold text-[#202124]">Accuracy</span>
                      <span className="font-mono font-extrabold text-[#34A853]">
                        {individualDetail.accuracy.toFixed(1)}%
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                        <div className="font-extrabold text-base text-[#34A853]">
                          {individualDetail.correctCount}
                        </div>
                        <div className="text-[#5F6368]">Correct</div>
                      </div>
                      <div className="p-3 rounded-xl bg-red-50 border border-red-200">
                        <div className="font-extrabold text-base text-[#EA4335]">
                          {individualDetail.incorrectCount}
                        </div>
                        <div className="text-[#5F6368]">Incorrect</div>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
                        <div className="font-extrabold text-base text-[#202124]">
                          {individualDetail.unansweredCount}
                        </div>
                        <div className="text-[#5F6368]">Skipped</div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] text-xs text-[#5F6368] leading-relaxed">
                    Detailed per-question breakdown is available for your own evaluated attempt once results are published by GDGoC KCE organizers.
                  </div>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </ResultsLayout>
  );
}
