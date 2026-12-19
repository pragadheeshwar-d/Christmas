import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import {
  AntiCheatEventType,
  AntiCheatLogEntry,
  ParticipantProfile,
  QuizLifecycleState,
  TeamMemberProgress,
  ToastMessage,
} from '../types/portal';
import { apiFetch, ApiError, DashboardApiResponse } from './api';

interface DemoSessionContextValue {
  participant: ParticipantProfile | null;
  authLoading: boolean;
  dashboard: DashboardApiResponse | null;
  dashboardLoading: boolean;
  dashboardError: string | null;
  quizState: QuizLifecycleState;
  teamProgress: TeamMemberProgress[];
  submittedAt: string | null;
  submissionReason: 'MANUAL' | 'AUTO_SUBMITTED' | null;
  isOffline: boolean;
  isSessionExpired: boolean;
  resultsPublished: boolean;
  teamCompletedSimulation: boolean;
  antiCheatLogs: AntiCheatLogEntry[];
  toasts: ToastMessage[];
  loginDemo: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  logoutDemo: () => Promise<void>;
  refreshDashboard: () => Promise<void>;
  setQuizState: (state: QuizLifecycleState) => void;
  markExamSubmitted: (reason: 'MANUAL' | 'AUTO_SUBMITTED') => void;
  setIsOffline: (offline: boolean) => void;
  setIsSessionExpired: (expired: boolean) => void;
  setResultsPublished: (pub: boolean) => void;
  setTeamCompletedSimulation: (completed: boolean) => void;
  recordAntiCheatEvent: (eventType: AntiCheatEventType, detail: string) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const DemoSessionContext = createContext<DemoSessionContextValue | null>(null);

export function DemoSessionProvider({ children }: { children: React.ReactNode }) {
  const [participant, setParticipant] = useState<ParticipantProfile | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dashboard, setDashboard] = useState<DashboardApiResponse | null>(null);
  const [dashboardLoading, setDashboardLoading] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<QuizLifecycleState>('NOT_STARTED');
  const [teamProgress, setTeamProgress] = useState<TeamMemberProgress[]>([]);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);
  const [submissionReason, setSubmissionReason] = useState<'MANUAL' | 'AUTO_SUBMITTED' | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [isSessionExpired, setIsSessionExpired] = useState(false);
  const [resultsPublished, setResultsPublished] = useState(false);
  const [teamCompletedSimulation, setTeamCompletedSimulation] = useState(false);
  const [antiCheatLogs, setAntiCheatLogs] = useState<AntiCheatLogEntry[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshDashboard = useCallback(async () => {
    setDashboardLoading(true);
    setDashboardError(null);
    try {
      const data = await apiFetch<DashboardApiResponse>('/api/participant/dashboard');
      setDashboard(data);
      setTeamProgress(data.team.members);
      setResultsPublished(Boolean(data.quiz?.resultsPublished));
      if (data.quiz) {
        setQuizState(data.quiz.availability);
        if (data.quiz.attempt?.submittedAt) {
          setSubmittedAt(data.quiz.attempt.submittedAt);
        }
      }
      setIsOffline(false);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setIsSessionExpired(true);
      } else {
        setDashboardError(err instanceof Error ? err.message : 'Unable to load dashboard');
      }
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  // Hydrate existing HTTP-only cookie session on mount
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiFetch<{
          authenticated: boolean;
          participant: {
            id: string;
            memberId: string;
            fullName: string;
            email: string;
            teamId: string;
            teamCode: string;
            teamName: string;
            memberPosition: 1 | 2 | 3;
          };
        }>('/api/participant/auth/me');
        if (!active) return;
        setParticipant({
          id: res.participant.memberId,
          fullName: res.participant.fullName,
          email: res.participant.email,
          teamId: res.participant.teamCode,
          teamName: res.participant.teamName,
          memberPosition: res.participant.memberPosition,
        });
        await refreshDashboard();
      } catch {
        if (active) setParticipant(null);
      } finally {
        if (active) setAuthLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [refreshDashboard]);

  const loginDemo = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await apiFetch<{
          success: boolean;
          authenticated: boolean;
          participant: {
            id: string;
            memberId: string;
            fullName: string;
            email: string;
            memberPosition: 1 | 2 | 3;
          };
          team: { id: string; teamCode: string; name: string };
        }>('/api/participant/auth/login', {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });
        setIsSessionExpired(false);
        setParticipant({
          id: res.participant.memberId,
          fullName: res.participant.fullName,
          email: res.participant.email,
          teamId: res.team.teamCode,
          teamName: res.team.name,
          memberPosition: res.participant.memberPosition,
        });
        await refreshDashboard();
        return { ok: true };
      } catch (err) {
        return {
          ok: false,
          error: err instanceof Error ? err.message : 'Authentication failed',
        };
      }
    },
    [refreshDashboard]
  );

  const logoutDemo = useCallback(async () => {
    try {
      await apiFetch('/api/participant/auth/logout', { method: 'POST' });
    } catch {
      // Clear local state regardless
    }
    setParticipant(null);
    setDashboard(null);
    setIsSessionExpired(false);
  }, []);

  const markExamSubmitted = useCallback(
    (reason: 'MANUAL' | 'AUTO_SUBMITTED') => {
      setQuizState('COMPLETED');
      setSubmittedAt(new Date().toISOString());
      setSubmissionReason(reason);
      setTeamProgress((prev) =>
        prev.map((m) =>
          participant && m.memberPosition === participant.memberPosition
            ? { ...m, quizStatus: 'SUBMITTED', submissionStatus: 'SUBMITTED' }
            : m
        )
      );
    },
    [participant]
  );

  const recordAntiCheatEvent = useCallback((eventType: AntiCheatEventType, detail: string) => {
    setAntiCheatLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        eventType,
        timestamp: new Date().toLocaleTimeString(),
        detail,
      },
      ...prev,
    ]);
  }, []);

  const value = useMemo<DemoSessionContextValue>(
    () => ({
      participant,
      authLoading,
      dashboard,
      dashboardLoading,
      dashboardError,
      quizState,
      teamProgress,
      submittedAt,
      submissionReason,
      isOffline,
      isSessionExpired,
      resultsPublished,
      teamCompletedSimulation,
      antiCheatLogs,
      toasts,
      loginDemo,
      logoutDemo,
      refreshDashboard,
      setQuizState,
      markExamSubmitted,
      setIsOffline,
      setIsSessionExpired,
      setResultsPublished,
      setTeamCompletedSimulation,
      recordAntiCheatEvent,
      pushToast,
      dismissToast,
    }),
    [
      participant,
      authLoading,
      dashboard,
      dashboardLoading,
      dashboardError,
      quizState,
      teamProgress,
      submittedAt,
      submissionReason,
      isOffline,
      isSessionExpired,
      resultsPublished,
      teamCompletedSimulation,
      antiCheatLogs,
      toasts,
      loginDemo,
      logoutDemo,
      refreshDashboard,
      markExamSubmitted,
      recordAntiCheatEvent,
      pushToast,
      dismissToast,
    ]
  );

  return <DemoSessionContext.Provider value={value}>{children}</DemoSessionContext.Provider>;
}

export function useDemoSession() {
  const ctx = useContext(DemoSessionContext);
  if (!ctx) throw new Error('useDemoSession must be used inside DemoSessionProvider');
  return ctx;
}
