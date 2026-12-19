import { useEffect, useState } from 'react';
import { Award, Medal, RefreshCw, Trophy } from 'lucide-react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { useDemoSession } from '../../services/demoSession';
import { apiFetch, ApiError } from '../../services/api';

interface LeaderboardRow {
  rank: number;
  teamId?: string;
  teamCode: string;
  teamName: string;
  averageScore?: number;
  teamTotalScore?: number;
  member1Score?: number | null;
  member2Score?: number | null;
  member3Score?: number | null;
  completedAt?: string | null;
}

interface LeaderboardResponse {
  exam?: { id: string; title: string; resultsPublished: boolean };
  leaderboard?: LeaderboardRow[];
  entries?: LeaderboardRow[];
}

export function LeaderboardPage() {
  const { participant, dashboard } = useDemoSession();
  const quiz = dashboard?.quiz;
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [examTitle, setExamTitle] = useState<string>(quiz?.title ?? 'TechXmas 2026 Quiz');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadLeaderboard = async () => {
    const examId = quiz?.id;
    if (!examId) {
      setLoading(false);
      setError('No active quiz found yet.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<LeaderboardResponse>(`/api/participant/leaderboard/${examId}`);
      setRows(data.leaderboard ?? data.entries ?? []);
      if (data.exam?.title) setExamTitle(data.exam.title);
    } catch (err) {
      if (err instanceof ApiError && (err.status === 403 || err.status === 404)) {
        setError('Leaderboard is not published yet. Please check back after the organizers publish results.');
      } else {
        setError(err instanceof Error ? err.message : 'Unable to load leaderboard.');
      }
      setRows([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadLeaderboard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quiz?.id]);

  const top3 = rows.slice(0, 3);
  const myTeamCode = participant?.teamId?.toUpperCase();

  return (
    <PortalLayout>
      <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Header */}
        <div className="frost-card rounded-3xl border border-sky-100 shadow-sm p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
              <Trophy className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#202124] tracking-tight">
                Live Team Leaderboard
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 font-medium">
                {examTitle} • Ranked by 3-member arithmetic average
              </p>
            </div>
          </div>
          <button
            onClick={() => void loadLeaderboard()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 shadow-xs transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Loading */}
        {loading && (
          <div className="frost-card rounded-3xl border border-slate-200/80 p-10 text-center text-sm font-semibold text-slate-500">
            Loading published leaderboard...
          </div>
        )}

        {/* Unpublished / Error */}
        {!loading && error && (
          <div className="frost-card rounded-3xl border border-amber-200 bg-amber-50/70 p-8 text-center space-y-2">
            <Trophy className="w-8 h-8 text-amber-500 mx-auto" />
            <h2 className="text-base font-bold text-amber-900">Results Pending Publication</h2>
            <p className="text-xs sm:text-sm text-amber-800 max-w-md mx-auto">{error}</p>
          </div>
        )}

        {/* Empty */}
        {!loading && !error && rows.length === 0 && (
          <div className="frost-card rounded-3xl border border-slate-200/80 p-10 text-center space-y-2">
            <Award className="w-8 h-8 text-slate-400 mx-auto" />
            <h2 className="text-base font-bold text-slate-800">No Completed Teams Yet</h2>
            <p className="text-xs text-slate-500">
              Teams appear once all 3 members have submitted and been evaluated.
            </p>
          </div>
        )}

        {/* Podium */}
        {!loading && !error && top3.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {top3.map((entry, idx) => {
              const isFirst = idx === 0;
              const isMe = myTeamCode && entry.teamCode?.toUpperCase() === myTeamCode;
              const palette =
                idx === 0
                  ? 'bg-gradient-to-br from-amber-50 to-white border-amber-300'
                  : idx === 1
                    ? 'bg-gradient-to-br from-slate-50 to-white border-slate-300'
                    : 'bg-gradient-to-br from-orange-50 to-white border-orange-200';
              return (
                <div
                  key={entry.teamCode}
                  className={`rounded-3xl border-2 p-5 shadow-sm flex flex-col justify-between gap-3 ${palette} ${
                    isMe ? 'ring-2 ring-[#4285F4]/40' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-700">
                      <Medal className={`w-4 h-4 ${isFirst ? 'text-amber-500' : idx === 1 ? 'text-slate-400' : 'text-orange-400'}`} />
                      Rank #{entry.rank}
                    </span>
                    {isMe && (
                      <span className="px-2 py-0.5 rounded-full bg-[#4285F4] text-white text-[10px] font-bold">
                        YOUR TEAM
                      </span>
                    )}
                  </div>
                  <div>
                    <div className="text-base font-extrabold text-[#202124] truncate">{entry.teamName}</div>
                    <div className="text-xs font-mono text-slate-500">{entry.teamCode}</div>
                  </div>
                  <div className="pt-2 border-t border-slate-200/70 flex items-baseline justify-between">
                    <span className="text-[11px] font-semibold text-slate-500 uppercase">Team Avg</span>
                    <span className="text-2xl font-extrabold text-[#202124] font-mono">
                      {Number(entry.averageScore ?? entry.teamTotalScore ?? 0).toFixed(2)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Full Table */}
        {!loading && !error && rows.length > 0 && (
          <div className="frost-card rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-slate-50/90 text-slate-500 text-[11px] font-bold uppercase tracking-wider border-b border-slate-200/80">
                  <tr>
                    <th className="px-5 py-3.5">Rank</th>
                    <th className="px-5 py-3.5">Team</th>
                    <th className="px-5 py-3.5 text-right">Team Avg</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((entry) => {
                    const isMe = myTeamCode && entry.teamCode?.toUpperCase() === myTeamCode;
                    return (
                      <tr
                        key={entry.teamCode}
                        className={isMe ? 'bg-blue-50/70 font-semibold' : 'hover:bg-slate-50/70'}
                      >
                        <td className="px-5 py-3.5 font-mono font-extrabold text-slate-900">
                          #{entry.rank}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-[#202124]">{entry.teamName}</span>
                            {isMe && (
                              <span className="px-2 py-0.5 rounded-full bg-[#4285F4] text-white text-[10px] font-bold">
                                YOU
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] font-mono text-slate-500">{entry.teamCode}</div>
                        </td>
                        <td className="px-5 py-3.5 text-right font-mono font-extrabold text-[#202124]">
                          {Number(entry.averageScore ?? entry.teamTotalScore ?? 0).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
