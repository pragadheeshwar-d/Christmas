import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiFetch, apiFetchWithRetry } from '../services/api';
import { ExamQuestion } from '../types';
import { Clock, Flag, CheckCircle2, AlertCircle, Loader2, Send } from 'lucide-react';

type SaveState = 'idle' | 'saving' | 'saved' | 'error';

export function ExamPage() {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState<ExamQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);
  const [saveState, setSaveState] = useState<SaveState>('idle');
  const [submitting, setSubmitting] = useState(false);

  const { isLoading, error } = useQuery({
    queryKey: ['exam', 'questions'],
    queryFn: async () => {
      const res = await apiFetch<{
        status: string;
        remainingSeconds: number;
        questions: ExamQuestion[];
      }>('/api/exam/questions');

      if (res.status === 'SUBMITTED') {
        navigate('/submission', { replace: true });
        return res;
      }

      setQuestions(res.questions);
      setRemainingSeconds(res.remainingSeconds);
      return res;
    },
    refetchOnWindowFocus: false,
  });

  const handleFinalSubmit = useCallback(async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      await apiFetch('/api/exam/submit', { method: 'POST' });
      navigate('/submission', { replace: true });
    } catch {
      setSubmitting(false);
    }
  }, [navigate, submitting]);

  // Countdown tick
  useEffect(() => {
    if (remainingSeconds === null) return;
    if (remainingSeconds <= 0) {
      handleFinalSubmit();
      return;
    }
    const timer = setInterval(() => {
      setRemainingSeconds((prev) => (prev !== null && prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [remainingSeconds, handleFinalSubmit]);

  // Server heartbeat every 15s
  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await apiFetch<{ status: string; remainingSeconds: number }>('/api/exam/heartbeat', {
          method: 'POST',
        });
        setRemainingSeconds(res.remainingSeconds);
        if (res.status === 'SUBMITTED') {
          navigate('/submission', { replace: true });
        }
      } catch {
        // Ignore transient heartbeat errors
      }
    }, 15_000);
    return () => clearInterval(interval);
  }, [navigate]);

  // Transparent browser activity monitoring
  useEffect(() => {
    const logActivity = (eventType: string) => {
      apiFetch('/api/exam/activity', {
        method: 'POST',
        body: JSON.stringify({ eventType, metadata: { timestamp: new Date().toISOString() } }),
      }).catch(() => {});
    };

    const onVisibility = () => {
      if (document.hidden) logActivity('TAB_HIDDEN');
    };
    const onBlur = () => logActivity('WINDOW_BLUR');
    const onCopy = () => logActivity('COPY_ATTEMPT');
    const onPaste = () => logActivity('PASTE_ATTEMPT');
    const onContext = () => logActivity('CONTEXT_MENU');

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    document.addEventListener('copy', onCopy);
    document.addEventListener('paste', onPaste);
    document.addEventListener('contextmenu', onContext);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('contextmenu', onContext);
    };
  }, []);

  const persistAnswer = async (questionId: string, selectedOptionId?: string | null, markedForReview?: boolean) => {
    setSaveState('saving');
    try {
      await apiFetchWithRetry('/api/exam/answers', {
        method: 'POST',
        body: JSON.stringify({ questionId, selectedOptionId, markedForReview }),
      });
      setSaveState('saved');
    } catch {
      setSaveState('error');
    }
  };

  const selectOption = (optionId: string) => {
    const q = questions[currentIdx];
    if (!q) return;
    setQuestions((prev) =>
      prev.map((item, idx) => (idx === currentIdx ? { ...item, selectedOptionId: optionId } : item))
    );
    persistAnswer(q.questionId, optionId, q.markedForReview);
  };

  const toggleReview = () => {
    const q = questions[currentIdx];
    if (!q) return;
    const nextReview = !q.markedForReview;
    setQuestions((prev) =>
      prev.map((item, idx) => (idx === currentIdx ? { ...item, markedForReview: nextReview } : item))
    );
    persistAnswer(q.questionId, q.selectedOptionId, nextReview);
  };

  if (isLoading) {
    return <div className="max-w-5xl mx-auto p-10 text-slate-400">Loading examination...</div>;
  }

  if (error || questions.length === 0) {
    return <div className="max-w-5xl mx-auto p-10 text-rose-300">Unable to load exam questions.</div>;
  }

  const current = questions[currentIdx];
  const mins = Math.floor((remainingSeconds ?? 0) / 60);
  const secs = (remainingSeconds ?? 0) % 60;
  const formattedTime = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 grid lg:grid-cols-[1fr_280px] gap-6">
      {/* Main Question Area */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-[#0b1326] border border-slate-800">
          <div>
            <span className="text-xs text-amber-400 font-semibold uppercase tracking-wider">
              {current.section.name}
            </span>
            <h2 className="text-sm text-slate-300">
              Question {currentIdx + 1} of {questions.length} &bull; {current.marks} Mark{current.marks > 1 ? 's' : ''}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-xs flex items-center gap-1.5">
              {saveState === 'saving' && (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />
                  <span className="text-amber-300">Saving...</span>
                </>
              )}
              {saveState === 'saved' && (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Saved</span>
                </>
              )}
              {saveState === 'error' && (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                  <span className="text-rose-300">Save failed</span>
                </>
              )}
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 font-mono font-bold text-amber-400">
              <Clock className="w-4 h-4" />
              <span>{formattedTime}</span>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-[#0b1326] border border-slate-800 space-y-5">
          <p className="text-lg text-white font-medium leading-relaxed">{current.prompt}</p>

          {current.codeSnippet && (
            <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 text-sm overflow-x-auto font-mono">
              <code>{current.codeSnippet}</code>
            </pre>
          )}

          <div className="space-y-2.5">
            {current.options.map((opt) => {
              const selected = current.selectedOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => selectOption(opt.id)}
                  className={`w-full text-left p-4 rounded-xl border transition cursor-pointer ${
                    selected
                      ? 'bg-emerald-950/60 border-emerald-500 text-white'
                      : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
            <button
              onClick={toggleReview}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm border transition cursor-pointer ${
                current.markedForReview
                  ? 'bg-amber-950/50 border-amber-500 text-amber-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
              }`}
            >
              <Flag className="w-4 h-4" />
              <span>{current.markedForReview ? 'Marked for Review' : 'Mark for Review'}</span>
            </button>

            <div className="flex items-center gap-2.5">
              <button
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-sm text-white cursor-pointer"
              >
                Previous
              </button>
              <button
                disabled={currentIdx === questions.length - 1}
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-sm text-white font-medium cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Question Navigation Panel */}
      <aside className="p-5 rounded-2xl bg-[#0b1326] border border-slate-800 h-fit space-y-5">
        <h3 className="text-sm font-semibold text-white">Question Navigator</h3>
        <div className="grid grid-cols-5 gap-2">
          {questions.map((q, idx) => {
            const isCurrent = idx === currentIdx;
            const isAnswered = Boolean(q.selectedOptionId);
            let cls = 'bg-slate-900 border-slate-700 text-slate-400';
            if (isAnswered) cls = 'bg-emerald-900/60 border-emerald-500 text-emerald-200';
            if (q.markedForReview) cls = 'bg-amber-900/60 border-amber-500 text-amber-200';
            if (isCurrent) cls += ' ring-2 ring-white';

            return (
              <button
                key={q.questionId}
                onClick={() => setCurrentIdx(idx)}
                className={`h-9 rounded-lg border text-xs font-semibold transition cursor-pointer ${cls}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => {
            if (window.confirm('Are you sure you want to submit your final exam? You cannot change answers after submission.')) {
              handleFinalSubmit();
            }
          }}
          disabled={submitting}
          className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-[#070d1b] font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? 'Submitting...' : 'Submit Final Exam'}</span>
        </button>
      </aside>
    </div>
  );
}
