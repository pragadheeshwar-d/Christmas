import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock, Lock } from 'lucide-react';
import { PortalLayout } from '../../layouts/PortalLayout';
import { useDemoSession } from '../../services/demoSession';
import { DEMO_QUIZ_OVERVIEW } from '../../data/mockData';

export function SubmissionPage() {
  const { participant, submittedAt, submissionReason, quizState } = useDemoSession();
  if (!participant) return null;

  const displayTimestamp = submittedAt
    ? new Date(submittedAt).toLocaleString()
    : new Date().toLocaleString() + ' (Demo Preview)';

  return (
    <PortalLayout>
      <div className="max-w-xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden text-center">
          <div className="p-8 space-y-5">
            <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9 text-[#166534]" />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#166534]">
                Attempt Locked &amp; Recorded (Demo)
              </p>
              <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                Quiz Submitted Successfully
              </h1>
              <p className="text-sm text-slate-600 mt-1">{DEMO_QUIZ_OVERVIEW.title}</p>
            </div>

            <dl className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm space-y-2.5 text-left">
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Participant</dt>
                <dd className="font-semibold text-slate-900">{participant.fullName}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Team</dt>
                <dd className="font-semibold text-slate-900">
                  {participant.teamName} (<span className="font-mono">{participant.teamId}</span>)
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Submission Timestamp</dt>
                <dd className="font-medium text-slate-800 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {displayTimestamp}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-slate-500">Quiz Status</dt>
                <dd className="font-bold text-[#166534]">
                  {submissionReason === 'AUTO_SUBMITTED'
                    ? 'AUTO_SUBMITTED'
                    : quizState === 'COMPLETED'
                      ? 'SUBMITTED'
                      : 'SUBMITTED (DEMO)'}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 flex items-start gap-2 text-left">
              <Lock className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
              <span>
                Scores and answer keys remain hidden until officially published by the organizers. Team averages are computed only after all three members submit.
              </span>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/dashboard"
                className="px-5 py-2.5 rounded-xl bg-[#c81e1e] hover:bg-[#991b1b] text-white text-sm font-semibold inline-flex items-center gap-2 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Return to Dashboard
              </Link>
              <Link
                to="/results/team"
                className="px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-slate-700"
              >
                Check Team Completion
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PortalLayout>
  );
}
