import { useEffect, useState } from 'react';
import { Award, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { ResultsLayout } from '../../layouts/ResultsLayout';
import { useDemoSession } from '../../services/demoSession';
import { apiFetch, ApiError } from '../../services/api';
import { ErrorState, LoadingState, ResultsUnpublishedState } from '../../components/common/StateViews';

interface IndividualResultDto {
  examId: string;
  examTitle: string;
  participantName: string;
  teamName: string;
  totalScore: number;
  maxMarks: number;
  correctAnswers: number;
  incorrectAnswers: number;
  unansweredQuestions: number;
  attemptedQuestions: number;
  accuracy: number;
  evaluationStatus: string;
  resultsPublished: boolean;
}

export function IndividualResultsPage() {
  const { dashboard } = useDemoSession();
  const examId = dashboard?.quiz?.id;
  const [loading, setLoading] = useState(true);
  const [unpublished, setUnpublished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IndividualResultDto | null>(null);

  useEffect(() => {
    if (!examId) {
      setLoading(false);
      setUnpublished(true);
      return;
    }
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      setUnpublished(false);
      try {
        const res = await apiFetch<{ result: IndividualResultDto }>(
          `/api/participant/results/${examId}`
        );
        if (active) setResult(res.result);
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 403) {
          setUnpublished(true);
        } else {
          setError(err instanceof Error ? err.message : 'Unable to load individual results');
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [examId]);

  return (
    <ResultsLayout>
      {loading ? (
        <LoadingState message="Loading individual result..." />
      ) : unpublished ? (
        <ResultsUnpublishedState />
      ) : error ? (
        <ErrorState description={error} />
      ) : !result ? (
        <ResultsUnpublishedState />
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#166534]">
                Individual Scorecard
              </p>
              <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                {result.participantName}
              </h1>
              <p className="text-sm text-slate-600">
                {result.teamName} &bull; {result.examTitle}
              </p>
            </div>

            <div className="px-5 py-3 rounded-2xl bg-emerald-50 border border-emerald-200 text-center">
              <span className="text-xs font-semibold text-emerald-800 block">Total Score</span>
              <span className="text-2xl font-extrabold text-[#166534] tabular-nums">
                {result.totalScore.toFixed(2)} / {result.maxMarks}
              </span>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
              <CheckCircle2 className="w-5 h-5 text-[#166534] mb-1.5" />
              <span className="text-xs text-emerald-800 block">Correct Answers</span>
              <span className="text-xl font-extrabold text-slate-900">{result.correctAnswers}</span>
            </div>
            <div className="p-4 rounded-xl bg-red-50 border border-red-200">
              <XCircle className="w-5 h-5 text-[#c81e1e] mb-1.5" />
              <span className="text-xs text-red-800 block">Incorrect Answers</span>
              <span className="text-xl font-extrabold text-slate-900">
                {result.incorrectAnswers}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <HelpCircle className="w-5 h-5 text-slate-600 mb-1.5" />
              <span className="text-xs text-slate-600 block">Unanswered</span>
              <span className="text-xl font-extrabold text-slate-900">
                {result.unansweredQuestions}
              </span>
            </div>
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
              <Award className="w-5 h-5 text-amber-700 mb-1.5" />
              <span className="text-xs text-amber-900 block">Accuracy</span>
              <span className="text-xl font-extrabold text-slate-900">{result.accuracy}%</span>
            </div>
          </div>

          <div className="px-6 sm:px-8 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>Evaluation Status</span>
            <span className="font-bold text-[#166534]">{result.evaluationStatus}</span>
          </div>
        </div>
      )}
    </ResultsLayout>
  );
}
