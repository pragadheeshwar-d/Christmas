import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Medal,
  RefreshCw,
  Search,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { GoogleColorBar } from '../components/FestiveDecorations';

interface LeaderboardMember {
  name: string;
  role: string;
  score: number;
  accuracyPercent: number;
}

interface LeaderboardEntry {
  rank: number;
  teamCode: string;
  teamName: string;
  averageScore: number;
  maxScore: number;
  qualified: boolean;
  members: LeaderboardMember[];
}

interface LeaderboardPayload {
  examTitle: string;
  totalQualified: number;
  leaderboard: LeaderboardEntry[];
}

interface Round2Entry {
  rank: number;
  participantName: string;
  teamName: string;
  teamId: string;
  totalScore: number;
  quality: number;
  prompting: number;
  concept: number;
  design: number;
  themeComplexity: number;
  themeType: string;
  uploadTime: string;
  duplicateStatus: string;
  notes: string;
}

interface Round2Payload {
  published: boolean;
  eventTitle: string;
  subtitle?: string;
  publishedAt?: string;
  maxScore: number;
  totalSubmissions: number;
  standings: Round2Entry[];
}

type ActiveRoundTab = 'round2' | 'round1';

export function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<ActiveRoundTab>('round2');
  const [round1Data, setRound1Data] = useState<LeaderboardPayload | null>(null);
  const [round2Data, setRound2Data] = useState<Round2Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const loadResults = async () => {
    setLoading(true);
    setError(null);
    try {
      const [r2Res, r1Res] = await Promise.all([
        fetch('/round2-results.json', { cache: 'no-store' }),
        fetch('/leaderboard.json', { cache: 'no-store' }),
      ]);

      if (!r2Res.ok && !r1Res.ok) {
        throw new Error('Unable to load standings.');
      }

      if (r2Res.ok) {
        const r2Payload = (await r2Res.json()) as Round2Payload;
        setRound2Data(r2Payload);
      }

      if (r1Res.ok) {
        const r1Payload = (await r1Res.json()) as LeaderboardPayload;
        setRound1Data(r1Payload);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load leaderboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadResults();
  }, []);

  const handleTabChange = (tab: ActiveRoundTab) => {
    setActiveTab(tab);
    setQuery('');
    setExpandedRow(null);
  };

  const r2Rows = round2Data?.standings ?? [];
  const r2Top3 = r2Rows.slice(0, 3);

  const filteredR2Rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return r2Rows;
    return r2Rows.filter(
      (entry) =>
        entry.participantName.toLowerCase().includes(q) ||
        entry.teamName.toLowerCase().includes(q) ||
        entry.teamId.toLowerCase().includes(q) ||
        entry.notes.toLowerCase().includes(q)
    );
  }, [r2Rows, query]);

  const r1Rows = round1Data?.leaderboard ?? [];
  const r1Top3 = r1Rows.slice(0, 3);

  const filteredR1Rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return r1Rows;
    return r1Rows.filter(
      (entry) =>
        entry.teamName.toLowerCase().includes(q) ||
        entry.teamCode.toLowerCase().includes(q) ||
        entry.members.some((m) => m.name.toLowerCase().includes(q))
    );
  }, [r1Rows, query]);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Top Breadcrumb & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_#1E1E1E] text-xs sm:text-sm font-bold text-[#1E1E1E] hover:-translate-y-0.5 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Round Switcher */}
          <div className="inline-flex items-center p-1 rounded-full bg-[#F1F3F4] border border-[#DADCE0]">
            <button
              type="button"
              onClick={() => handleTabChange('round2')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'round2'
                  ? 'bg-[#4285F4] text-white shadow-xs'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Round 2 Final</span>
            </button>
            <button
              type="button"
              onClick={() => handleTabChange('round1')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                activeTab === 'round1'
                  ? 'bg-[#1E1E1E] text-white shadow-xs'
                  : 'text-[#5F6368] hover:text-[#202124]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>Round 1 Quiz</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => void loadResults()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white hover:bg-[#F8F9FA] border border-[#DADCE0] text-xs sm:text-sm font-bold text-[#202124] transition-colors cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Hero Banner Card */}
      <div className="gdg-card rounded-3xl overflow-hidden bg-white">
        <GoogleColorBar />
        {activeTab === 'round2' ? (
          <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-3 min-w-0">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E6F4EA] text-[#137333] text-[11px] font-extrabold uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>TECHXMAS 2026 &bull; OFFICIAL ROUND 2 RESULTS</span>
              </div>

              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FEF7E0] border border-[#FBBC05]/40 flex items-center justify-center shrink-0">
                  <Trophy className="w-6 h-6 text-[#F29900]" />
                </div>
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124] tracking-tight leading-tight">
                    Round 2 Final Results
                  </h1>
                  <p className="text-xs sm:text-sm text-[#5F6368] mt-0.5">
                    {round2Data?.subtitle ?? 'AI Image Generation Challenge (Gemini Nano Banana)'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                {[
                  { label: 'Quality', pts: 25 },
                  { label: 'Prompting', pts: 20 },
                  { label: 'Concept', pts: 20 },
                  { label: 'Design', pts: 20 },
                  { label: 'Complexity', pts: 15 },
                ].map((item) => (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F8F9FA] border border-[#E8EAED] text-[11px] font-semibold text-[#5F6368]"
                  >
                    <span>{item.label}</span>
                    <span className="font-mono font-bold text-[#202124]">/{item.pts}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 shrink-0 self-start md:self-center">
              <div className="rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden min-w-[116px] text-center">
                <div className="h-1 w-full bg-[#4285F4]" />
                <div className="px-4 py-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                    SUBMISSIONS
                  </div>
                  <div className="text-2xl font-extrabold text-[#202124] mt-0.5 tabular-nums">
                    {round2Data?.totalSubmissions ?? r2Rows.length}
                  </div>
                </div>
              </div>
              <div className="rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden min-w-[116px] text-center">
                <div className="h-1 w-full bg-[#34A853]" />
                <div className="px-4 py-3">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                    MAX SCORE
                  </div>
                  <div className="text-2xl font-extrabold text-[#202124] mt-0.5 tabular-nums">
                    {round2Data?.maxScore ?? 100}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E6F4EA] text-[#137333] text-[11px] font-extrabold uppercase tracking-wider">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                <span>OFFICIAL ROUND 1 STANDINGS &bull; TOP 20 QUALIFIED</span>
              </div>
              <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-[#1E1E1E] tracking-tight flex items-center gap-3">
                <Trophy className="w-8 h-8 sm:w-9 sm:h-9 text-[#FBBC05] shrink-0" />
                <span>TechXmas 2026 Round 1 Leaderboard</span>
              </h1>
              <p className="text-sm sm:text-base text-[#5F6368] max-w-2xl">
                {round1Data?.examTitle ?? 'TechXmas 2026 - Round 1 Qualifying Quiz'} &bull; Ranked by
                3-member team arithmetic average (out of 30). Top 20 squads qualified for Round 2.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 shrink-0">
              <div className="rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#4285F4] px-4 py-3 text-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                  QUALIFIED TEAMS
                </div>
                <div className="text-2xl font-extrabold text-[#202124] mt-0.5 tabular-nums">
                  {round1Data?.totalQualified ?? 20}
                </div>
              </div>
              <div className="rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#34A853] px-4 py-3 text-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                  MAX SCORE
                </div>
                <div className="text-2xl font-extrabold text-[#202124] mt-0.5 tabular-nums">
                  30.00
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Loading */}
      {loading && (
        <div className="bg-white rounded-3xl border border-[#DADCE0] p-12 text-center text-sm font-semibold text-[#5F6368]">
          Loading official standings...
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-amber-50 rounded-3xl border border-amber-200 p-8 text-center space-y-2">
          <Trophy className="w-8 h-8 text-amber-500 mx-auto" />
          <h2 className="text-base font-bold text-amber-900">Unable to Load Standings</h2>
          <p className="text-xs sm:text-sm text-amber-800 max-w-md mx-auto">{error}</p>
        </div>
      )}

      {/* ==================== ROUND 2 TAB ==================== */}
      {!loading && !error && activeTab === 'round2' && (
        <>
          {/* Top 3 Podium */}
          {r2Top3.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:items-end pt-2">
              {r2Top3.map((entry, idx) => {
                const isFirst = idx === 0;
                const isSecond = idx === 1;

                const orderClass = isFirst
                  ? 'order-1 md:order-2 md:-translate-y-2'
                  : isSecond
                    ? 'order-2 md:order-1'
                    : 'order-3 md:order-3';

                const placeLabel = isFirst
                  ? '1st Place • Winner'
                  : isSecond
                    ? '2nd Place • Runner-Up'
                    : '3rd Place • 2nd Runner-Up';

                const accentBar = isFirst
                  ? 'bg-[#FBBC05]'
                  : isSecond
                    ? 'bg-[#4285F4]'
                    : 'bg-[#34A853]';

                const badgeStyle = isFirst
                  ? 'bg-[#FEF7E0] text-[#B06000] border-[#FBBC05]/50'
                  : isSecond
                    ? 'bg-[#E8F0FE] text-[#1967D2] border-[#4285F4]/40'
                    : 'bg-[#E6F4EA] text-[#137333] border-[#34A853]/40';

                const cardBorder = isFirst
                  ? 'border-[#FBBC05] shadow-[0_10px_30px_rgba(251,188,5,0.16)]'
                  : isSecond
                    ? 'border-[#DADCE0] shadow-sm'
                    : 'border-[#DADCE0] shadow-sm';

                const scorePercent = Math.min(
                  100,
                  Math.round((entry.totalScore / (round2Data?.maxScore ?? 100)) * 100)
                );

                return (
                  <div
                    key={`${entry.rank}-${entry.teamId}-${entry.participantName}`}
                    className={`${orderClass} ${cardBorder} bg-white rounded-3xl border overflow-hidden flex flex-col transition-transform`}
                  >
                    <div className={`h-1.5 w-full ${accentBar}`} />

                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      {/* Header Row */}
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-extrabold uppercase tracking-wider whitespace-nowrap ${badgeStyle}`}
                        >
                          {isFirst ? (
                            <Trophy className="w-3.5 h-3.5 shrink-0" />
                          ) : (
                            <Medal className="w-3.5 h-3.5 shrink-0" />
                          )}
                          <span>{placeLabel}</span>
                        </span>
                      </div>

                      {/* Participant & Team */}
                      <div className="space-y-1.5">
                        <h2
                          className={`${
                            isFirst ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl'
                          } font-extrabold text-[#202124] tracking-tight truncate uppercase`}
                        >
                          {entry.participantName}
                        </h2>
                        <div className="flex items-center flex-wrap gap-1.5 text-xs">
                          <span className="font-semibold text-[#1A73E8] uppercase">{entry.teamName}</span>
                          <span className="text-[#DADCE0]">&bull;</span>
                          <span className="px-2 py-0.5 rounded-md bg-[#F8F9FA] border border-[#E8EAED] font-mono text-[11px] text-[#5F6368]">
                            {entry.teamId}
                          </span>
                        </div>
                      </div>

                      {/* Concept */}
                      <p className="text-xs text-[#5F6368] leading-relaxed line-clamp-2 min-h-[2.25rem]">
                        {entry.notes}
                      </p>

                      {/* Score + Progress */}
                      <div className="pt-3.5 border-t border-[#F1F3F4] space-y-2">
                        <div className="flex items-baseline justify-between">
                          <span className="text-[11px] font-bold text-[#5F6368] uppercase tracking-wider">
                            Final Score
                          </span>
                          <div className="font-mono tabular-nums">
                            <span className="text-2xl sm:text-3xl font-black text-[#202124]">
                              {entry.totalScore}
                            </span>
                            <span className="text-xs font-semibold text-[#5F6368]">
                              {' '}
                              / {round2Data?.maxScore ?? 100}
                            </span>
                          </div>
                        </div>
                        <div className="h-1.5 w-full rounded-full bg-[#F1F3F4] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${accentBar}`}
                            style={{ width: `${scorePercent}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Individual Submissions Table */}
          {r2Rows.length > 0 && (
            <div className="bg-white rounded-3xl border border-[#DADCE0] shadow-sm overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#E8EAED] flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <Search className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by participant, team, ID, or concept..."
                    aria-label="Search Round 2 results"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DADCE0] bg-[#F8F9FA] focus:bg-white text-xs sm:text-sm text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:border-[#4285F4]"
                  />
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F6368]">
                  <Award className="w-4 h-4 text-[#34A853]" />
                  <span>
                    Showing {filteredR2Rows.length} of {r2Rows.length} evaluated submissions
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F8F9FA] text-[#5F6368] text-[11px] font-bold uppercase tracking-wider border-b border-[#E8EAED]">
                    <tr>
                      <th className="px-4 sm:px-6 py-3.5">Rank</th>
                      <th className="px-4 sm:px-6 py-3.5">Participant</th>
                      <th className="px-4 sm:px-6 py-3.5">Team</th>
                      <th className="px-4 sm:px-6 py-3.5 hidden lg:table-cell">Concept</th>
                      <th className="px-4 sm:px-6 py-3.5 text-right">Score</th>
                      <th className="px-3 sm:px-4 py-3.5 text-right">Rubric</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F3F4]">
                    {filteredR2Rows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-10 text-center text-sm text-[#5F6368]">
                          No submissions matched &ldquo;{query}&rdquo;.
                        </td>
                      </tr>
                    ) : (
                      filteredR2Rows.map((entry) => {
                        const rowKey = `${entry.rank}-${entry.teamId}-${entry.participantName}`;
                        const isExpanded = expandedRow === rowKey;
                        return (
                          <Fragment key={rowKey}>
                            <tr
                              onClick={() => setExpandedRow(isExpanded ? null : rowKey)}
                              className="hover:bg-[#F8F9FA] transition-colors cursor-pointer"
                            >
                              <td className="px-4 sm:px-6 py-4 font-mono font-extrabold text-[#202124]">
                                {entry.rank}
                              </td>
                              <td className="px-4 sm:px-6 py-4">
                                <div className="font-bold text-[#202124] uppercase">
                                  {entry.participantName}
                                </div>
                                <div className="text-[11px] text-[#5F6368] sm:hidden">
                                  <span className="uppercase">{entry.teamName}</span> &bull; {entry.teamId}
                                </div>
                              </td>
                              <td className="px-4 sm:px-6 py-4">
                                <div className="font-semibold text-[#202124] uppercase">{entry.teamName}</div>
                                <div className="text-[11px] font-mono text-[#5F6368]">
                                  {entry.teamId}
                                </div>
                              </td>
                              <td className="px-4 sm:px-6 py-4 hidden lg:table-cell text-xs text-[#5F6368] max-w-xs truncate">
                                {entry.notes}
                              </td>
                              <td className="px-4 sm:px-6 py-4 text-right font-mono font-extrabold text-[#202124] tabular-nums">
                                {entry.totalScore}
                                <span className="text-[#5F6368] font-normal text-xs">
                                  {' '}
                                  / {round2Data?.maxScore ?? 100}
                                </span>
                              </td>
                              <td className="px-3 sm:px-4 py-4 text-right text-[#5F6368]">
                                <button
                                  type="button"
                                  aria-label={
                                    isExpanded
                                      ? `Collapse ${entry.participantName} rubric`
                                      : `Expand ${entry.participantName} rubric`
                                  }
                                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg hover:bg-[#E8EAED] text-[#5F6368]"
                                >
                                  {isExpanded ? (
                                    <ChevronUp className="w-4 h-4" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4" />
                                  )}
                                </button>
                              </td>
                            </tr>

                            {isExpanded && (
                              <tr className="bg-[#F8F9FA]/80">
                                <td colSpan={6} className="px-4 sm:px-6 py-4 space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <span className="font-bold text-[#202124]">
                                      Concept: <span className="font-normal text-[#5F6368]">{entry.notes}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1.5 text-[#5F6368] font-mono text-[11px]">
                                      <Clock className="w-3.5 h-3.5" />
                                      <span>{entry.uploadTime}</span>
                                      <span>&bull; {entry.themeType}</span>
                                      <span>&bull; {entry.duplicateStatus}</span>
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                                    {[
                                      { label: 'Quality', score: entry.quality, max: 25 },
                                      { label: 'Prompting', score: entry.prompting, max: 20 },
                                      { label: 'Concept', score: entry.concept, max: 20 },
                                      { label: 'Design', score: entry.design, max: 20 },
                                      { label: 'Complexity', score: entry.themeComplexity, max: 15 },
                                    ].map((metric) => (
                                      <div
                                        key={metric.label}
                                        className="rounded-xl bg-white border border-[#DADCE0] px-3 py-2 flex items-center justify-between gap-2"
                                      >
                                        <span className="text-[11px] font-semibold text-[#5F6368]">
                                          {metric.label}
                                        </span>
                                        <span className="text-xs font-mono font-extrabold text-[#202124]">
                                          {metric.score}/{metric.max}
                                        </span>
                                      </div>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {/* ==================== ROUND 1 TAB ==================== */}
      {!loading && !error && activeTab === 'round1' && (
        <>
          {r1Top3.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {r1Top3.map((entry, idx) => {
                const placeLabel = idx === 0 ? '1st Place' : idx === 1 ? '2nd Place' : '3rd Place';
                const topAccent = idx === 0 ? '#FBBC05' : idx === 1 ? '#4285F4' : '#34A853';
                const palette =
                  idx === 0
                    ? 'bg-gradient-to-br from-amber-50 via-white to-white border-amber-300'
                    : idx === 1
                      ? 'bg-gradient-to-br from-blue-50 via-white to-white border-blue-200'
                      : 'bg-gradient-to-br from-emerald-50 via-white to-white border-emerald-200';

                return (
                  <div
                    key={entry.teamCode}
                    className={`rounded-3xl border-2 p-6 shadow-sm flex flex-col justify-between gap-4 ${palette}`}
                    style={{ borderTopWidth: '6px', borderTopColor: topAccent }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#202124]">
                        <Medal
                          className={`w-4 h-4 shrink-0 ${
                            idx === 0
                              ? 'text-[#FBBC05]'
                              : idx === 1
                                ? 'text-[#4285F4]'
                                : 'text-[#34A853]'
                          }`}
                        />
                        <span>Rank {entry.rank}</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-white border border-[#202124]/20 text-[11px] font-extrabold text-[#202124]">
                        {placeLabel}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-lg font-extrabold text-[#202124] truncate">
                        {entry.teamName}
                      </h2>
                      <p className="text-xs font-mono text-[#5F6368]">{entry.teamCode}</p>
                    </div>

                    <div className="space-y-1 text-xs text-[#5F6368]">
                      {entry.members.map((m) => (
                        <div key={m.name} className="flex items-center justify-between gap-2">
                          <span className="truncate font-medium text-[#202124]">
                            {m.name}
                            {m.role === 'Captain' ? ' (C)' : ''}
                          </span>
                          <span className="font-mono font-semibold text-[#5F6368] shrink-0">
                            {m.score}/{entry.maxScore}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="pt-3 border-t border-slate-200/80 flex items-baseline justify-between">
                      <span className="text-[11px] font-bold text-[#5F6368] uppercase tracking-wider">
                        Team Average
                      </span>
                      <span className="text-2xl font-extrabold text-[#202124] font-mono tabular-nums">
                        {entry.averageScore.toFixed(2)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {r1Rows.length > 0 && (
            <div className="bg-white rounded-3xl border border-[#DADCE0] shadow-sm overflow-hidden">
              <div className="p-4 sm:p-5 border-b border-[#E8EAED] flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <Search className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search by team name, code, or member..."
                    aria-label="Search Round 1 leaderboard teams"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#DADCE0] bg-[#F8F9FA] focus:bg-white text-xs sm:text-sm text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:border-[#4285F4]"
                  />
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5F6368]">
                  <Award className="w-4 h-4 text-[#34A853]" />
                  <span>
                    Showing {filteredR1Rows.length} of {r1Rows.length} qualified teams
                  </span>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#F8F9FA] text-[#5F6368] text-[11px] font-bold uppercase tracking-wider border-b border-[#E8EAED]">
                    <tr>
                      <th className="px-4 sm:px-6 py-3.5">Rank</th>
                      <th className="px-4 sm:px-6 py-3.5">Team</th>
                      <th className="px-4 sm:px-6 py-3.5 hidden md:table-cell">Squad Members</th>
                      <th className="px-4 sm:px-6 py-3.5 hidden sm:table-cell">Status</th>
                      <th className="px-4 sm:px-6 py-3.5 text-right">Team Avg</th>
                      <th className="px-3 sm:px-4 py-3.5 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1F3F4]">
                    {filteredR1Rows.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-6 py-10 text-center text-sm text-[#5F6368]">
                          No teams matched &ldquo;{query}&rdquo;.
                        </td>
                      </tr>
                    ) : (
                      filteredR1Rows.map((entry) => {
                        const isExpanded = expandedRow === entry.teamCode;
                        return (
                          <Fragment key={entry.teamCode}>
                            <tr
                              onClick={() =>
                                setExpandedRow(isExpanded ? null : entry.teamCode)
                              }
                              className="hover:bg-[#F8F9FA] transition-colors cursor-pointer"
                            >
                              <td className="px-4 sm:px-6 py-4 font-mono font-extrabold text-[#202124]">
                                {entry.rank}
                              </td>
                              <td className="px-4 sm:px-6 py-4">
                                <div className="font-bold text-[#202124]">{entry.teamName}</div>
                                <div className="text-[11px] font-mono text-[#5F6368]">
                                  {entry.teamCode}
                                </div>
                              </td>
                              <td className="px-4 sm:px-6 py-4 hidden md:table-cell text-xs text-[#5F6368]">
                                {entry.members.map((m) => m.name).join(', ')}
                              </td>
                              <td className="px-4 sm:px-6 py-4 hidden sm:table-cell">
                                {entry.qualified && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F4EA] text-[#137333] text-[10px] font-extrabold uppercase tracking-wider">
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>QUALIFIED</span>
                                  </span>
                                )}
                              </td>
                              <td className="px-4 sm:px-6 py-4 text-right font-mono font-extrabold text-[#202124] tabular-nums">
                                {entry.averageScore.toFixed(2)}
                                <span className="text-[#5F6368] font-normal text-xs">
                                  {' '}
                                  / {entry.maxScore}
                                </span>
                              </td>
                              <td className="px-3 sm:px-4 py-4 text-right text-[#5F6368]">
                                <button
                                  type="button"
                                  aria-label={
                                    isExpanded
                                      ? `Collapse ${entry.teamName} details`
                                      : `Expand ${entry.teamName} details`
                                  }
                                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg hover:bg-[#E8EAED] text-[#5F6368]"
                                >
                                  {isExpanded ? (
                                    <ChevronUp className="w-4 h-4" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4" />
                                  )}
                                </button>
                              </td>
                            </tr>

                            {isExpanded && (
                              <tr className="bg-[#F8F9FA]/80">
                                <td colSpan={6} className="px-4 sm:px-6 py-4">
                                  <div className="flex items-center gap-2 text-xs font-bold text-[#202124] mb-2.5">
                                    <Users className="w-3.5 h-3.5 text-[#4285F4]" />
                                    <span>Individual Round 1 Scores</span>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    {entry.members.map((m) => (
                                      <div
                                        key={m.name}
                                        className="rounded-xl bg-white border border-[#DADCE0] px-3.5 py-2.5 flex items-center justify-between gap-2"
                                      >
                                        <div className="min-w-0">
                                          <div className="text-xs font-bold text-[#202124] truncate">
                                            {m.name}
                                          </div>
                                          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#5F6368]">
                                            {m.role}
                                          </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                          <div className="text-xs font-mono font-extrabold text-[#202124]">
                                            {m.score}/{entry.maxScore}
                                          </div>
                                          <div className="text-[10px] text-[#137333] font-semibold">
                                            {m.accuracyPercent.toFixed(0)}% acc
                                          </div>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
