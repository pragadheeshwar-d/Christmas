import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FinalTeamResult } from '../data/finalResults';
import { DriveArtworkImage } from './DriveArtworkImage';
import { GoogleColorBar } from './FestiveDecorations';
import {
  GdgBronzeMedalBadge,
  GdgChampionCrownBadge,
  GdgSilverMedalBadge,
  GeminiSparkleIcon,
  GoogleChevronLeftIcon,
  GoogleChevronRightIcon,
  GoogleCloseIcon,
  GooglePersonIcon,
  GoogleVerifiedReviewIcon,
} from './GdgMaterialIcons';

interface ArtworkLightboxModalProps {
  team: FinalTeamResult | null;
  onClose: () => void;
  onPrev?: () => void;
  onNext?: () => void;
}

export function ArtworkLightboxModal({
  team,
  onClose,
  onPrev,
  onNext,
}: ArtworkLightboxModalProps) {
  useEffect(() => {
    if (!team) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [team, onClose, onPrev, onNext]);

  const getRankBadgeClasses = (rank: number) => {
    if (rank === 1) return 'bg-[#FEF7E0] text-[#B06000] border-[#FBBC05]';
    if (rank === 2) return 'bg-[#E8F0FE] text-[#1A73E8] border-[#4285F4]';
    if (rank === 3) return 'bg-[#E6F4EA] text-[#137333] border-[#34A853]';
    return 'bg-[#F8F9FA] text-[#202124] border-[#DADCE0]';
  };

  const renderRankIcon = (rank: number) => {
    if (rank === 1) return <GdgChampionCrownBadge className="w-3.5 h-3.5 shrink-0" />;
    if (rank === 2) return <GdgSilverMedalBadge className="w-3.5 h-3.5 shrink-0" />;
    if (rank === 3) return <GdgBronzeMedalBadge className="w-3.5 h-3.5 shrink-0" />;
    return null;
  };

  return (
    <AnimatePresence>
      {team && (
        <motion.div
          key="lightbox-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#202124]/82 backdrop-blur-sm flex items-start sm:items-center justify-center p-2.5 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-team-title"
        >
          {/* Floating Prev / Next Material Icon Buttons on Desktop */}
          {onPrev && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPrev();
              }}
              aria-label="Previous team artwork"
              className="hidden md:flex fixed left-5 top-1/2 -translate-y-1/2 z-[60] w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#202124] border border-[#DADCE0] shadow-md hover:scale-105 transition-all items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <GoogleChevronLeftIcon className="w-5 h-5" />
            </button>
          )}
          {onNext && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              aria-label="Next team artwork"
              className="hidden md:flex fixed right-5 top-1/2 -translate-y-1/2 z-[60] w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#202124] border border-[#DADCE0] shadow-md hover:scale-105 transition-all items-center justify-center cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <GoogleChevronRightIcon className="w-5 h-5" />
            </button>
          )}

          <motion.div
            key={team.teamId}
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl bg-white rounded-2xl sm:rounded-3xl border border-[#DADCE0] shadow-2xl overflow-hidden my-auto"
          >
            <GoogleColorBar />

            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Full-Resolution In-App Artwork Preview */}
              <div className="lg:col-span-7 bg-[#111315] relative flex items-center justify-center min-h-[210px] sm:min-h-[360px] lg:min-h-[500px] overflow-hidden">
                <DriveArtworkImage
                  fileId={team.fileId}
                  size={1600}
                  loading="eager"
                  alt={`${team.teamName} — best Gemini Nano Banana artwork by ${team.bestMember}`}
                  className="w-full h-full max-h-[42vh] sm:max-h-[68vh] object-contain"
                />
                <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-3 sm:left-3 sm:right-3 flex items-center justify-between gap-2 bg-[#202124]/85 backdrop-blur-md text-white px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-xl border border-white/15 text-[11px] sm:text-xs">
                  <span className="inline-flex items-center gap-1.5 font-semibold truncate">
                    <GeminiSparkleIcon className="w-3.5 h-3.5 shrink-0" color="#FBBC05" />
                    <span className="truncate">
                      Best Image: <strong>{team.bestMember}</strong>
                    </span>
                  </span>
                  <span className="font-mono font-bold text-[#FFE7A5] shrink-0">
                    {team.bestScore} / 100
                  </span>
                </div>
              </div>

              {/* Team Details Panel */}
              <div className="lg:col-span-5 p-4 sm:p-7 flex flex-col justify-between gap-4 sm:gap-5 bg-white">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-xs font-semibold ${getRankBadgeClasses(
                            team.rank
                          )}`}
                        >
                          {renderRankIcon(team.rank)}
                          <span>Rank #{team.rank}</span>
                        </span>
                        <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#F8F9FA] border border-[#DADCE0] text-[#5F6368]">
                          {team.teamId}
                        </span>
                      </div>

                      <h3
                        id="lightbox-team-title"
                        className="font-display text-2xl font-extrabold text-[#202124] leading-tight"
                      >
                        {team.teamName}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={onClose}
                      aria-label="Close artwork preview"
                      className="w-10 h-10 rounded-full bg-white/95 hover:bg-[#F8F9FA] text-[#202124] border border-[#DADCE0] shadow-md hover:scale-105 transition-all flex items-center justify-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                    >
                      <GoogleCloseIcon className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Score Summary Tiles */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#4285F4] p-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                        Team Average
                      </div>
                      <div className="text-xl font-extrabold font-mono text-[#202124] tabular-nums mt-0.5">
                        {team.teamAverage.toFixed(2)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-[#F8F9FA] border border-[#DADCE0] border-t-4 border-t-[#34A853] p-3">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[#5F6368]">
                        Total Points
                      </div>
                      <div className="text-xl font-extrabold font-mono text-[#202124] tabular-nums mt-0.5">
                        {team.totalScore} / 300
                      </div>
                    </div>
                  </div>

                  {/* Best Image Creator */}
                  <div className="rounded-xl bg-[#FEF7E0]/75 border border-[#FBBC05]/50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#5F6368] font-medium truncate">
                      <GeminiSparkleIcon className="w-3.5 h-3.5 shrink-0" color="#FBBC05" />
                      <span className="truncate">
                        Best Creator:{' '}
                        <strong className="text-[#202124]">{team.bestMember}</strong>
                      </span>
                    </span>
                    <span className="font-mono font-extrabold text-[#B06000] shrink-0">
                      {team.bestScore}/100
                    </span>
                  </div>

                  {/* Squad Member Scores */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#5F6368]">
                      Individual Member Scores
                    </div>
                    <div className="divide-y divide-[#E8EAED] border border-[#DADCE0] rounded-xl overflow-hidden">
                      {team.members.map((member, mIdx) => {
                        const isBest =
                          member.name === team.bestMember && member.score === team.bestScore;
                        const isMissing = member.name === 'Not Submitted';
                        return (
                          <div
                            key={`${team.teamId}-${mIdx}-${member.name}`}
                            className={`px-3.5 py-2.5 flex items-center justify-between gap-2 text-sm ${
                              isBest ? 'bg-[#E8F0FE]/60' : 'bg-white'
                            }`}
                          >
                            <span
                              className={`inline-flex items-center gap-1.5 min-w-0 truncate ${
                                isMissing
                                  ? 'italic text-[#5F6368]'
                                  : isBest
                                  ? 'font-semibold text-[#202124]'
                                  : 'font-medium text-[#202124]'
                              }`}
                            >
                              {isBest ? (
                                <GeminiSparkleIcon className="w-3.5 h-3.5 shrink-0" color="#FBBC05" />
                              ) : (
                                <GooglePersonIcon className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span className="truncate">{member.name}</span>
                            </span>
                            <span
                              className={`font-mono font-bold tabular-nums shrink-0 ${
                                isMissing
                                  ? 'text-[#5F6368]'
                                  : isBest
                                  ? 'text-[#1A73E8]'
                                  : 'text-[#202124]'
                              }`}
                            >
                              {member.score} / 100
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Judging Review */}
                  <div className="space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#5F6368]">
                      <GoogleVerifiedReviewIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>Judging Review</span>
                    </div>
                    <p className="text-sm text-[#3C4043] leading-relaxed">{team.highlight}</p>
                  </div>
                </div>

                {/* Controls (Prev/Next + Close, Zero External Drive Links) */}
                <div className="flex items-center gap-2.5 pt-2 border-t border-[#E8EAED]">
                  {onPrev && (
                    <button
                      type="button"
                      onClick={onPrev}
                      aria-label="Previous artwork"
                      className="md:hidden w-10 h-10 rounded-full bg-white hover:bg-[#F8F9FA] text-[#202124] border border-[#DADCE0] shadow-xs flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <GoogleChevronLeftIcon className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 h-10 px-5 rounded-full bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-sm shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                  >
                    Close Preview
                  </button>
                  {onNext && (
                    <button
                      type="button"
                      onClick={onNext}
                      aria-label="Next artwork"
                      className="md:hidden w-10 h-10 rounded-full bg-white hover:bg-[#F8F9FA] text-[#202124] border border-[#DADCE0] shadow-xs flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <GoogleChevronRightIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
