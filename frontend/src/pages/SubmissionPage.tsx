import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../services/api';
import { CheckCircle2 } from 'lucide-react';

export function SubmissionPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['exam', 'submission'],
    queryFn: () =>
      apiFetch<{
        submission: {
          id: string;
          examTitle: string;
          teamName: string;
          teamCode: string;
          submittedAt: string;
          autoSubmitted: boolean;
        };
      }>('/api/exam/submission'),
  });

  if (isLoading) {
    return <div className="max-w-lg mx-auto p-12 text-slate-400">Loading submission confirmation...</div>;
  }

  const sub = data?.submission;

  return (
    <div className="max-w-lg mx-auto px-4 py-16">
      <div className="p-8 rounded-2xl bg-[#0b1326] border border-emerald-700/60 text-center space-y-4">
        <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
        <h1 className="text-2xl font-bold text-white">Examination Submitted</h1>
        {sub ? (
          <div className="text-sm text-slate-300 space-y-2">
            <p>
              Team <strong className="text-white">{sub.teamName}</strong> ({sub.teamCode})
            </p>
            <p className="text-xs text-slate-400">
              Submitted at: {new Date(sub.submittedAt).toLocaleString()}
              {sub.autoSubmitted ? ' (Auto-submitted on timer expiration)' : ''}
            </p>
            <p className="text-xs text-emerald-300 pt-2">
              Your answers are locked and recorded. Official rankings will be published by the organizers.
            </p>
          </div>
        ) : (
          <p className="text-sm text-slate-400">Your submission has been recorded.</p>
        )}
      </div>
    </div>
  );
}
