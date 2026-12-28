import { useCallback, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { DriveArtworkImage } from '../components/DriveArtworkImage';
import { ArtworkLightboxModal } from '../components/ArtworkLightboxModal';
import { VoteOfThanksSection } from '../components/VoteOfThanksSection';
import {
  RESULTS_REVEAL_AT_MS,
  ResultsRevealCountdown,
} from '../components/ResultsRevealCountdown';
import { triggerReplayConfetti } from '../components/FullScreenConfetti';
import { FINAL_RESULTS, FinalTeamResult } from '../data/finalResults';
import {
  GdgBronzeMedalBadge,
  GdgChampionCrownBadge,
  GdgSilverMedalBadge,
  GeminiSparkleIcon,
  GoogleCheckIcon,
  GoogleCloseIcon,
  GooglePaletteSparkleIcon,
  GooglePersonIcon,
  GoogleSearchIcon,
  GoogleVerifiedReviewIcon,
  GoogleZoomInIcon,
} from '../components/GdgMaterialIcons';

type ListFilter = 'rest' | 'all';

const PODIUM_STYLE: Record<
  number,
  {
    label: string;
    bar: string;
    cardBorder: string;
    badge: string;
    avgText: string;
    orderClass: string;
    heightClass: string;
    isChampion: boolean;
  }
> = {
  1: {
    label: 'Champion • 1st Place',
    bar: 'bg-gradient-to-r from-[#4285F4] via-[#FBBC05] to-[#34A853]',
    cardBorder: 'border-[#FBBC05] shadow-[0_12px_40px_rgba(251,188,5,0.18)]',
    badge: 'bg-[#FEF7E0] text-[#B06000] border-[#FBBC05]',
    avgText: 'text-[#B06000]',
    orderClass: 'order-1 md:order-2',
    heightClass: 'md:-mt-4',
    isChampion: true,
  },
  2: {
    label: 'Runner-Up • 2nd Place',
    bar: 'bg-[#4285F4]',
    cardBorder: 'border-[#4285F4]/50 shadow-md',
    badge: 'bg-[#E8F0FE] text-[#1A73E8] border-[#4285F4]/50',
    avgText: 'text-[#1A73E8]',
    orderClass: 'order-2 md:order-1',
    heightClass: 'md:mt-3',
    isChampion: false,
  },
  3: {
    label: '2nd Runner-Up • 3rd Place',
    bar: 'bg-[#34A853]',
    cardBorder: 'border-[#34A853]/50 shadow-md',
    badge: 'bg-[#E6F4EA] text-[#137333] border-[#34A853]/50',
    avgText: 'text-[#137333]',
    orderClass: 'order-3 md:order-3',
    heightClass: 'md:mt-3',
    isChampion: false,
  },
};

export function LandingPage() {
  const [isRevealed, setIsRevealed] = useState<boolean>(
    () => Date.now() >= RESULTS_REVEAL_AT_MS
  );
  const [selectedTeam, setSelectedTeam] = useState<FinalTeamResult | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [listFilter, setListFilter] = useState<ListFilter>('rest');

  const handleReveal = useCallback(() => {
    setIsRevealed((prev) => {
      if (!prev) {
        window.setTimeout(() => {
          triggerReplayConfetti();
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }, 120);
      }
      return true;
    });
  }, []);

  // Stepped layout order on desktop: #2 (left) | #1 (center, taller) | #3 (right)
  const podiumTeams = [FINAL_RESULTS[1], FINAL_RESULTS[0], FINAL_RESULTS[2]];

  const filteredListTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FINAL_RESULTS.filter((team) => {
      if (listFilter === 'rest' && team.rank <= 3) return false;
      if (!q) return true;
      const memberMatch = team.members.some((m) => m.name.toLowerCase().includes(q));
      return (
        team.teamName.toLowerCase().includes(q) ||
        team.teamId.toLowerCase().includes(q) ||
        team.bestMember.toLowerCase().includes(q) ||
        memberMatch
      );
    });
  }, [searchQuery, listFilter]);

  const handlePrevTeam = () => {
    if (!selectedTeam) return;
    const idx = FINAL_RESULTS.findIndex((t) => t.teamId === selectedTeam.teamId);
    const prevIdx = (idx - 1 + FINAL_RESULTS.length) % FINAL_RESULTS.length;
    setSelectedTeam(FINAL_RESULTS[prevIdx]);
  };

  const handleNextTeam = () => {
    if (!selectedTeam) return;
    const idx = FINAL_RESULTS.findIndex((t) => t.teamId === selectedTeam.teamId);
    const nextIdx = (idx + 1) % FINAL_RESULTS.length;
    setSelectedTeam(FINAL_RESULTS[nextIdx]);
  };

  const getListRankStyle = (rank: number) => {
    if (rank === 1) return 'bg-[#FEF7E0] text-[#B06000] border-[#FBBC05]';
    if (rank === 2) return 'bg-[#E8F0FE] text-[#1A73E8] border-[#4285F4]/60';
    if (rank === 3) return 'bg-[#E6F4EA] text-[#137333] border-[#34A853]/60';
    if (rank <= 10) return 'bg-[#FCE8E6] text-[#C5221F] border-[#EA4335]/35';
    return 'bg-[#F8F9FA] text-[#5F6368] border-[#DADCE0]';
  };

  const renderPodiumMedal = (rank: number) => {
    if (rank === 1) return <GdgChampionCrownBadge className="w-4 h-4 shrink-0" />;
    if (rank === 2) return <GdgSilverMedalBadge className="w-4 h-4 shrink-0" />;
    return <GdgBronzeMedalBadge className="w-4 h-4 shrink-0" />;
  };

  if (!isRevealed) {
    return <ResultsRevealCountdown onReveal={handleReveal} />;
  }

  return (
    <div className="relative bg-[#FFFFFF] overflow-x-clip">
      {/* Subtle Ambient Google Radial Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[540px]"
        style={{
          background:
            'radial-gradient(circle at 15% 18%, rgba(66, 133, 244, 0.08), transparent 42%), radial-gradient(circle at 50% 6%, rgba(251, 188, 5, 0.11), transparent 40%), radial-gradient(circle at 86% 20%, rgba(52, 168, 83, 0.08), transparent 42%)',
        }}
      />

      {/* ============================================================
          SHAPE STYLE A: TOP 3 CHAMPIONS PODIUM (#podium)
          Vertical Arch / Crowned Trophy Cards (rounded-3xl)
         ============================================================ */}
      <section id="podium" className="relative z-10 pt-7 sm:pt-14 pb-12 sm:pb-20 scroll-mt-16">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
          {/* Compact Official Header */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="text-center max-w-2xl mx-auto space-y-2.5 sm:space-y-3"
          >
            <div className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-1 rounded-full bg-white border border-[#DADCE0] shadow-xs text-[#202124] text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider max-w-full text-center leading-snug">
              <GooglePaletteSparkleIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
              <span>TECHXMAS 2026 &bull; GEMINI NANO BANANA SHOWCASE</span>
            </div>

            <h1 className="font-display text-[28px] sm:text-5xl font-black tracking-tight text-[#202124] leading-[1.1]">
              <span className="text-[#1A73E8]">Nano Banana</span> Art Gallery
            </h1>

            <p className="text-[13px] sm:text-base text-[#5F6368] leading-relaxed px-1 sm:px-0">
              Showcasing the highest-scoring festive AI artworks crafted with Gemini Nano
              Banana&mdash;celebrating creativity, prompt engineering, visual storytelling, and full
              squad collaboration.
            </p>
          </motion.div>

          {/* 3-Column Stepped Vertical Trophy Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 lg:gap-8 items-start">
            {podiumTeams.map((team, idx) => {
              const style = PODIUM_STYLE[team.rank];
              return (
                <motion.div
                  key={team.teamId}
                  initial={{ opacity: 0, y: 24, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    type: 'spring',
                    stiffness: 110,
                    damping: 18,
                    delay: style.isChampion ? 0.08 : 0.16 + idx * 0.05,
                  }}
                  whileHover={{ y: -6 }}
                  className={`relative ${style.orderClass} ${style.heightClass}`}
                >
                  {/* Animated Google-Colored Shimmer Halo on Rank #1 */}
                  {style.isChampion && (
                    <motion.div
                      aria-hidden="true"
                      animate={{ opacity: [0.45, 0.85, 0.45] }}
                      transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
                      className="pointer-events-none absolute -inset-[3px] rounded-[27px] bg-gradient-to-r from-[#4285F4] via-[#FBBC05] to-[#34A853] blur-[6px] opacity-60"
                    />
                  )}

                  <article
                    className={`relative bg-white rounded-2xl sm:rounded-3xl border overflow-hidden flex flex-col transition-shadow ${style.cardBorder}`}
                  >
                    <div className={`h-2 w-full ${style.bar}`} />

                    <div className="p-4 sm:p-6 space-y-3.5 sm:space-y-4">
                      {/* Rank & ID */}
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-semibold uppercase tracking-wider ${style.badge}`}
                        >
                          {renderPodiumMedal(team.rank)}
                          <span>{style.label}</span>
                        </span>
                        <span className="font-mono text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[#5F6368]">
                          {team.teamId}
                        </span>
                      </div>

                      {/* Team Name & Score */}
                      <div>
                        <h2 className="font-display text-2xl sm:text-[26px] font-extrabold text-[#202124] leading-tight">
                          {team.teamName}
                        </h2>
                        <div className="mt-1.5 flex items-baseline gap-2.5">
                          <span
                            className={`font-mono text-2xl sm:text-3xl font-black tabular-nums ${style.avgText}`}
                          >
                            {team.teamAverage.toFixed(2)}
                          </span>
                          <span className="text-xs font-semibold text-[#5F6368]">
                            Team Avg &bull;{' '}
                            <strong className="text-[#202124]">{team.totalScore}/300</strong>
                          </span>
                        </div>
                      </div>

                      {/* Large 16:10 Clickable Artwork Frame (In-App Lightbox Only) */}
                      <button
                        type="button"
                        onClick={() => setSelectedTeam(team)}
                        className="group relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-[#DADCE0] bg-[#111315] cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                        aria-label={`Preview ${team.teamName} winning artwork by ${team.bestMember}`}
                      >
                        <DriveArtworkImage
                          fileId={team.fileId}
                          size={1000}
                          loading="eager"
                          alt={`${team.teamName} best artwork by ${team.bestMember}`}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white hover:bg-[#F8F9FA] text-[#202124] border border-[#DADCE0] shadow-md text-xs font-semibold opacity-0 group-hover:opacity-100 transition-all duration-200">
                            <GoogleZoomInIcon className="w-4 h-4 text-[#1A73E8]" />
                            <span>Preview Artwork</span>
                          </span>
                        </div>
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3 py-2 flex items-center justify-between gap-2 text-white text-xs">
                          <span className="inline-flex items-center gap-1 truncate font-semibold">
                            <GeminiSparkleIcon className="w-3.5 h-3.5 shrink-0" color="#FBBC05" />
                            <span className="truncate">
                              Best: {team.bestMember} ({team.bestScore}/100)
                            </span>
                          </span>
                          <GoogleZoomInIcon className="w-4 h-4 shrink-0 text-white/90" />
                        </div>
                      </button>

                      {/* 3 Individual Member Score Pills */}
                      <div className="space-y-1.5">
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                          Individual Scores
                        </div>
                        <div className="flex flex-col gap-1.5">
                          {team.members.map((member) => {
                            const isBest =
                              member.name === team.bestMember && member.score === team.bestScore;
                            return (
                              <div
                                key={`${team.teamId}-${member.name}`}
                                className={`px-3 py-1.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                                  isBest
                                    ? 'bg-[#FEF7E0]/75 border-[#FBBC05]/55 font-semibold text-[#202124]'
                                    : 'bg-[#F8F9FA] border-[#E8EAED] text-[#3C4043]'
                                }`}
                              >
                                <span className="inline-flex items-center gap-1.5 truncate">
                                  {isBest ? (
                                    <GeminiSparkleIcon
                                      className="w-3.5 h-3.5 shrink-0"
                                      color="#FBBC05"
                                    />
                                  ) : (
                                    <GooglePersonIcon className="w-3.5 h-3.5 shrink-0" />
                                  )}
                                  <span className="truncate">{member.name}</span>
                                </span>
                                <span className="font-mono font-bold tabular-nums shrink-0">
                                  {member.score}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Concise Judging Highlight + Secondary GDG Action Button */}
                      <div className="border-t border-[#E8EAED] pt-3 space-y-3">
                        <div className="flex items-start gap-2 text-xs text-[#5F6368] leading-relaxed">
                          <GoogleVerifiedReviewIcon className="w-4 h-4 shrink-0 mt-0.5" />
                          <p>{team.highlight}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedTeam(team)}
                          className="w-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-white hover:bg-[#F8F9FA] text-[#202124] border border-[#DADCE0] hover:border-[#4285F4] shadow-xs hover:-translate-y-0.5 text-xs font-semibold transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                        >
                          <GoogleZoomInIcon className="w-4 h-4 text-[#1A73E8] shrink-0" />
                          <span>Preview Artwork</span>
                        </button>
                      </div>
                    </div>
                  </article>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          SHAPE STYLE B: ALL TEAMS RANKED LIST (#teams-list)
          Horizontal Wide List Rows (max-w-5xl mx-auto flex flex-col gap-3.5)
         ============================================================ */}
      <section
        id="teams-list"
        className="relative z-10 py-12 sm:py-20 bg-[#F8F9FA] border-t border-[#E8EAED] scroll-mt-16"
      >
        <div className="max-w-5xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-6 sm:space-y-7">
          {/* Header + Search + Tabs */}
          <div className="space-y-4 sm:space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#E8F0FE] border border-[#4285F4]/35 text-[#1A73E8] text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider">
                  <GeminiSparkleIcon className="w-3.5 h-3.5 shrink-0" color="#4285F4" />
                  <span>Ranked Standings &amp; Judging Reviews</span>
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#202124]">
                  All Teams List
                </h2>
              </div>

              <div className="relative w-full sm:w-72">
                <GoogleSearchIcon className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search team, ID, or member..."
                  aria-label="Search team, ID, or member"
                  className="w-full h-11 sm:h-10 pl-10 pr-9 rounded-full bg-white border border-[#DADCE0] text-base sm:text-sm text-[#202124] placeholder:text-[#5F6368] transition-colors focus:outline-none focus:ring-2 focus:ring-[#4285F4]/35 focus:border-[#1A73E8]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-[#F1F3F4] text-[#5F6368] flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <GoogleCloseIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex items-center gap-2"
                role="tablist"
                aria-label="Filter team ranks"
              >
                {[
                  { key: 'rest', label: 'Ranks 4–19' },
                  { key: 'all', label: 'All 19 Teams' },
                ].map((tab) => {
                  const active = listFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setListFilter(tab.key as ListFilter)}
                      className={`inline-flex items-center gap-1.5 px-4 min-h-[40px] sm:min-h-0 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${
                        active
                          ? 'bg-[#E8F0FE] text-[#1A73E8] border-[#1A73E8]/30'
                          : 'bg-white text-[#5F6368] hover:bg-[#F1F3F4] border-[#DADCE0]'
                      }`}
                    >
                      {active && <GoogleCheckIcon className="w-3.5 h-3.5 shrink-0" />}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-xs font-semibold text-[#5F6368]">
                Showing <strong className="text-[#202124]">{filteredListTeams.length}</strong>{' '}
                {filteredListTeams.length === 1 ? 'team' : 'teams'}
              </span>
            </div>
          </div>

          {/* Horizontal Wide Rows */}
          {filteredListTeams.length === 0 ? (
            <div className="bg-white border border-[#DADCE0] rounded-xl p-10 text-center space-y-3">
              <p className="font-display text-base font-bold text-[#202124]">
                No teams matched "{searchQuery}"
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setListFilter('all');
                }}
                className="px-4 py-2 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs font-semibold shadow-sm hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
              >
                Show All 19 Teams
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3.5">
              {filteredListTeams.map((team, idx) => (
                <motion.article
                  key={team.teamId}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.28, delay: Math.min(idx * 0.025, 0.18) }}
                  className="rounded-xl bg-white border border-[#DADCE0] hover:border-[#4285F4]/60 hover:shadow-md transition-all duration-200 p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center"
                >
                  {/* Column 1: Left Rank & Average Pill */}
                  <div className="lg:col-span-2 flex lg:flex-col items-center lg:items-start justify-between gap-2">
                    <span
                      className={`inline-flex items-center justify-center gap-1 min-w-[46px] h-9 px-2.5 rounded-xl border font-mono text-sm font-extrabold tabular-nums ${getListRankStyle(
                        team.rank
                      )}`}
                    >
                      {team.rank <= 3 && renderPodiumMedal(team.rank)}
                      <span>#{team.rank}</span>
                    </span>
                    <div className="text-right lg:text-left">
                      <div className="font-mono text-lg font-extrabold text-[#202124] tabular-nums leading-none">
                        {team.teamAverage.toFixed(2)}
                      </div>
                      <div className="text-[11px] font-semibold text-[#5F6368] mt-1 tabular-nums">
                        Total: {team.totalScore}/300
                      </div>
                    </div>
                  </div>

                  {/* Column 2: Center-Left Team & Individual Member Scores */}
                  <div className="lg:col-span-4 space-y-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base sm:text-lg font-extrabold text-[#202124] truncate">
                        {team.teamName}
                      </h3>
                      <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[#5F6368]">
                        {team.teamId}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {team.members.map((member, mIdx) => {
                        const isBest =
                          member.name === team.bestMember && member.score === team.bestScore;
                        const isMissing = member.name === 'Not Submitted';
                        return (
                          <span
                            key={`${team.teamId}-${mIdx}-${member.name}`}
                            className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg border text-[11px] font-semibold ${
                              isBest
                                ? 'bg-[#FEF7E0]/80 border-[#FBBC05]/60 text-[#202124]'
                                : isMissing
                                ? 'bg-[#F8F9FA] border-dashed border-[#DADCE0] text-[#5F6368] italic'
                                : 'bg-[#F8F9FA] border-[#E8EAED] text-[#3C4043]'
                            }`}
                          >
                            {isBest ? (
                              <GeminiSparkleIcon
                                className="w-3 h-3 shrink-0"
                                color="#FBBC05"
                              />
                            ) : (
                              <GooglePersonIcon className="w-3 h-3 shrink-0" />
                            )}
                            <span className="truncate max-w-[180px] sm:max-w-[140px]">{member.name}</span>
                            <span className="text-[#5F6368]">&bull;</span>
                            <span className="font-mono font-bold tabular-nums">
                              {member.score}/100
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Column 3: Center-Right Judging Review */}
                  <div className="lg:col-span-4 lg:border-l lg:border-[#E8EAED] lg:pl-4">
                    <div className="flex items-start gap-2 text-xs sm:text-[13px] text-[#5F6368] leading-relaxed">
                      <GoogleVerifiedReviewIcon className="w-4 h-4 shrink-0 mt-0.5" />
                      <p>
                        <strong className="text-[#202124] font-semibold">Review:</strong>{' '}
                        {team.highlight}
                      </p>
                    </div>
                  </div>

                  {/* Column 4: Right Artwork Preview Thumbnail (In-App Lightbox Only) */}
                  <div className="lg:col-span-2 flex justify-start lg:justify-end">
                    <button
                      type="button"
                      onClick={() => setSelectedTeam(team)}
                      className="group relative w-full aspect-[16/10] sm:w-44 sm:h-24 sm:aspect-auto lg:w-36 lg:h-24 rounded-xl sm:rounded-lg overflow-hidden border border-[#DADCE0] hover:border-[#4285F4] bg-[#111315] shrink-0 cursor-pointer transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                      aria-label={`Preview ${team.teamName} artwork by ${team.bestMember}`}
                    >
                      <DriveArtworkImage
                        fileId={team.fileId}
                        size={1000}
                        alt={`${team.teamName} best artwork by ${team.bestMember}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors hidden lg:flex items-center justify-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-[#202124] border border-[#DADCE0] shadow-sm text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                          <GoogleZoomInIcon className="w-3.5 h-3.5 text-[#1A73E8]" />
                          <span>Preview</span>
                        </span>
                      </span>
                      <span className="lg:hidden absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/40 to-transparent px-3 py-2 flex items-center justify-between gap-2 text-white text-xs font-semibold">
                        <span className="truncate">Best: {team.bestMember} ({team.bestScore}/100)</span>
                        <span className="inline-flex items-center gap-1 shrink-0 text-[#FFE7A5]">
                          <GoogleZoomInIcon className="w-3.5 h-3.5" />
                          <span>Tap</span>
                        </span>
                      </span>
                    </button>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Animated Vote of Thanks & Future Events Section */}
      <VoteOfThanksSection />

      {/* In-App Fullscreen Lightbox Modal with Prev/Next Navigation */}
      <ArtworkLightboxModal
        team={selectedTeam}
        onClose={() => setSelectedTeam(null)}
        onPrev={handlePrevTeam}
        onNext={handleNextTeam}
      />
    </div>
  );
}
