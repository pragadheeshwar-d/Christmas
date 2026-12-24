import { CheckCircle2, RotateCcw } from 'lucide-react';
import type { SubmissionSuccessData } from '../types/submission';

interface SuccessScreenProps {
  data: SubmissionSuccessData;
  onSubmitAnother: () => void;
}

export function SuccessScreen({ data, onSubmitAnother }: SuccessScreenProps) {
  const formattedTime = (() => {
    try {
      return new Date(data.submittedAt).toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'medium',
      });
    } catch {
      return data.submittedAt;
    }
  })();

  return (
    <section
      aria-live="polite"
      className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
    >
      <div className="h-2 bg-[#34A853]" aria-hidden="true" />
      <div className="p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-[#34A853]/10 text-[#34A853] flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Artwork Submitted Successfully!
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Thank you for participating in TechXmas – 2026 Round 2. Your AI-generated
              artwork and prompt have been securely recorded.
            </p>
          </div>
        </div>

        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-slate-50 border border-slate-200 p-4 sm:p-5 text-sm">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Submission Reference
            </dt>
            <dd className="mt-1 font-mono font-semibold text-slate-900">
              {data.submissionId}
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Submitted At
            </dt>
            <dd className="mt-1 font-medium text-slate-900">{formattedTime}</dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Participant Name
            </dt>
            <dd className="mt-1 font-medium text-slate-900">{data.participantName}</dd>
          </div>

          <div>
            <dt className="text-xs font-medium uppercase tracking-wider text-slate-500">
              Team Name & ID
            </dt>
            <dd className="mt-1 font-medium text-slate-900">
              {data.teamName}{' '}
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-slate-200/80 text-slate-800">
                {data.teamId}
              </span>
            </dd>
          </div>
        </dl>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <p className="text-xs text-slate-500">
            Reminder: All three team members must submit their entries individually.
          </p>
          <button
            type="button"
            onClick={onSubmitAnother}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold text-[#4285F4] bg-blue-50 hover:bg-blue-100 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            Submit another entry
          </button>
        </div>
      </div>
    </section>
  );
}
