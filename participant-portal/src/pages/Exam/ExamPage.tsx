import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronRight,
  Eraser,
  Maximize2,
  Send,
  ShieldAlert,
} from 'lucide-react';
import { ExamLayout } from '../../layouts/ExamLayout';
import { useDemoSession } from '../../services/demoSession';
import { apiFetch, AttemptDetailResponse } from '../../services/api';
import {
  AnswerSaveState,
  AntiCheatEventType,
  DemoQuestion,
} from '../../types/portal';
import { CountdownTimer } from '../../components/quiz/CountdownTimer';
import { SaveStatusBadge } from '../../components/quiz/SaveStatusBadge';
import { QuestionCard } from '../../components/quiz/QuestionCard';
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
const QUESTION_DURATION_SECONDS = 30;
const MAX_QUESTIONS = 30;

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

function detectAutomationAgent(): boolean {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { webdriver?: boolean };
  const win = window as unknown as Record<string, unknown>;
  const doc = document as unknown as Record<string, unknown>;
  return Boolean(
    nav.webdriver === true ||
      '__playwright' in win ||
      '__puppeteer_evaluation_script__' in win ||
      'callPhantom' in win ||
      '_phantom' in win ||
      '$cdc_asdjflasutopfhvcZLmcfl_' in doc
  );
}

interface ViolationRecord {
  type: string;
  questionNumber: number;
  timestamp: string;
  details: string;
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
    pushToast,
    refreshDashboard,
  } = useDemoSession();

  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [examTitle, setExamTitle] = useState<string>(dashboard?.quiz?.title ?? 'TechXmas 2026 Quiz');
  const [questions, setQuestions] = useState<DemoQuestion[]>([]);
  const [loadingExam, setLoadingExam] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | null>>({});
  const [saveState, setSaveState] = useState<AnswerSaveState>('SAVED');
  const [questionSecondsLeft, setQuestionSecondsLeft] = useState<number>(QUESTION_DURATION_SECONDS);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [submitModalOpen, setSubmitModalOpen] = useState(false);
  const [strikeCount, setStrikeCount] = useState(0);
  const [screenLocked, setScreenLocked] = useState(false);
  const [resumeHint, setResumeHint] = useState('');

  const strikeCountRef = useRef(0);
  const violationsRef = useRef<ViolationRecord[]>([]);
  const questionTimesRef = useRef<
    Array<{ questionNumber: number; questionId: string; timeTakenSeconds: number }>
  >([]);
  const questionStartMsRef = useRef<number>(Date.now());
  const examStartedAtRef = useRef<string>(new Date().toISOString());
  const initialWidthRef = useRef(typeof window !== 'undefined' ? window.innerWidth : 1280);
  const lastViolationAtRef = useRef(0);
  const submittingRef = useRef(false);
  const isAutomationBlocked = useMemo(() => detectAutomationAgent(), []);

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
          detail.attempt.submissionReason === 'AUTO_SUBMITTED' ||
            detail.attempt.submissionReason === 'AUTO_SUBMITTED_3_STRIKES' ||
            detail.attempt.submissionReason === 'TIME_EXPIRED'
            ? 'AUTO_SUBMITTED'
            : 'MANUAL'
        );
        navigate('/submission', { replace: true });
        return;
      }

      const seedBase = participant?.id ?? detail.attempt.id;
      const shuffledRaw = deterministicShuffle(detail.questions, `${seedBase}:q`).slice(
        0,
        MAX_QUESTIONS
      );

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
      for (const q of detail.questions) {
        initAnswers[q.questionId] = q.selectedOptionId;
      }

      examStartedAtRef.current = new Date().toISOString();
      questionStartMsRef.current = Date.now();
      setAttemptId(detail.attempt.id);
      setExamTitle(detail.attempt.examTitle);
      setQuestions(mappedQuestions);
      setAnswers(initAnswers);
      setQuestionSecondsLeft(QUESTION_DURATION_SECONDS);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to start examination');
    } finally {
      setLoadingExam(false);
    }
  }, [dashboard?.quiz?.id, participant?.id, markExamSubmitted, navigate]);

  useEffect(() => {
    if (isAutomationBlocked) {
      recordAntiCheatEvent('AUTOMATION_DETECTED', 'Automation browser agent blocked');
      return;
    }
    if (quizState === 'ACTIVE') {
      void loadAttemptFromServer();
    }
  }, [quizState, loadAttemptFromServer, isAutomationBlocked, recordAntiCheatEvent]);

  const recordCurrentQuestionTime = useCallback(
    (q: DemoQuestion | undefined) => {
      if (!q) return;
      const elapsed = Math.min(
        QUESTION_DURATION_SECONDS,
        Math.max(1, Math.round((Date.now() - questionStartMsRef.current) / 1000))
      );
      const existingIdx = questionTimesRef.current.findIndex((item) => item.questionId === q.id);
      const entry = { questionNumber: q.number, questionId: q.id, timeTakenSeconds: elapsed };
      if (existingIdx >= 0) {
        questionTimesRef.current[existingIdx] = entry;
      } else {
        questionTimesRef.current.push(entry);
      }
      questionStartMsRef.current = Date.now();
    },
    []
  );

  const handleFinalize = useCallback(
    async (reason: 'COMPLETED' | 'TIME_EXPIRED' | 'AUTO_SUBMITTED_3_STRIKES') => {
      if (submittingRef.current) return;
      submittingRef.current = true;
      recordCurrentQuestionTime(questions[currentIdx]);
      const submittedAt = new Date().toISOString();
      const totalTimeTakenSeconds = Math.max(
        0,
        Math.round((Date.parse(submittedAt) - Date.parse(examStartedAtRef.current)) / 1000)
      );

      try {
        if (attemptId) {
          await apiFetch(`/api/participant/attempts/${attemptId}/submit`, {
            method: 'POST',
            body: JSON.stringify({
              reason,
              startedAt: examStartedAtRef.current,
              submittedAt,
              totalTimeTakenSeconds,
              strikesCount: strikeCountRef.current,
              questionTimes: questionTimesRef.current,
              violations: violationsRef.current,
            }),
          });
        }
      } catch {
        // Proceed to submission view; server state is authoritative
      }

      markExamSubmitted(reason === 'COMPLETED' ? 'MANUAL' : 'AUTO_SUBMITTED');
      void refreshDashboard();
      fireFestiveBurst(false);
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
      navigate('/submission', { replace: true });
    },
    [attemptId, markExamSubmitted, navigate, refreshDashboard]
  );

  const persistAnswer = useCallback(
    async (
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
    },
    [attemptId, setIsOffline]
  );

  // Strict 30-second countdown per question with auto-advance
  useEffect(() => {
    if (quizState !== 'ACTIVE' || loadingExam || !attemptId || questions.length === 0) return;

    const timer = setInterval(() => {
      setQuestionSecondsLeft((prev) => {
        if (prev <= 1) {
          const activeQ = questions[currentIdx];
          if (activeQ) {
            recordCurrentQuestionTime(activeQ);
            void persistAnswer(activeQ.id, {
              selectedOptionId: answers[activeQ.id] ?? null,
              visited: true,
            });
          }
          if (currentIdx < questions.length - 1) {
            setCurrentIdx((idx) => idx + 1);
            return QUESTION_DURATION_SECONDS;
          } else {
            clearInterval(timer);
            void handleFinalize('TIME_EXPIRED');
            return 0;
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [
    quizState,
    loadingExam,
    attemptId,
    questions,
    currentIdx,
    answers,
    persistAnswer,
    handleFinalize,
  ]);

  // Server heartbeat every 15s
  useEffect(() => {
    if (quizState !== 'ACTIVE' || !attemptId) return;
    const id = setInterval(async () => {
      try {
        const res = await apiFetch<{ status: string }>(
          `/api/participant/attempts/${attemptId}/heartbeat`,
          { method: 'POST' }
        );
        setIsOffline(false);
        if (res.status !== 'IN_PROGRESS') {
          void handleFinalize('TIME_EXPIRED');
        }
      } catch {
        setIsOffline(true);
      }
    }, 15_000);
    return () => clearInterval(id);
  }, [quizState, attemptId, setIsOffline, handleFinalize]);

  const logViolation = useCallback(
    (eventType: AntiCheatEventType, detail: string, triggerLock = false) => {
      const now = Date.now();
      if (now - lastViolationAtRef.current < 800) return;
      lastViolationAtRef.current = now;

      const isStrikeEvent =
        eventType !== 'COPY_ATTEMPT' && eventType !== 'CUT_ATTEMPT' && eventType !== 'PASTE_ATTEMPT';

      let nextStrike = strikeCountRef.current;
      if (isStrikeEvent) {
        nextStrike = strikeCountRef.current + 1;
        strikeCountRef.current = nextStrike;
        setStrikeCount(nextStrike);
        violationsRef.current.push({
          type: eventType,
          questionNumber: currentIdx + 1,
          timestamp: new Date().toISOString(),
          details: detail,
        });
      }

      recordAntiCheatEvent(eventType, detail);
      if (attemptId) {
        void apiFetch('/api/participant/anti-cheat/events', {
          method: 'POST',
          body: JSON.stringify({
            attemptId,
            eventType,
            metadata: {
              detail,
              warningCount: nextStrike,
              questionNumber: currentIdx + 1,
              timestamp: new Date().toISOString(),
            },
          }),
        }).catch(() => {});
      }

      if (isStrikeEvent && nextStrike >= 3) {
        pushToast({
          tone: 'error',
          title: 'Exam Auto-Submitted (3/3 Warnings)',
          description: 'Maximum 3 plagiarism/focus warnings reached.',
        });
        void handleFinalize('AUTO_SUBMITTED_3_STRIKES');
        return;
      }

      if (triggerLock) {
        setResumeHint('');
        setScreenLocked(true);
      }
    },
    [attemptId, currentIdx, recordAntiCheatEvent, pushToast, handleFinalize]
  );

  // Silent background anti-plagiarism & anti-agent listeners
  useEffect(() => {
    const onFullscreenChange = () => {
      const active = Boolean(document.fullscreenElement);
      setIsFullscreen(active);
      if (!active) {
        logViolation('FULLSCREEN_EXIT', 'Exited fullscreen mode.', true);
      }
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        logViolation('TAB_SWITCH', 'Switched browser tab or minimized window.', true);
      }
    };
    const onBlur = () => {
      logViolation('WINDOW_BLUR', 'Window lost focus or overlay opened.', true);
    };
    const onViewportResize = () => {
      if (window.screen.width >= 768 && window.innerWidth < initialWidthRef.current - 160) {
        logViolation(
          'AI_ASSISTANT_OR_RESIZE',
          'Browser side panel (Ask Gemini) or split-screen detected.',
          true
        );
      } else if (
        window.visualViewport &&
        window.screen.width < 768 &&
        window.visualViewport.height < window.innerHeight * 0.72
      ) {
        logViolation(
          'AI_ASSISTANT_OR_RESIZE',
          'Mobile floating assistant or split-screen detected.',
          true
        );
      }
    };
    const onCopy = (e: ClipboardEvent) => {
      e.preventDefault();
      logViolation('COPY_ATTEMPT', 'Copy disabled.');
    };
    const onCut = (e: ClipboardEvent) => {
      e.preventDefault();
      logViolation('CUT_ATTEMPT', 'Cut disabled.');
    };
    const onPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      logViolation('PASTE_ATTEMPT', 'Paste disabled.');
    };
    const onSelectStart = (e: Event) => {
      e.preventDefault();
    };
    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      logViolation('RIGHT_CLICK', 'Context menu disabled.');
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
        logViolation('RELOAD_ATTEMPT', 'Reload shortcut blocked.', true);
        return;
      }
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
            void persistAnswer(questions[currentIdx].id, {
              selectedOptionId: targetOpt.id,
              visited: true,
            });
          }
        }
      }
    };
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      logViolation('NAVIGATION_ATTEMPT', 'Attempted to leave or reload exam.');
      e.preventDefault();
      e.returnValue = '';
    };
    window.history.pushState(null, '', window.location.href);
    const onPopState = () => {
      window.history.pushState(null, '', window.location.href);
      logViolation('NAVIGATION_ATTEMPT', 'Back navigation blocked.', true);
    };

    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onViewportResize);
    window.visualViewport?.addEventListener('resize', onViewportResize);
    document.addEventListener('copy', onCopy);
    document.addEventListener('cut', onCut);
    document.addEventListener('paste', onPaste);
    document.addEventListener('selectstart', onSelectStart);
    document.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('popstate', onPopState);

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', onViewportResize);
      window.visualViewport?.removeEventListener('resize', onViewportResize);
      document.removeEventListener('copy', onCopy);
      document.removeEventListener('cut', onCut);
      document.removeEventListener('paste', onPaste);
      document.removeEventListener('selectstart', onSelectStart);
      document.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('popstate', onPopState);
    };
  }, [logViolation, questions, currentIdx, persistAnswer]);

  const counts = useMemo(() => {
    let answered = 0;
    for (const q of questions) {
      if (answers[q.id]) answered++;
    }
    return {
      total: questions.length,
      answered,
      unanswered: questions.length - answered,
    };
  }, [questions, answers]);

  if (!participant) return null;

  if (isAutomationBlocked) {
    return (
      <div className="min-h-screen bg-[#F8F9FA] flex items-center justify-center p-4">
        <div className="max-w-lg w-full bg-white border border-[#DADCE0] rounded-2xl p-8 text-center space-y-4 shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-7 h-7 text-[#EA4335]" />
          </div>
          <h1 className="text-xl font-extrabold text-[#202124]">Automated Browser Blocked</h1>
          <p className="text-sm text-[#5F6368] leading-relaxed">
            Automated browsers or browser agents are not permitted in TechXmas 2026. Please open the portal in a standard browser session.
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="btn-spring px-5 py-2.5 rounded-xl bg-[#1A73E8] text-white text-sm font-bold cursor-pointer"
          >
            Return to Lobby
          </button>
        </div>
      </div>
    );
  }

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
                className="btn-spring px-4 py-2 rounded-xl bg-[#1A73E8] text-white text-sm font-bold cursor-pointer"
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
            description="The scheduled examination window has closed."
            action={
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn-spring px-4 py-2 rounded-xl bg-[#1A73E8] text-white text-sm font-bold cursor-pointer"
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
          <LoadingState message="Preparing your 30-question quiz..." />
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

  const handleSelectOption = (optionId: string) => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionId }));
    void persistAnswer(currentQuestion.id, { selectedOptionId: optionId, visited: true });
  };

  const handleClearResponse = () => {
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: null }));
    void persistAnswer(currentQuestion.id, { selectedOptionId: null, visited: true });
  };

  const handleNextQuestion = () => {
    recordCurrentQuestionTime(currentQuestion);
    if (currentIdx < questions.length - 1) {
      setCurrentIdx((idx) => idx + 1);
      setQuestionSecondsLeft(QUESTION_DURATION_SECONDS);
    } else {
      setSubmitModalOpen(true);
    }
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
      onReconnect={() =>
        void persistAnswer(currentQuestion.id, {
          selectedOptionId: answers[currentQuestion.id] ?? null,
          visited: true,
        })
      }
      timerNode={
        <CountdownTimer
          remainingSeconds={questionSecondsLeft}
          totalSeconds={QUESTION_DURATION_SECONDS}
        />
      }
      footerNode={
        <div className="max-w-2xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <SaveStatusBadge
              state={saveState}
              onRetry={() =>
                void persistAnswer(currentQuestion.id, {
                  selectedOptionId: answers[currentQuestion.id] ?? null,
                  visited: true,
                })
              }
            />
            <span className="text-[#5F6368] font-medium">
              Answered: <strong className="text-[#202124]">{counts.answered}</strong> / {questions.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isFullscreen && (
              <button
                type="button"
                onClick={requestFullscreen}
                className="h-10 px-3.5 rounded-xl border border-[#DADCE0] bg-[#F8F9FA] text-[#202124] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4" />
                <span className="hidden sm:inline">Fullscreen</span>
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                if (!e.isTrusted) {
                  logViolation('RESTRICTED_SHORTCUT', 'Untrusted submit click blocked.', true);
                  return;
                }
                setSubmitModalOpen(true);
              }}
              className="h-10 px-5 rounded-xl bg-[#EA4335] hover:bg-[#D92626] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Finish Quiz</span>
            </button>
          </div>
        </div>
      }
    >
      {/* Clean User Name + Team Name + Email Diagonal Stripes */}
      <ForensicWatermark
        userName={participant.fullName}
        teamName={participant.teamName}
        email={participant.email}
      />

      {/* 4-Color Google Progress Bar */}
      <div className="max-w-2xl mx-auto w-full h-1.5 rounded-full bg-[#E8EAED] overflow-hidden">
        <div
          className="h-full transition-all duration-300"
          style={{
            width: `${Math.round(((currentIdx + 1) / Math.max(1, questions.length)) * 100)}%`,
            background: 'linear-gradient(90deg, #4285F4, #EA4335, #FBBC05, #34A853)',
          }}
        />
      </div>

      {/* Centered Single-Question Sliding Container */}
      <div
        className={`max-w-2xl mx-auto w-full transition duration-200 relative z-10 ${
          screenLocked || !isFullscreen ? 'blur-[24px] pointer-events-none select-none opacity-40' : ''
        }`}
      >
        <div key={currentQuestion.id} className="space-y-4">
          <QuestionCard
            question={currentQuestion}
            totalQuestions={questions.length}
            selectedOptionId={answers[currentQuestion.id] ?? null}
            onSelectOption={handleSelectOption}
            onUntrustedAction={(action) =>
              logViolation('RESTRICTED_SHORTCUT', `${action}: Synthetic click blocked.`, true)
            }
          />

          <div className="bg-white/95 backdrop-blur-[1px] border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={(e) => {
                if (!e.isTrusted) {
                  logViolation('RESTRICTED_SHORTCUT', 'Untrusted clear click.', true);
                  return;
                }
                handleClearResponse();
              }}
              className="h-11 px-5 rounded-xl border-[1.5px] border-[#202124] shadow-[0_2px_0_#202124] bg-white hover:bg-[#F8F9FA] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-200 text-sm md:text-[15px] font-semibold text-[#202124] inline-flex items-center gap-2 cursor-pointer"
            >
              <Eraser className="w-4 h-4" />
              <span>Clear</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                if (!e.isTrusted) {
                  logViolation('RESTRICTED_SHORTCUT', 'Untrusted next click.', true);
                  return;
                }
                handleNextQuestion();
              }}
              className="h-11 px-5 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white text-sm md:text-[15px] font-semibold border-[1.5px] border-[#202124] shadow-[0_3px_0_#202124] hover:-translate-y-0.5 active:translate-y-0.5 transition-all duration-200 inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{currentIdx < questions.length - 1 ? 'Next Question' : 'Submit Quiz'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Silent Background Anti-Plagiarism Lock Modal */}
      {screenLocked && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4"
          role="alertdialog"
          aria-modal="true"
        >
          <div className="max-w-md w-full bg-white border border-[#DADCE0] rounded-2xl shadow-2xl overflow-hidden text-center">
            <div className="h-1.5 w-full bg-gradient-to-r from-[#4285F4] via-[#EA4335] via-[#FBBC05] to-[#34A853]" />
            <div className="p-6 sm:p-7 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6 text-[#EA4335]" />
              </div>
              <h2 className="text-lg font-extrabold text-[#202124]">
                Close the other tab or AI Assistant to avoid plagiarism
              </h2>
              <p className="text-xs sm:text-sm text-[#5F6368] leading-relaxed">
                Switching tabs, opening Ask Gemini / Gemini Live, or exiting fullscreen is logged.{' '}
                <strong className="text-[#EA4335]">Warning {Math.min(3, strikeCount)} of 3.</strong>
              </p>
              {resumeHint && <p className="text-xs font-bold text-[#EA4335]">{resumeHint}</p>}
              <button
                type="button"
                onClick={async (e) => {
                  if (!e.isTrusted) return;
                  if (!document.hasFocus() || document.visibilityState !== 'visible') {
                    setResumeHint('Please focus this exam tab before resuming.');
                    return;
                  }
                  if (
                    window.screen.width >= 768 &&
                    window.innerWidth < initialWidthRef.current - 120
                  ) {
                    setResumeHint('Please close the browser side panel or split-screen first.');
                    return;
                  }
                  try {
                    if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
                      await document.documentElement.requestFullscreen();
                    }
                  } catch {
                    // Continue if mobile browser restricts fullscreen
                  }
                  setResumeHint('');
                  setScreenLocked(false);
                }}
                className="btn-spring min-h-[46px] w-full py-3 px-5 rounded-xl bg-[#1A73E8] hover:bg-[#1557B0] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Maximize2 className="w-4 h-4 shrink-0" />
                <span>Resume Quiz in Fullscreen</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        open={submitModalOpen}
        title="Confirm Quiz Submission"
        description="Once submitted, your answers will be locked and cannot be modified."
        confirmLabel="Submit Final Answers"
        cancelLabel="Return to Quiz"
        variant="danger"
        onConfirm={() => void handleFinalize('COMPLETED')}
        onCancel={() => setSubmitModalOpen(false)}
      >
        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="p-3 rounded-xl bg-[#F8F9FA] border border-[#DADCE0]">
            <span className="text-[#5F6368] block">Questions</span>
            <span className="text-base font-extrabold text-[#202124]">{counts.total}</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
            <span className="text-emerald-800 block">Answered</span>
            <span className="text-base font-extrabold text-[#34A853]">{counts.answered}</span>
          </div>
          <div className="p-3 rounded-xl bg-red-50 border border-red-200">
            <span className="text-red-800 block">Unanswered</span>
            <span className="text-base font-extrabold text-[#EA4335]">{counts.unanswered}</span>
          </div>
        </div>
      </ConfirmModal>
    </ExamLayout>
  );
}
