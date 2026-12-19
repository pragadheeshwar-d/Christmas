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
  ShieldCheck,
  Star,
  Trophy,
} from 'lucide-react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { useDemoSession } from '../../services/demoSession';
import { fireFestiveBurst } from '../../utils/confetti';

const FORMFLOW_BASE = 'https://formflow.gssriram.workers.dev/api/v1';
const FORMFLOW_SLUG = 'gdg-quiz-feedback-form-fa9153';
const FIELD_IDS = {
  name: '89a8050f-84d5-4424-88ec-c9acbfd4857a',
  className: '92c9164d-1bde-44ad-ba83-baeca08b2986',
  rating: 'a548e213-4c8a-4c45-a01e-65572f1173d6',
  anythingElse: '4238393e-a60d-4d25-93e8-1156acef78cd',
} as const;

export function SubmissionPage() {
  const { participant, submittedAt, submissionReason, quizState } = useDemoSession();

  const [name, setName] = useState(participant?.fullName ?? '');
  const [className, setClassName] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [anythingElse, setAnythingElse] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmationId, setConfirmationId] = useState<string | null>(null);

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
    ? new Date(submittedAt).toLocaleString()
    : new Date().toLocaleString();

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setServerError('');

    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Name is required.';
    if (!className.trim()) next.className = 'Class is required.';
    if (rating < 1 || rating > 5) next.rating = 'Please select a rating (1 to 5 stars).';
    if (!anythingElse.trim()) next.anythingElse = 'Please share your feedback.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
      const res = await fetch(`${FORMFLOW_BASE}/public/${FORMFLOW_SLUG}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionIdRef.current,
          responses: [
            { field_id: FIELD_IDS.name, value: name.trim() },
            { field_id: FIELD_IDS.className, value: className.trim() },
            { field_id: FIELD_IDS.rating, value: String(rating) },
            { field_id: FIELD_IDS.anythingElse, value: anythingElse.trim() },
          ],
          completion_time_seconds: elapsedSec,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          typeof data.detail === 'string'
            ? data.detail
            : typeof data.message === 'string'
              ? data.message
              : `Submission failed (${res.status})`;
        throw new Error(msg);
      }
      setConfirmationId(data.response_id || data.confirmation_id || data.id || 'RECORDED');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to submit feedback right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Confirmation Card */}
        <div className="frost-card border border-emerald-200 rounded-3xl shadow-md overflow-hidden text-center">
          <div className="h-1.5 w-full bg-[#34A853]" />
          <div className="p-6 sm:p-8 space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-[#34A853]" />
            </div>

            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-extrabold uppercase tracking-wider text-[#34A853]">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Integrity Verified &bull; Attempt Locked</span>
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#202124] mt-2">
                Quiz Submitted Successfully
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                TechXmas 2026 &bull; Round 1 Online Quiz
              </p>
            </div>

            <dl className="bg-[#F8F9FA] border border-slate-200 rounded-2xl p-4 text-xs sm:text-sm space-y-2.5 text-left">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Participant</dt>
                <dd className="font-bold text-[#202124]">{participant.fullName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Team</dt>
                <dd className="font-bold text-[#202124]">
                  {participant.teamName} (<span className="font-mono text-[#4285F4]">{participant.teamId}</span>)
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Timestamp</dt>
                <dd className="font-medium text-slate-800 inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{displayTimestamp}</span>
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Status</dt>
                <dd className="font-extrabold text-[#34A853]">
                  {submissionReason === 'AUTO_SUBMITTED'
                    ? 'AUTO_SUBMITTED'
                    : quizState === 'COMPLETED'
                      ? 'SUBMITTED'
                      : 'SUBMITTED'}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl bg-sky-50/70 border border-sky-200 p-3.5 text-xs text-slate-700 flex items-start gap-2 text-left">
              <Lock className="w-4 h-4 text-[#4285F4] shrink-0 mt-0.5" />
              <span>
                Scores remain hidden until officially published by GDGoC KCE organizers. Team averages are computed once all 3 members submit.
              </span>
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/results/team"
                className="btn-spring min-h-[44px] px-5 py-2.5 rounded-xl bg-[#4285F4] hover:bg-[#1A73E8] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2"
              >
                <span>Check Team Status</span>
              </Link>
              <Link
                to="/leaderboard"
                className="btn-spring min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 hover:bg-amber-100 text-amber-900 text-xs sm:text-sm font-bold inline-flex items-center gap-2"
              >
                <Trophy className="w-4 h-4 text-[#FBBC05] shrink-0" />
                <span>Leaderboard</span>
              </Link>
              <Link
                to="/dashboard"
                className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>Lobby</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Embedded Native FormFlow Feedback Card */}
        <div className="frost-card border border-sky-100 rounded-3xl shadow-md overflow-hidden">
          <div className="h-1.5 w-full bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853]" />
          <div className="p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[11px] font-extrabold uppercase tracking-wider text-[#4285F4]">
                <MessageSquareHeart className="w-3.5 h-3.5 shrink-0" />
                <span>GDG Quiz Feedback</span>
              </span>
              <h2 className="text-xl font-extrabold text-[#202124]">Share Your Quiz Experience</h2>
            </div>

            {confirmationId ? (
              <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-[#34A853] mx-auto" />
                <p className="font-extrabold text-[#202124]">Feedback Recorded!</p>
                <p className="text-xs font-mono font-bold text-[#34A853]">
                  Confirmation ID: {confirmationId}
                </p>
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit} noValidate className="space-y-4">
                {serverError && (
                  <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-[#EA4335] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{serverError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sub-ff-name" className="block text-xs font-bold text-slate-700 mb-1">
                      Name <span className="text-[#EA4335]">*</span>
                    </label>
                    <input
                      id="sub-ff-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#202124]"
                    />
                    {errors.name && <p className="text-xs text-[#EA4335] mt-1">{errors.name}</p>}
                  </div>
                  <div>
                    <label htmlFor="sub-ff-class" className="block text-xs font-bold text-slate-700 mb-1">
                      Class <span className="text-[#EA4335]">*</span>
                    </label>
                    <input
                      id="sub-ff-class"
                      type="text"
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                      placeholder="e.g. II CSE - A"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#202124]"
                    />
                    {errors.className && <p className="text-xs text-[#EA4335] mt-1">{errors.className}</p>}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold text-slate-700 mb-1.5">
                    Rating <span className="text-[#EA4335]">*</span>
                  </span>
                  <div className="inline-flex items-center gap-1 p-1.5 rounded-xl bg-[#F8F9FA] border border-slate-200">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <button
                        key={s}
                        type="button"
                        onMouseEnter={() => setHoverRating(s)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(s)}
                        aria-label={`Rate ${s} out of 5`}
                        className="p-1.5 rounded-lg cursor-pointer"
                      >
                        <Star
                          className={`w-6 h-6 ${
                            (hoverRating || rating) >= s
                              ? 'text-[#FBBC05] fill-[#FBBC05]'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                  {errors.rating && <p className="text-xs text-[#EA4335] mt-1">{errors.rating}</p>}
                </div>

                <div>
                  <label htmlFor="sub-ff-any" className="block text-xs font-bold text-slate-700 mb-1">
                    Anything Else <span className="text-[#EA4335]">*</span>
                  </label>
                  <textarea
                    id="sub-ff-any"
                    rows={3}
                    value={anythingElse}
                    onChange={(e) => setAnythingElse(e.target.value)}
                    placeholder="Share your experience..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-[#202124]"
                  />
                  {errors.anythingElse && <p className="text-xs text-[#EA4335] mt-1">{errors.anythingElse}</p>}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-spring min-h-[44px] w-full py-3 rounded-xl bg-[#34A853] hover:bg-[#1E8E3E] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4 shrink-0" />
                  <span>{submitting ? 'Submitting...' : 'Submit Response'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
