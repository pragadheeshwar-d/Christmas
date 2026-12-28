import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Award,
  CheckCircle2,
  Maximize2,
  Search,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import {
  FairyLightGarland,
  GdgBracketMark,
  GoogleColorBar,
  SnowWaveDivider,
} from '../components/FestiveDecorations';
import { DriveArtworkImage } from '../components/DriveArtworkImage';
import { ArtworkLightboxModal } from '../components/ArtworkLightboxModal';
import { FINAL_RESULTS, FinalTeamResult } from '../data/finalResults';

type FilterMode = 'all' | 'top3' | 'top10';

const PODIUM_META: Record<
  number,
  {
    label: string;
    ring: string;
    topBar: string;
    badge: string;
    scoreText: string;
    orderClass: string;
    elevationClass: string;
  }
> = {
  1: {
    label: 'Champion • 1st Place',
    ring: 'border-[#FBBC05] ring-2 ring-[#FBBC05]/40 shadow-xl',
    topBar: 'bg-[#FBBC05]',
    badge: 'bg-[#FEF7E0] text-[#B06000] border-[#FBBC05]',
    scoreText: 'text-[#B06000]',
    orderClass: 'order-1 lg:order-2',
    elevationClass: 'lg:-mt-4',
  },
  2: {
    label: 'Runner-Up • 2nd Place',
    ring: 'border-[#4285F4]/60 shadow-lg',
    topBar: 'bg-[#4285F4]',
    badge: 'bg-[#E8F0FE] text-[#1A73E8] border-[#4285F4]/60',
    scoreText: 'text-[#1A73E8]',
    orderClass: 'order-2 lg:order-1',
    elevationClass: '',
  },
  3: {
    label: '2nd Runner-Up • 3rd Place',
    ring: 'border-[#34A853]/60 shadow-lg',
    topBar: 'bg-[#34A853]',
    badge: 'bg-[#E6F4EA] text-[#137333] border-[#34A853]/60',
    scoreText: 'text-[#137333]',
    orderClass: 'order-3 lg:order-3',
    elevationClass: '',
  },
};

export function LandingPage() {
  const navigate = useNavigate();
  const confettiFiredRef = useRef(false);
  const [selectedTeam, setSelectedTeam] = useState<FinalTeamResult | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  const champion = FINAL_RESULTS[0];
  const podiumTeams = [FINAL_RESULTS[1], FINAL_RESULTS[0], FINAL_RESULTS[2]];

  useEffect(() => {
    if (confettiFiredRef.current) return;
    confettiFiredRef.current = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const colors = ['#4285F4', '#EA4335', '#FBBC05', '#34A853'];
    confetti({
      particleCount: 55,
      spread: 72,
      startVelocity: 32,
      origin: { y: 0.25 },
      colors,
      ticks: 180,
      gravity: 0.9,
      scalar: 0.95,
    });
  }, []);

  const filteredTeams = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FINAL_RESULTS.filter((team) => {
      if (filterMode === 'top3' && team.rank > 3) return false;
      if (filterMode === 'top10' && team.rank > 10) return false;
      if (!q) return true;
      const memberMatch = team.members.some((m) => m.name.toLowerCase().includes(q));
      return (
        team.teamName.toLowerCase().includes(q) ||
        team.teamId.toLowerCase().includes(q) ||
        team.bestMember.toLowerCase().includes(q) ||
        memberMatch
      );
    });
  }, [searchQuery, filterMode]);

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const getRankBadgeStyle = (rank: number) => {
    if (rank === 1) return 'bg-[#FEF7E0] text-[#B06000] border-[#FBBC05]';
    if (rank === 2) return 'bg-[#E8F0FE] text-[#1A73E8] border-[#4285F4]';
    if (rank === 3) return 'bg-[#E6F4EA] text-[#137333] border-[#34A853]';
    if (rank <= 10) return 'bg-[#FCE8E6] text-[#C5221F] border-[#EA4335]/40';
    return 'bg-[#F8F9FA] text-[#5F6368] border-[#DADCE0]';
  };

  return (
    <div id="top" className="relative overflow-x-clip">
      {/* ============================================================
          GRAND FINALE WRAP-UP HERO (Festive Red GDG Backdrop)
         ============================================================ */}
      <section className="relative bg-[radial-gradient(ellipse_at_top,_#EA4335_0%,_#D93025_55%,_#B31412_100%)] text-white pb-20 sm:pb-24 overflow-visible">
        <FairyLightGarland />

        {/* Subtle Warm Gold & Frost Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 18% 25%, rgba(255, 212, 39, 0.16), transparent 44%), radial-gradient(circle at 80% 78%, rgba(255, 255, 255, 0.12), transparent 44%)',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* LEFT COLUMN: Wrap-Up Headline & CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 text-center lg:text-left space-y-5"
            >
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-[#DADCE0] shadow-sm text-xs sm:text-sm font-semibold max-w-full">
                <GdgBracketMark className="w-6 h-3" outlined />
                <span className="text-[#202124] truncate">
                  Google Developer Group <span className="text-[#1A73E8]">on Campus &bull; KCE</span>
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3">
                  <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-black tracking-tight leading-[1.05] text-white">
                    TechXmas <span className="text-[#FFE7A5]">2026</span>
                  </h1>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE7A5] text-[#202124] text-[11px] font-extrabold uppercase tracking-wider shadow-xs">
                    <Trophy className="w-3.5 h-3.5 text-[#B06000]" />
                    <span>GRAND FINALE CONCLUDED</span>
                  </span>
                </div>

                <p className="text-2xl sm:text-3xl font-script text-[#FFE7A5] tracking-wide">
                  Santa Saved &bull; Mission Accomplished!
                </p>
              </div>

              <p className="text-white/95 text-sm sm:text-base leading-relaxed max-w-xl mx-auto lg:mx-0">
                Thank you to all 19 shortlisted squads and every creator who brought festive
                innovation to life using Gemini Nano Banana. Explore the official team rankings,
                individual scores, and winning AI artworks below.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => scrollToId('podium')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white hover:bg-[#F8F9FA] text-[#202124] shadow-md font-bold text-sm hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <span>Explore Top 3 Champions</span>
                  <ArrowDown className="w-4 h-4 shrink-0" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollToId('rankings')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white border border-white/60 backdrop-blur-xs font-bold text-sm hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <span>Browse All 19 Squads</span>
                  <ArrowDown className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </motion.div>

            {/* RIGHT COLUMN: Executive Finale Summary & #1 Champion Card */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="lg:col-span-6 w-full max-w-xl mx-auto lg:max-w-none"
            >
              <div className="bg-white border border-[#DADCE0] rounded-2xl shadow-2xl overflow-hidden text-[#202124]">
                <GoogleColorBar />

                <div className="p-5 sm:p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F4EA] text-[#137333] text-[11px] font-extrabold uppercase tracking-wider">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>OFFICIAL RESULTS PUBLISHED</span>
                    </span>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-[#5F6368]">
                      EVENT CONCLUDED
                    </span>
                  </div>

                  {/* 3 Summary Metric Tiles */}
                  <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#4285F4] p-3 text-center">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                        FINALIST SQUADS
                      </div>
                      <div className="text-sm sm:text-base font-extrabold text-[#202124] mt-1 tabular-nums">
                        19 Teams
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#EA4335] p-3 text-center">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                        AI CREATIONS
                      </div>
                      <div className="text-sm sm:text-base font-extrabold text-[#202124] mt-1 tabular-nums">
                        54 Entries
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#34A853] p-3 text-center">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                        TOP TEAM AVG
                      </div>
                      <div className="text-sm sm:text-base font-extrabold text-[#202124] mt-1 tabular-nums">
                        93.00 / 100
                      </div>
                    </div>
                  </div>

                  {/* Featured #1 Champion Callout */}
                  <div className="rounded-2xl bg-[#FEF7E0]/60 border border-[#FBBC05]/60 p-4 flex flex-col sm:flex-row gap-4 items-center">
                    <button
                      type="button"
                      onClick={() => setSelectedTeam(champion)}
                      className="group relative w-full sm:w-40 aspect-[16/10] rounded-xl overflow-hidden border border-[#FBBC05] shrink-0 bg-[#111315] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                      aria-label={`Preview Rank #1 artwork by ${champion.bestMember}`}
                    >
                      <DriveArtworkImage
                        fileId={champion.fileId}
                        size={1000}
                        loading="eager"
                        alt={`${champion.teamName} winning artwork by ${champion.bestMember}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <span className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                        <Maximize2 className="w-5 h-5 text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                      </span>
                    </button>

                    <div className="flex-1 min-w-0 text-center sm:text-left space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#B06000]">
                        <Trophy className="w-3.5 h-3.5 shrink-0" />
                        <span>Rank #1 Champion</span>
                      </div>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                        <h2 className="font-display text-xl font-extrabold text-[#202124]">
                          {champion.teamName}
                        </h2>
                        <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-[#DADCE0] text-[#5F6368]">
                          {champion.teamId}
                        </span>
                      </div>
                      <p className="text-xs text-[#5F6368]">
                        Best Image:{' '}
                        <strong className="text-[#202124]">{champion.bestMember}</strong> (
                        {champion.bestScore}/100) &bull; Team Avg:{' '}
                        <strong className="text-[#137333]">
                          {champion.teamAverage.toFixed(2)}
                        </strong>
                      </p>
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => setSelectedTeam(champion)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-xs transition-colors cursor-pointer"
                        >
                          <span>Inspect Winning Gallery</span>
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 pointer-events-none">
          <SnowWaveDivider fill="#FFFFFF" />
        </div>
      </section>

      {/* ============================================================
          TOP 3 CHAMPIONS PODIUM (#podium)
         ============================================================ */}
      <section id="podium" className="py-16 sm:py-20 bg-[#FFFFFF] scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#FEF7E0] border border-[#FBBC05]/60 text-[#B06000] text-xs font-extrabold uppercase tracking-wider">
              <Trophy className="w-3.5 h-3.5 shrink-0" />
              <span>GRAND FINALE CHAMPIONS</span>
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#202124]">
              Top 3 Winning Squads
            </h2>
            <p className="text-sm sm:text-base text-[#5F6368] leading-relaxed">
              Ranked by 3-member squad average across Christmas &times; TechXmas creativity, prompt
              craft, visual fidelity, and team participation.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
            {podiumTeams.map((team, idx) => {
              const meta = PODIUM_META[team.rank];
              return (
                <motion.article
                  key={team.teamId}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  whileHover={{ y: -4 }}
                  className={`bg-white rounded-3xl border overflow-hidden flex flex-col transition-shadow ${meta.ring} ${meta.orderClass} ${meta.elevationClass}`}
                >
                  <div className={`h-1.5 w-full ${meta.topBar}`} />

                  <div className="p-5 sm:p-6 space-y-4 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-extrabold uppercase tracking-wider ${meta.badge}`}
                      >
                        <Trophy className="w-3.5 h-3.5 shrink-0" />
                        <span>{meta.label}</span>
                      </span>
                      <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[#5F6368]">
                        {team.teamId}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-display text-2xl font-extrabold text-[#202124]">
                        {team.teamName}
                      </h3>
                      <div className="mt-1 flex items-baseline gap-2.5">
                        <span className={`font-mono text-2xl font-extrabold tabular-nums ${meta.scoreText}`}>
                          {team.teamAverage.toFixed(2)}
                        </span>
                        <span className="text-xs font-semibold text-[#5F6368]">
                          Team Avg &bull; Total: <strong className="text-[#202124]">{team.totalScore}/300</strong>
                        </span>
                      </div>
                    </div>

                    {/* Artwork Frame */}
                    <button
                      type="button"
                      onClick={() => setSelectedTeam(team)}
                      className="group relative w-full aspect-[16/10] rounded-2xl overflow-hidden border border-[#DADCE0] bg-[#111315] cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                      aria-label={`Open ${team.teamName} artwork in lightbox`}
                    >
                      <DriveArtworkImage
                        fileId={team.fileId}
                        size={1000}
                        alt={`${team.teamName} — ${team.bestMember}`}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/45 to-transparent px-3 py-2.5 flex items-center justify-between gap-2 text-white text-xs">
                        <span className="truncate font-semibold">
                          Best: {team.bestMember} ({team.bestScore}/100)
                        </span>
                        <Maximize2 className="w-3.5 h-3.5 shrink-0 opacity-85 group-hover:opacity-100" />
                      </div>
                    </button>

                    {/* Individual Scores */}
                    <div className="space-y-1.5 mt-auto pt-1">
                      <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#5F6368]">
                        Squad Scores
                      </div>
                      <div className="grid grid-cols-1 gap-1.5">
                        {team.members.map((member) => {
                          const isBest =
                            member.name === team.bestMember && member.score === team.bestScore;
                          return (
                            <div
                              key={`${team.teamId}-${member.name}`}
                              className={`px-3 py-1.5 rounded-lg border flex items-center justify-between gap-2 text-xs ${
                                isBest
                                  ? 'bg-[#FEF7E0]/60 border-[#FBBC05]/50 font-bold text-[#202124]'
                                  : 'bg-[#F8F9FA] border-[#E8EAED] text-[#3C4043]'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1.5 truncate">
                                {isBest && (
                                  <Star className="w-3 h-3 fill-[#FBBC05] text-[#B06000] shrink-0" />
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
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================================
          ALL 19 FINALIST TEAMS RANKING & ARTWORK GALLERY (#rankings)
         ============================================================ */}
      <section id="rankings" className="py-16 sm:py-20 bg-[#F8F9FA] border-t border-[#E8EAED] scroll-mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E8F0FE] border border-[#4285F4]/40 text-[#1A73E8] text-xs font-extrabold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>Complete Official Standings</span>
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#202124]">
                All 19 Finalist Squads &amp; Best Artworks
              </h2>
              <p className="text-sm sm:text-base text-[#5F6368]">
                Click any Gemini Nano Banana artwork to inspect it full-screen with judging notes
                and the original Google Drive link.
              </p>
            </div>

            {/* Search & Filter Controls */}
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <div className="relative flex-1 sm:w-72">
                <Search className="w-4 h-4 text-[#5F6368] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search team name, ID, or member..."
                  aria-label="Search team name, ID, or member"
                  className="w-full h-10 pl-10 pr-9 rounded-full bg-white border border-[#DADCE0] text-sm text-[#202124] placeholder:text-[#5F6368] focus:outline-none focus:ring-2 focus:ring-[#4285F4]/40 focus:border-[#1A73E8]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5F6368] hover:text-[#202124] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter ranked teams">
              {[
                { key: 'all', label: 'All 19 Teams' },
                { key: 'top3', label: 'Top 3 Podium' },
                { key: 'top10', label: 'Top 10 Finalists' },
              ].map((pill) => {
                const active = filterMode === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setFilterMode(pill.key as FilterMode)}
                    className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1A73E8] border-[#1A73E8] text-white shadow-xs'
                        : 'bg-white border-[#DADCE0] text-[#5F6368] hover:bg-[#E8F0FE]/60 hover:text-[#1A73E8]'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>

            <div className="text-xs font-semibold text-[#5F6368]">
              Showing <strong className="text-[#202124]">{filteredTeams.length}</strong> of{' '}
              <strong className="text-[#202124]">19</strong> squads
            </div>
          </div>

          {/* Team Cards Grid */}
          {filteredTeams.length === 0 ? (
            <div className="bg-white border border-[#DADCE0] rounded-2xl p-12 text-center space-y-3">
              <p className="font-display text-lg font-bold text-[#202124]">
                No squads matched "{searchQuery}"
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilterMode('all');
                }}
                className="px-4 py-2 rounded-full bg-[#1A73E8] text-white text-xs font-semibold cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredTeams.map((team) => (
                <motion.article
                  key={team.teamId}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.3 }}
                  whileHover={{ y: -3 }}
                  className="bg-white border border-[#DADCE0] rounded-2xl shadow-sm hover:shadow-md overflow-hidden flex flex-col transition-shadow"
                >
                  {/* Header */}
                  <div className="p-4 sm:p-5 flex items-start justify-between gap-3 border-b border-[#E8EAED]">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-xs font-extrabold tabular-nums ${getRankBadgeStyle(
                            team.rank
                          )}`}
                        >
                          {team.rank <= 3 && <Trophy className="w-3 h-3 shrink-0" />}
                          <span>#{team.rank}</span>
                        </span>
                        <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#202124] truncate">
                          {team.teamName}
                        </h3>
                      </div>
                      <span className="inline-block font-mono text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[#5F6368]">
                        {team.teamId}
                      </span>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#E6F4EA] text-[#137333] font-mono text-xs sm:text-sm font-extrabold tabular-nums">
                        Avg: {team.teamAverage.toFixed(2)}
                      </div>
                      <div className="text-[11px] font-semibold text-[#5F6368] mt-1 tabular-nums">
                        Total: {team.totalScore}/300
                      </div>
                    </div>
                  </div>

                  {/* Artwork Frame (16:10, hover zoom, click to Lightbox) */}
                  <button
                    type="button"
                    onClick={() => setSelectedTeam(team)}
                    className="group relative w-full aspect-[16/10] bg-[#111315] overflow-hidden cursor-pointer text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                    aria-label={`Inspect ${team.teamName}'s best artwork by ${team.bestMember}`}
                  >
                    <DriveArtworkImage
                      fileId={team.fileId}
                      size={1000}
                      alt={`${team.teamName} best artwork by ${team.bestMember}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#202124]/85 text-white text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>View Fullscreen</span>
                      </span>
                    </div>
                    <div className="absolute inset-x-0 bottom-0 bg-[#202124]/80 backdrop-blur-xs text-white px-3.5 py-2 flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-semibold">
                        Best Team Image: <strong>{team.bestMember}</strong> ({team.bestScore}/100)
                      </span>
                      <Maximize2 className="w-3.5 h-3.5 shrink-0 text-white/80" />
                    </div>
                  </button>

                  {/* Body: Individual Member Scores + Highlight */}
                  <div className="p-4 sm:p-5 space-y-3.5 flex-1 flex flex-col justify-between">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {team.members.map((member, mIdx) => {
                        const isBest =
                          member.name === team.bestMember && member.score === team.bestScore;
                        const isMissing = member.name === 'Not Submitted';
                        return (
                          <div
                            key={`${team.teamId}-${mIdx}-${member.name}`}
                            className={`rounded-xl px-2.5 py-2 border text-xs ${
                              isBest
                                ? 'bg-[#FEF7E0]/70 border-[#FBBC05]/60 text-[#202124]'
                                : isMissing
                                ? 'bg-[#F8F9FA] border-dashed border-[#DADCE0] text-[#5F6368]'
                                : 'bg-[#F8F9FA] border-[#E8EAED] text-[#202124]'
                            }`}
                          >
                            <div className="flex items-center gap-1 font-semibold truncate">
                              {isBest && (
                                <Star className="w-3 h-3 fill-[#FBBC05] text-[#B06000] shrink-0" />
                              )}
                              <span className={`truncate ${isMissing ? 'italic' : ''}`}>
                                {member.name}
                              </span>
                            </div>
                            <div
                              className={`font-mono font-extrabold tabular-nums mt-0.5 ${
                                isBest
                                  ? 'text-[#B06000]'
                                  : isMissing
                                  ? 'text-[#5F6368]'
                                  : 'text-[#1A73E8]'
                              }`}
                            >
                              {member.score}/100
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <p className="text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                      {team.highlight}
                    </p>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ============================================================
          CERTIFICATES CALLOUT BAND
         ============================================================ */}
      <section className="py-12 bg-white border-t border-[#E8EAED]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#F8F9FA] border border-[#DADCE0] overflow-hidden">
            <GoogleColorBar />
            <div className="p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-5 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#E8F0FE] border border-[#4285F4]/30 flex items-center justify-center text-[#1A73E8] shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#202124]">
                    Official TechXmas 2026 Certificates
                  </h3>
                  <p className="text-xs sm:text-sm text-[#5F6368]">
                    Verify participation, finalist, and winner credentials issued by GDGoC KCE.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  navigate('/verify');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-sm shrink-0 transition-colors cursor-pointer"
              >
                <span>Verify Certificate</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Fullscreen Artwork Lightbox */}
      <ArtworkLightboxModal team={selectedTeam} onClose={() => setSelectedTeam(null)} />
    </div>
  );
}
