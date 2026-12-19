import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  MessageSquareHeart,
  Send,
  Star,
  Trophy,
  Unlock,
} from 'lucide-react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { TeamStatusDrawer } from '../../components/common/TeamStatusDrawer';
import { apiFetch } from '../../services/api';
import { useDemoSession } from '../../services/demoSession';
import { fireFestiveBurst } from '../../utils/confetti';

const FORMFLOW_BASE = 'https://formflow.gssriram.workers.dev/api/v1';
const FORMFLOW_SLUG = 'techxmas-2026-preliminary-quiz-feedback--8468bf';
const FIELD_IDS = {
  fullName: '18c20717-4ded-4fab-a670-1c8fd8356312',
  rollNumber: 'aa0d50c8-4b45-4d54-885f-2223f38c8c09',
  websiteRating: '73504b77-0cfc-4a13-b770-55ae92e5665b',
  quizRating: '93ab9983-167c-4495-aa7d-5b7ca0d1daa0',
  futureEvents: 'c502f955-a945-4f8b-a0a9-62dd8a5c0563',
  feedback: 'e9da4b27-7551-411b-8105-736ee4d9de8b',
} as const;

export function SubmissionPage() {
  const { participant, submittedAt } = useDemoSession();
  const storageKey = participant ? `techxmas_feedback_${participant.id}` : '';

  const [fullName, setFullName] = useState(participant?.fullName ?? '');
  const [rollNumber, setRollNumber] = useState('');
  const [websiteRating, setWebsiteRating] = useState(0);
  const [quizRating, setQuizRating] = useState(0);
  const [futureEvents, setFutureEvents] = useState<'yes' | 'maybe' | 'no' | ''>('yes');
  const [feedback, setFeedback] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [confirmationId, setConfirmationId] = useState<string | null>(() => {
    if (!storageKey) return null;
    try {
      return localStorage.getItem(storageKey);
    } catch {
      return null;
    }
  });

  const sessionIdRef = useRef<string | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    fireFestiveBurst();
    let active = true;
    startTimeRef.current = Date.now();
    fetch(`${FORMFLOW_BASE}/public/forms/${FORMFLOW_SLUG}/start`, { method: 'POST' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.session_id) {
          sessionIdRef.current = data.session_id;
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (!participant) return null;

  const displayTimestamp = submittedAt
    ? new Date(submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const isUnlocked = Boolean(confirmationId);

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setServerError('');

    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = 'Full Name is required.';
    if (!rollNumber.trim()) next.rollNumber = 'Roll Number is required.';
    if (websiteRating < 1 || websiteRating > 5) next.websiteRating = 'Rate website experience (1–5).';
    if (quizRating < 1 || quizRating > 5) next.quizRating = 'Rate quiz experience (1–5).';
    if (!futureEvents) next.futureEvents = 'Please select an option.';
    if (!feedback.trim()) next.feedback = 'Please share brief feedback.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const payload = {
        session_id: sessionIdRef.current,
        responses: [
          { field_id: FIELD_IDS.fullName, value: fullName.trim() },
          { field_id: FIELD_IDS.rollNumber, value: rollNumber.trim() },
          { field_id: FIELD_IDS.websiteRating, value: String(websiteRating) },
          { field_id: FIELD_IDS.quizRating, value: String(quizRating) },
          { field_id: FIELD_IDS.futureEvents, value: futureEvents },
          { field_id: FIELD_IDS.feedback, value: feedback.trim() },
        ],
        completion_time_seconds: elapsedSec,
      };

      let resultData: { success?: boolean; confirmationId?: string; error?: string } | null = null;
      try {
        const sameOriginRes = await fetch('/api/feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (sameOriginRes.ok) {
          resultData = await sameOriginRes.json();
        } else if (sameOriginRes.status !== 404) {
          const errJson = await sameOriginRes.json().catch(() => ({}));
          throw new Error(errJson.error || `Submission failed (${sameOriginRes.status})`);
        }
      } catch (err) {
        if (err instanceof Error && !err.message.includes('Failed to fetch')) {
          throw err;
        }
      }

      if (!resultData) {
        resultData = await apiFetch<{ success?: boolean; confirmationId?: string; error?: string }>(
          '/api/participant/feedback',
          {
            method: 'POST',
            body: JSON.stringify(payload),
          }
        );
      }

      const id = String(resultData?.confirmationId || 'RECORDED');
      setConfirmationId(id);
      if (storageKey) {
        try {
          localStorage.setItem(storageKey, id);
        } catch {
          // ignore storage errors
        }
      }
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to submit feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const StarPicker = ({
    value,
    onChange,
    label,
    error,
  }: {
    value: number;
    onChange: (n: number) => void;
    label: string;
    error?: string;
  }) => (
    <div>
      <span className="block text-xs font-bold text-[#202124] mb-1">
        {label} <span className="text-[#EA4335]">*</span>
      </span>
      <div className="inline-flex items-center gap-0.5 px-2 py-1 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
        {[1, 2, 3, 4, 5].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => onChange(s)}
            aria-label={`${label}: ${s} out of 5`}
            className="p-1 rounded-lg cursor-pointer"
          >
            <Star
              className={`w-5 h-5 ${
                value >= s ? 'text-[#FBBC05] fill-[#FBBC05]' : 'text-slate-300'
              }`}
            />
          </button>
        ))}
      </div>
      {error && <p className="text-[11px] text-[#EA4335] mt-1">{error}</p>}
    </div>
  );

  return (
    <PortalLayout>
      <div className="max-w-3xl mx-auto space-y-4">
        {/* 1. Compact Horizontal Google Green Confirmation Card */}
        <div className="bg-white border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] rounded-2xl overflow-hidden">
          <div className="h-1 w-full bg-[#34A853]" />
          <div className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 border-[1.5px] border-[#202124] flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5 text-[#34A853]" />
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-[#202124]">
                  Quiz Submitted Successfully
                </h1>
                <p className="text-xs md:text-sm text-[#5F6368]">TechXmas 2026 &bull; Round 1 Online Quiz</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm">
              <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border-[1.5px] border-[#202124]/25 font-semibold text-[#202124]">
                {participant.fullName}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-blue-50 border-[1.5px] border-[#202124] shadow-[0_2px_0_#202124] font-mono font-bold text-[#1A73E8]">
                {participant.teamId}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#FAF8F5] border-[1.5px] border-[#202124]/25 text-[#5F6368] inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{displayTimestamp}</span>
              </span>
            </div>
          </div>
        </div>

        {/* 2. Pop-In FormFlow Feedback Gate */}
        <div className="bg-white border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] rounded-2xl overflow-hidden animate-slide-x">
          <div className="h-1 w-full bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853]" />
          <div className="p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <MessageSquareHeart className="w-4 h-4 text-[#4285F4]" />
                <h2 className="text-base font-extrabold text-[#202124]">
                  Quick Quiz Feedback (30s)
                </h2>
              </div>
              {isUnlocked ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-[#34A853]">
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Unlocked</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-[11px] font-bold text-amber-800">
                  <Lock className="w-3.5 h-3.5" />
                  <span>Complete feedback to unlock Team Status</span>
                </span>
              )}
            </div>

            {confirmationId ? (
              <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#34A853] shrink-0" />
                  <div>
                    <p className="text-sm font-bold text-[#202124]">
                      Thank you! Your feedback has been recorded.
                    </p>
                    <p className="text-[11px] font-mono text-[#34A853]">
                      Ref: {confirmationId}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-[#34A853]">
                  Team Status &amp; Leaderboard Unlocked
                </span>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} noValidate className="space-y-3.5">
                {serverError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#EA4335] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{serverError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label htmlFor="sub-ff-name" className="block text-xs font-bold text-[#202124] mb-1">
                      Full Name <span className="text-[#EA4335]">*</span>
                    </label>
                    <input
                      id="sub-ff-name"
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#DADCE0] bg-white text-sm text-[#202124]"
                    />
                    {errors.fullName && <p className="text-[11px] text-[#EA4335] mt-1">{errors.fullName}</p>}
                  </div>
                  <div>
                    <label htmlFor="sub-ff-roll" className="block text-xs font-bold text-[#202124] mb-1">
                      Roll Number <span className="text-[#EA4335]">*</span>
                    </label>
                    <input
                      id="sub-ff-roll"
                      type="text"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="e.g., 717825F101"
                      className="w-full px-3 py-2 rounded-xl border border-[#DADCE0] bg-white text-sm text-[#202124]"
                    />
                    {errors.rollNumber && (
                      <p className="text-[11px] text-[#EA4335] mt-1">{errors.rollNumber}</p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="sub-ff-future" className="block text-xs font-bold text-[#202124] mb-1">
                      Join future GDGoC events? <span className="text-[#EA4335]">*</span>
                    </label>
                    <select
                      id="sub-ff-future"
                      value={futureEvents}
                      onChange={(e) => setFutureEvents(e.target.value as 'yes' | 'maybe' | 'no')}
                      className="w-full px-3 py-2 rounded-xl border border-[#DADCE0] bg-white text-sm text-[#202124]"
                    >
                      <option value="yes">Yes</option>
                      <option value="maybe">Maybe</option>
                      <option value="no">No</option>
                    </select>
                    {errors.futureEvents && (
                      <p className="text-[11px] text-[#EA4335] mt-1">{errors.futureEvents}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-6">
                  <StarPicker
                    label="Website Experience"
                    value={websiteRating}
                    onChange={setWebsiteRating}
                    error={errors.websiteRating}
                  />
                  <StarPicker
                    label="Quiz Experience"
                    value={quizRating}
                    onChange={setQuizRating}
                    error={errors.quizRating}
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                  <div className="flex-1">
                    <label htmlFor="sub-ff-any" className="block text-xs font-bold text-[#202124] mb-1">
                      Feedback <span className="text-[#EA4335]">*</span>
                    </label>
                    <input
                      id="sub-ff-any"
                      type="text"
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="What did you like most or what can we improve?"
                      className="w-full px-3 py-2.5 rounded-xl border border-[#DADCE0] bg-white text-sm text-[#202124]"
                    />
                    {errors.feedback && <p className="text-[11px] text-[#EA4335] mt-1">{errors.feedback}</p>}
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="h-11 px-5 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white font-semibold text-sm md:text-[15px] border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-200 inline-flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4 shrink-0" />
                    <span>{submitting ? 'Submitting...' : 'Submit Response'}</span>
                  </button>
                </div>

                {/* Powered by FormFlow Attribution Badge */}
                <div className="border-t border-[#DADCE0]/70 pt-3 mt-4 flex justify-center">
                  <a
                    href="https://formflow.gssriram.workers.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F8F9FA] border border-[#202124]/20 hover:border-[#202124] hover:shadow-[0_2px_0_#202124] transition-all text-xs"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 32 32"
                      className="w-[18px] h-[18px] shrink-0"
                      aria-hidden="true"
                    >
                      <rect width="32" height="32" rx="8" fill="#0F131C" />
                      <rect
                        x="1"
                        y="1"
                        width="30"
                        height="30"
                        rx="7"
                        fill="none"
                        stroke="#6366F1"
                        strokeOpacity="0.45"
                        strokeWidth="1.5"
                      />
                      <g
                        fill="none"
                        stroke="#818CF8"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        transform="translate(4,4)"
                      >
                        <rect x="3" y="3" width="6" height="6" rx="1.5" />
                        <rect x="15" y="4" width="6" height="5" rx="1.5" stroke="#38BDF8" />
                        <rect x="15" y="15" width="6" height="6" rx="1.5" stroke="#38BDF8" />
                        <path d="M9 6h6" />
                        <path d="M6 9v6a3 3 0 0 0 3 3h6" />
                      </g>
                    </svg>
                    <span className="text-[#5F6368] font-medium">Powered by</span>
                    <span className="font-semibold text-[#202124] group-hover:text-[#1A73E8] transition-colors">
                      FormFlow
                    </span>
                  </a>
                </div>
              </form>
            )}

            {/* Gated Action Buttons */}
            <div className="pt-2 border-t border-[#DADCE0]/70 flex flex-wrap items-center justify-between gap-3">
              {!isUnlocked && (
                <span className="text-xs text-[#5F6368] inline-flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                  <span>Complete the quick feedback above to unlock Team Status &amp; Scores</span>
                </span>
              )}

              <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                {isUnlocked ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(true)}
                      className="btn-spring min-h-[42px] px-4 py-2 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Check Team Status</span>
                    </button>
                    <Link
                      to="/leaderboard"
                      className="btn-spring min-h-[42px] px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5"
                    >
                      <Trophy className="w-4 h-4 text-[#FBBC05] shrink-0" />
                      <span>Leaderboard</span>
                    </Link>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 border border-[#DADCE0] text-slate-400 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-not-allowed"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Check Team Status</span>
                    </button>
                    <button
                      type="button"
                      disabled
                      className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-100 border border-[#DADCE0] text-slate-400 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-not-allowed"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Leaderboard</span>
                    </button>
                  </>
                )}

                <Link
                  to="/dashboard"
                  className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-[#DADCE0] hover:bg-[#F8F9FA] text-xs sm:text-sm font-semibold text-[#5F6368] inline-flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>Lobby</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <TeamStatusDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </PortalLayout>
  );
}
