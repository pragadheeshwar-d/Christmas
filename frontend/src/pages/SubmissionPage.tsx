import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../services/api';
import { CheckCircle2 } from 'lucide-react';
import { GdgBracketMark, GoogleColorBar } from '../components/FestiveDecorations';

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
    return <div className="max-w-lg mx-auto p-12 text-slate-500 font-medium">Loading submission confirmation...</div>;
  }

  const sub = data?.submission;

  return (
    <div className="bg-[radial-gradient(ellipse_at_top,_#EA4335_0%,_#D93025_55%,_#B31412_100%)] min-h-[75vh] py-14 px-4">
      <div className="max-w-lg mx-auto space-y-5">
        <div className="flex justify-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border-[1.5px] border-[#1E1E1E] shadow-[0_2px_0_rgba(30,30,30,0.2)] text-xs font-semibold">
            <GdgBracketMark className="w-6 h-3" outlined />
            <span className="text-[#202124]">
              TechXmas 2026 <span className="text-[#1A73E8]">&middot; by GDGoC KCE</span>
            </span>
          </div>
        </div>
        <div className="gdg-card rounded-3xl overflow-hidden text-center">
        <GoogleColorBar />
        <div className="p-8 space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#CCF6C5] border-[1.5px] border-[#1E1E1E] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-8 h-8 text-[#34A853]" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[#1E1E1E]">Examination Submitted</h1>
          {sub ? (
            <div className="text-sm text-[#434343] space-y-2">
              <p>
                Team <strong className="text-[#1E1E1E]">{sub.teamName}</strong> (<span className="font-mono-code font-bold text-[#1E1E1E]">{sub.teamCode}</span>)
              </p>
              <p className="text-xs text-[#434343]">
                Submitted at: {new Date(sub.submittedAt).toLocaleString()}
                {sub.autoSubmitted ? ' (Auto-submitted on timer expiration)' : ''}
              </p>
              <p className="text-xs font-semibold text-[#34A853] pt-2">
                Your answers are locked and recorded. Official rankings will be published by the organizers.
              </p>
            </div>
          ) : (
            <p className="text-sm text-[#434343]">Your submission has been recorded.</p>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
