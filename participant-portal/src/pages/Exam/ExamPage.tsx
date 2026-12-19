import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  Flag,
  LayoutGrid,
  Maximize2,
  Send,
} from 'lucide-react';
import { ExamLayout } from '../../layouts/ExamLayout';
import { useDemoSession } from '../../services/demoSession';
import { apiFetch, AttemptDetailResponse } from '../../services/api';
import {
  AnswerSaveState,
  AntiCheatEventType,
  DemoQuestion,
  QuestionPaletteState,
} from '../../types/portal';
import { CountdownTimer } from '../../components/quiz/CountdownTimer';
import { SaveStatusBadge } from '../../components/quiz/SaveStatusBadge';
import { QuestionPalette } from '../../components/quiz/QuestionPalette';
import { QuestionCard } from '../../components/quiz/QuestionCard';
import { AntiCheatModal } from '../../components/quiz/AntiCheatModal';
import { ForensicWatermark } from '../../components/quiz/ForensicWatermark';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import {
  ErrorState,
  LoadingState,
  QuizCompletedState,
  QuizUnavailableState,
} from '../../components/common/StateViews';
import { fireFestiveBurst } from '../../utils/confetti';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function seededHash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function deterministicShuffle<T>(items: T[], seedStr: string): T[] {
  const arr = [...items];
  let seed = seededHash(seedStr);
  for (let i = arr.length - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = seed % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function ExamPage() {
  const navigate = useNavigate();
  const {
    participant,
    dashboard,
    quizState,
    isOffline,
    setIsOffline,
    markExamSubmitted,
    recordAntiCheatEvent,
    antiCheatLogs,
    pushToast,
    refreshDashboard,
  } = useDemoSession();

  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [examTitle, setExamTitle] = useState<string>(dashboard?.quiz?.title ?? 'Examination');
  const [questions, setQuestions] = useState<DemoQuestion[]>([]);
  const [loadingExam, setLoadingExam] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [markedMap, setMarkedMap] = useState<Record<string, boolean>>({});
  const [visitedMap, setVisitedMap] = useState<Record<string, boolean>>({});
  const [saveState, setSaveState] = useState<AnswerSaveState>('SAVED');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    (dashboard?.quiz?.durationMinutes ?? 40) * 60
  );
  const [totalSeconds, setTotalSeconds] = useState<number>(
    (dashboard?.quiz?.durationMinutes ?? 40) * 60
  );
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [warningOpen, setWarningOpen] = useState(false);
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);
  const [fullscreenExits, setFullscreenExits] = useState(0);
  const [otherViolations, setOtherViolations] = useState(0);
  const fullscreenExitsRef = useRef(0);
  const otherViolationsRef = useRef(0);
  const lastViolationAtRef = useRef(0);
  const submittingRef = useRef(false);

  const loadAttemptFromServer = useCallback(async () => {
    const examId = dashboard?.quiz?.id;
    if (!examId) {
      setLoadError('No active examination configured.');
      setLoadingExam(false);
      return;
    }

    setLoadingExam(true);
    setLoadError(null);
    try {
      const started = await apiFetch<{ attempt: { id: string } }>(
        `/api/participant/exams/${examId}/start`,
        { method: 'POST' }
      );
      const detail = await apiFetch<AttemptDetailResponse>(
        `/api/participant/attempts/${started.attempt.id}`
      );

      if (detail.attempt.status !== 'IN_PROGRESS') {
        markExamSubmitted(
          detail.attempt.submissionReason === 'AUTO_SUBMITTED' ? 'AUTO_SUBMITTED' : 'MANUAL'
        );
        navigate('/submission', { replace: true });
        return;
      }

      const seedBase = participant?.id ?? detail.attempt.id;
      const shuffledRaw = deterministicShuffle(detail.questions, `${seedBase}:q`);

      const mappedQuestions: DemoQuestion[] = shuffledRaw.map((q, idx) => {
        const shuffledOpts = deterministicShuffle(q.options, `${seedBase}:${q.questionId}`);
        return {
          id: q.questionId,
          number: idx + 1,
          section: q.section.name,
          marks: q.marks,
          prompt: q.prompt,
          codeSnippet: q.codeSnippet ?? undefined,
          options: shuffledOpts.map((o, oIdx) => ({
            id: o.id,
            label: OPTION_LETTERS[oIdx] ?? String(oIdx + 1),
            text: o.label,
          })),
        };
      });

      const initAnswers: Record<string, string | null> = {};
      const initMarked: Record<string, boolean> = {};
      const initVisited: Record<string, boolean> = {};
      for (const q of detail.questions) {
        initAnswers[q.questionId] = q.selectedOptionId;
        initMarked[q.questionId] = q.markedForReview;
        initVisited[q.questionId] = q.visited;
      }
      if (mappedQuestions[0]) {
        initVisited[mappedQuestions[0].id] = true;
      }

      setAttemptId(detail.attempt.id);
      setExamTitle(detail.attempt.examTitle);
      setQuestions(mappedQuestions);
      setAnswers(initAnswers);
      setMarkedMap(initMarked);
      setVisitedMap(initVisited);
      setRemainingSeconds(detail.attempt.remainingSeconds);
      setTotalSeconds(
        Math.max(
          detail.attempt.remainingSeconds,
          (dashboard?.quiz?.durationMinutes ?? 40) * 60
        )
      );
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to start examination');
    } finally {
      setLoadingExam(false);
    }
  }, [dashboard?.quiz?.id, dashboard?.quiz?.durationMinutes, markExamSubmitted, navigate]);

  useEffect(() => {
    if (quizState === 'ACTIVE') {
      void loadAttemptFromServer();
    }
  }, [quizState, loadAttemptFromServer]);

  const handleFinalize = useCallback(
    async (reason: 'MANUAL' | 'AUTO_SUBMITTED') => {
      if (submittingRef.current) return;
      submittingRef.current = true;
      try {
        if (attemptId) {
          await apiFetch(`/api/participant/attempts/${attemptId}/submit`, {
            method: 'POST',
            body: JSON.stringify({ reason }),
          });
        }
      } catch {
        // Proceed to submission view; server state is authoritative
      }
      markExamSubmitted(reason);
      void refreshDashboard();
      fireFestiveBurst(false);
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      navigate('/submission', { replace: true });
    },
    [attemptId, markExamSubmitted, navigate, refreshDashboard]
  );

  // Display countdown timer (synced by heartbeat)
  useEffect(() => {
    if (quizState !== 'ACTIVE' || loadingExam || !attemptId) return;
    const id = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          void handleFinalize('AUTO_SUBMITTED');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [quizState, loadingExam, attemptId, handleFinalize]);

  // Server heartbeat every 15s
  useEffect(() => {
    if (quizState !== 'ACTIVE' || !attemptId) return;
    const id = setInterval(async () => {
      try {
        const res = await apiFetch<{ status: string; remainingSeconds: number }>(
          `/api/participant/attempts/${attemptId}/heartbeat`,
          { method: 'POST' }
        );
        setRemainingSeconds(res.remainingSeconds);
        setIsOffline(false);
        if (res.status !== 'IN_PROGRESS') {
          void handleFinalize('AUTO_SUBMITTED');
        }
      } catch {
        setIsOffline(true);
      }
    }, 15_000);
    return () => clearInterval(id);
  }, [quizState, attemptId, setIsOffline, handleFinalize]);

  const logViolation = useCallback(
    (eventType: AntiCheatEventType, detail: string, openModal = false) => {
      const now = Date.now();
      if (now - lastViolationAtRef.current < 500) return;
      lastViolationAtRef.current = now;

      recordAntiCheatEvent(eventType, detail);
      if (attemptId) {
        void apiFetch('/api/participant/anti-cheat/events', {
          method: 'POST',
          body: JSON.stringify({ attemptId, eventType, metadata: { detail } }),
        }).catch(() => {});
      }

      if (eventType === 'FULLSCREEN_EXIT') {
        const nextFs = fullscreenExitsRef.current + 1;
        fullscreenExitsRef.current = nextFs;
        setFullscreenExits(nextFs);

        if (nextFs >= 3) {
          pushToast({
            tone: 'error',
            title: 'Auto-Submitted (Fullscreen Policy)',
            description: 'Maximum limit of 3 fullscreen exits reached.',
          });
          void handleFinalize('AUTO_SUBMITTED');
          return;
        }
      } else if (eventType !== 'COPY_ATTEMPT' && eventType !== 'CUT_ATTEMPT') {
        const nextOther = otherViolationsRef.current + 1;
        otherViolationsRef.current = nextOther;
        setOtherViolations(nextOther);

        if (nextOther >= 2) {
          pushToast({
            tone: 'error',
            title: 'Auto-Submitted (Policy Violation)',
            description: 'Maximum limit of 2 policy violations reached.',
          });
          void handleFinalize('AUTO_SUBMITTED');
          return;
        }
      }

      if (openModal) {
        setWarningOpen(true);
      } else {
        pushToast({
          tone: 'warning',
          title: `Policy Event: ${eventType}`,
          description: detail,
        });
      }
    },
    [attemptId, recordAntiCheatEvent, pushToast, handleFinalize]
  );

  useEffect(() => {
    const onFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active) {
        logViolation('FULLSCREEN_EXIT', 'Exited fullscreen mode during active examination.', true);
      }
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        logViolation('TAB_SWITCH', 'Browser tab became hidden or switched away.', true);
      }
    };
    const onBlur = () => {
      logViolation('WINDOW_BLUR', 'Examination window lost focus.', false);
    };
    const onCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      logViolation('COPY_ATTEMPT', 'Copy action is disabled during the examination.');
    };
    const onCut = (e: ClipboardEvent) => {
      e.preventDefault();
      logViolation('CUT_ATTEMPT', 'Cut action is disabled during the examination.');
    };
    const onPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      logViolation('PASTE_ATTEMPT', 'Paste action is disabled during the examination.');
    };
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      logViolation('RIGHT_CLICK', 'Context menu is disabled during the examination.');
    };
    const onKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      if (
        e.key === 'F12' ||
        e.key === 'PrintScreen' ||
        (ctrlOrMeta && ['c', 'v', 'x', 'u', 's', 'p'].includes(key)) ||
        (ctrlOrMeta && e.shiftKey && ['i', 'j', 'c'].includes(key))
      ) {
        e.preventDefault();
        logViolation('RESTRICTED_SHORTCUT', `Restricted shortcut (${e.key}) blocked.`);
        return;
      }
      if ((ctrlOrMeta && key === 'r') || e.key === 'F5') {
        e.preventDefault();
        logViolation('RELOAD_ATTEMPT', 'Page reload shortcut attempted during examination.', true);
        return;
      }
      // Option keyboard shortcuts: 1-4 or A-D
      if (!ctrlOrMeta && !e.altKey) {
        const optionIdxMap: Record<string, number> = {
          '1': 0,
          '2': 1,
          '3': 2,
          '4': 3,
          a: 0,
          b: 1,
          c: 2,
          d: 3,
        };
        if (key in optionIdxMap && questions[currentIdx]) {
          const targetOpt = questions[currentIdx].options[optionIdxMap[key]];
          if (targetOpt) {
            setAnswers((prev) => ({ ...prev, [questions[currentIdx].id]: targetOpt.id }));
          }
        }
      }
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      logViolation('NAVIGATION_ATTEMPT', 'Attempted to leave or reload the examination page.');
      e.preventDefault();
      e.returnValue = '';
    };
    // Back-navigation lock
    window.history.pushState(null, '', window.location.href);
    const onPopState = () => {
      window.history.pushState(null, '', window.location.href);
      logViolation('NAVIGATION_ATTEMPT', 'Browser back navigation is disabled during the exam.', true);
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onBlur);
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCut);
    document.addEventListener('paste', onPaste);
    document.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('popstate', onPopState);

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('cut', onCut);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('popstate', onPopState);
    };
  }, [logViolation, questions, currentIdx]);

  const getPaletteState = useCallback(
    (questionId: string): QuestionPaletteState => {
      const visited = Boolean(visitedMap[questionId]);
      const answered = Boolean(answers[questionId]);
      const marked = Boolean(markedMap[questionId]);

      if (!visited) return 'NOT_VISITED';
      if (answered && marked) return 'ANSWERED_AND_MARKED';
      if (marked) return 'MARKED_FOR_REVIEW';
      if (answered) return 'ANSWERED';
      return 'NOT_ANSWERED';
    },
    [visitedMap, answers, markedMap]
  );

  const counts = useMemo(() => {
    let answered = 0;
    let marked = 0;
    for (const q of questions) {
      if (answers[q.id]) answered++;
      if (markedMap[q.id]) marked++;
    }
    return {
      total: questions.length,
      answered,
      unanswered: questions.length - answered,
      marked,
    };
  }, [questions, answers, markedMap]);

  if (!participant) return null;

  if (quizState === 'NOT_STARTED' || quizState === 'WAITING' || quizState === 'STARTING_SOON') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-lg w-full">
          <QuizUnavailableState
            title="Quiz Not Started Yet"
            description="The examination window has not opened yet. Please return to the lobby."
            action={
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn-spring px-4 py-2 rounded-xl bg-[#4285F4] text-white text-sm font-bold cursor-pointer"
              >
                Return to Lobby
              </button>
            }
          />
        </div>
      </div>
    );
  }

  if (quizState === 'ENDED') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-lg w-full">
          <QuizUnavailableState
            title="Quiz Window Has Ended"
            description="The scheduled examination window has closed. You can no longer start or modify an attempt."
            action={
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn-spring px-4 py-2 rounded-xl bg-[#4285F4] text-white text-sm font-bold cursor-pointer"
              >
                Return to Lobby
              </button>
            }
          />
        </div>
      </div>
    );
  }

  if (quizState === 'COMPLETED') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-lg w-full">
          <QuizCompletedState
            action={
              <button
                type="button"
                onClick={() => navigate('/submission')}
                className="btn-spring px-4 py-2 rounded-xl bg-[#34A853] text-white text-sm font-bold cursor-pointer"
              >
                View Submission Confirmation
              </button>
            }
          />
        </div>
      </div>
    );
  }

  if (loadingExam) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-lg w-full">
          <LoadingState message="Initializing your examination attempt..." />
        </div>
      </div>
    );
  }

  if (loadError || questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="max-w-lg w-full">
          <ErrorState
            description={loadError ?? 'No questions available for this examination.'}
            onRetry={() => void loadAttemptFromServer()}
          />
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentIdx];

  const persistAnswer = async (
    questionId: string,
    payload: { selectedOptionId?: string | null; markedForReview?: boolean; visited?: boolean }
  ) => {
    if (!attemptId) return;
    setSaveState('SAVING');
    try {
      await apiFetch(`/api/participant/answers/${attemptId}/${questionId}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setSaveState('SAVED');
      setIsOffline(false);
    } catch {
      setSaveState('FAILED');
    }
  };

  const goToQuestion = (index: number) => {
    const target = questions[index];
    if (!target) return;
    setVisitedMap((prev) => ({ ...prev, [target.id]: true }));
    setCurrentIdx(index);
    setMobilePaletteOpen(false);
    void persistAnswer(target.id, { visited: true });
  };

  const handleSelectOption = (optionId: string) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
    void persistAnswer(currentQuestion.id, { selectedOptionId: optionId, visited: true });
  };

  const handleClearResponse = () => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: null }));
    void persistAnswer(currentQuestion.id, { selectedOptionId: null, visited: true });
  };

  const handleToggleMark = () => {
    const nextMarked = !markedMap[currentQuestion.id];
    setMarkedMap((prev) => ({ ...prev, [currentQuestion.id]: nextMarked }));
    void persistAnswer(currentQuestion.id, { markedForReview: nextMarked, visited: true });
  };

  const requestFullscreen = async () => {
    try {
      if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
        setIsFullscreen(true);
      }
    } catch {
      pushToast({
        tone: 'warning',
        title: 'Fullscreen Unavailable',
        description: 'Your browser declined fullscreen mode.',
      });
    }
  };

  return (
    <ExamLayout
      quizTitle={examTitle}
      participantName={participant.fullName}
      teamId={participant.teamId}
      isOffline={isOffline}
      onReconnect={() => {
        setIsOffline(false);
        void persistAnswer(currentQuestion.id, {
          selectedOptionId: answers[currentQuestion.id] ?? null,
          markedForReview: Boolean(markedMap[currentQuestion.id]),
          visited: true,
        });
      }}
      timerNode={
        <div className="flex items-center gap-2">
          <span
            className={`px-2.5 py-1 rounded-xl border text-[11px] font-mono font-extrabold tabular-nums ${
              fullscreenExits + otherViolations >= 2
                ? 'bg-red-50 border-[#EA4335] text-[#EA4335]'
                : 'bg-[#F8F9FA] border-slate-200 text-slate-700'
            }`}
          >
            {Math.min(3, fullscreenExits + otherViolations)} / 3 Warnings
          </span>
          <CountdownTimer remainingSeconds={remainingSeconds} totalSeconds={totalSeconds} />
        </div>
      }
      footerNode={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 sm:gap-5 text-xs">
            <SaveStatusBadge
              state={saveState}
              onRetry={() =>
                void persistAnswer(currentQuestion.id, {
                  selectedOptionId: answers[currentQuestion.id] ?? null,
                  markedForReview: Boolean(markedMap[currentQuestion.id]),
                  visited: true,
                })
              }
            />
            <span className="text-slate-600">
              Answered: <strong className="text-slate-900">{counts.answered}</strong> / {counts.total}
            </span>
            <span className="hidden sm:inline text-slate-600">
              Unanswered: <strong className="text-slate-900">{counts.unanswered}</strong>
            </span>
            <span className="hidden sm:inline text-slate-600">
              Marked: <strong className="text-amber-700">{counts.marked}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isFullscreen && (
              <button
                type="button"
                onClick={requestFullscreen}
                className="px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Enter Fullscreen</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setSubmitModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-[#c81e1e] hover:bg-[#991b1b] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Submit Quiz
            </button>
          </div>
        </div>
      }
    >
      {/* Forensic Anti-Screenshot Watermark */}
      <ForensicWatermark email={participant.email} teamId={participant.teamId} />

      {/* Exam Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${Math.round(((currentIdx + 1) / Math.max(1, questions.length)) * 100)}%`,
            background: 'linear-gradient(90deg, #4285F4, #EA4335, #FBBC05, #34A853)',
          }}
        />
      </div>

      {/* Mobile Palette Toggle */}
      <div className="lg:hidden flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setMobilePaletteOpen((v) => !v)}
          className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          Question Palette ({currentQuestion.number}/{questions.length})
        </button>
      </div>

      {mobilePaletteOpen && (
        <div className="lg:hidden">
          <QuestionPalette
            questions={questions}
            currentIndex={currentIdx}
            getState={getPaletteState}
            onSelect={goToQuestion}
          />
        </div>
      )}

      <div
        className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-start transition duration-200 ${
          !isFullscreen ? 'blur-md pointer-events-none select-none' : ''
        }`}
      >
        <div className="lg:col-span-8 space-y-4">
          <QuestionCard
            question={currentQuestion}
            totalQuestions={questions.length}
            selectedOptionId={answers[currentQuestion.id] ?? null}
            isMarkedForReview={Boolean(markedMap[currentQuestion.id])}
            onSelectOption={handleSelectOption}
          />

          <div className="bg-white border border-slate-200 rounded-2xl p-3.5 sm:p-4 flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => goToQuestion(currentIdx - 1)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>

              <button
                type="button"
                onClick={handleClearResponse}
                className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Eraser className="w-3.5 h-3.5" />
                Clear Response
              </button>

              <button
                type="button"
                onClick={handleToggleMark}
                className={`px-3.5 py-2 rounded-xl border text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                  markedMap[currentQuestion.id]
                    ? 'bg-amber-50 border-amber-300 text-amber-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Flag className="w-3.5 h-3.5" />
                {markedMap[currentQuestion.id] ? 'Unmark Review' : 'Mark for Review'}
              </button>
            </div>

            <button
              type="button"
              disabled={currentIdx === questions.length - 1}
              onClick={() => goToQuestion(currentIdx + 1)}
              className="px-4 py-2 rounded-xl bg-[#166534] hover:bg-[#14532d] disabled:opacity-40 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <aside className="hidden lg:block lg:col-span-4 space-y-4 sticky top-20">
          <QuestionPalette
            questions={questions}
            currentIndex={currentIdx}
            getState={getPaletteState}
            onSelect={goToQuestion}
          />
        </aside>
      </div>

      <AntiCheatModal
        open={warningOpen}
        latestEvent={antiCheatLogs[0] ?? null}
        fullscreenExits={fullscreenExits}
        otherViolations={otherViolations}
        isFullscreen={isFullscreen}
        onReturnFullscreen={requestFullscreen}
        onContinueExam={() => setWarningOpen(false)}
      />

      <ConfirmModal
        open={submitModalOpen}
        title="Confirm Quiz Submission"
        description="Once submitted, your individual answers will be locked and cannot be modified."
        confirmLabel="Submit Final Answers"
        cancelLabel="Return to Quiz"
        variant="danger"
        onConfirm={() => void handleFinalize('MANUAL')}
        onCancel={() => setSubmitModalOpen(false)}
      >
        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
            <span className="text-slate-500 block">Total Questions</span>
            <span className="text-base font-extrabold text-slate-900">{counts.total}</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-emerald-800 block">Answered</span>
            <span className="text-base font-extrabold text-[#166534]">{counts.answered}</span>
          </div>
          <div className="p-3 rounded-xl bg-red-50 border border-red-200">
            <span className="text-red-800 block">Unanswered</span>
            <span className="text-base font-extrabold text-[#c81e1e]">{counts.unanswered}</span>
          </div>
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
            <span className="text-amber-800 block">Marked for Review</span>
            <span className="text-base font-extrabold text-amber-800">{counts.marked}</span>
          </div>
        </div>
      </ConfirmModal>
    </ExamLayout>
  );
}
