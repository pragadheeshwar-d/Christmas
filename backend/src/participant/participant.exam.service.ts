import crypto from 'node:crypto';
import { Prisma } from '@prisma/client';
import { prisma } from '../database/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { AuthenticatedParticipant } from './participant.types.js';
import { computeExamAvailability } from './participant.dashboard.service.js';

interface QuestionOrderEntry {
  questionId: string;
  optionIds: string[];
}

type CachedExamQuestion = {
  id: string;
  options: { id: string }[];
};

const EXAM_QUESTION_CACHE_TTL_MS = 30_000;
const EXAM_QUESTION_CACHE_MAX_ENTRIES = 50;
const examQuestionCache = new Map<string, { expiresAt: number; questions: CachedExamQuestion[] }>();
const inflightQuestionLoads = new Map<string, Promise<CachedExamQuestion[]>>();

export function invalidateExamQuestionCache(examId?: string): void {
  if (examId) {
    examQuestionCache.delete(examId);
    inflightQuestionLoads.delete(examId);
    return;
  }
  examQuestionCache.clear();
  inflightQuestionLoads.clear();
}

async function getCachedExamQuestions(examId: string): Promise<CachedExamQuestion[]> {
  const now = Date.now();
  const cached = examQuestionCache.get(examId);
  if (cached && cached.expiresAt > now) {
    return cached.questions;
  }
  if (cached) {
    examQuestionCache.delete(examId);
  }

  const inflight = inflightQuestionLoads.get(examId);
  if (inflight) {
    return inflight;
  }

  const loadPromise = prisma.question
    .findMany({
      where: { examId, isActive: true, isTieBreak: false },
      select: {
        id: true,
        options: { select: { id: true } },
      },
    })
    .then((questions) => {
      if (examQuestionCache.size >= EXAM_QUESTION_CACHE_MAX_ENTRIES) {
        const oldestKey = examQuestionCache.keys().next().value;
        if (oldestKey !== undefined) {
          examQuestionCache.delete(oldestKey);
        }
      }
      examQuestionCache.set(examId, {
        expiresAt: Date.now() + EXAM_QUESTION_CACHE_TTL_MS,
        questions,
      });
      return questions;
    })
    .finally(() => {
      inflightQuestionLoads.delete(examId);
    });

  inflightQuestionLoads.set(examId, loadPromise);
  return loadPromise;
}

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getRemainingSeconds(expiresAt: Date, nowMs = Date.now()): number {
  return Math.max(0, Math.floor((expiresAt.getTime() - nowMs) / 1000));
}

async function autoExpireAttemptIfNeeded<
  T extends { id: string; status: string; expiresAt: Date },
>(attempt: T): Promise<T> {
  if (attempt.status === 'IN_PROGRESS' && Date.now() > attempt.expiresAt.getTime()) {
    const updated = await prisma.participantAttempt.update({
      where: { id: attempt.id },
      data: {
        status: 'AUTO_SUBMITTED',
        submittedAt: attempt.expiresAt,
        submissionReason: 'AUTO_SUBMITTED',
      },
    });
    return { ...attempt, ...updated };
  }
  return attempt;
}

export async function startParticipantExam(
  participant: AuthenticatedParticipant,
  examId: string
) {
  const [team, exam] = await Promise.all([
    prisma.team.findUnique({
      where: { id: participant.teamId },
      select: { id: true, status: true },
    }),
    prisma.exam.findUnique({
      where: { id: examId },
      select: {
        id: true,
        title: true,
        durationMinutes: true,
        status: true,
        scheduledStartAt: true,
        scheduledEndAt: true,
      },
    }),
  ]);

  if (!team || team.status !== 'APPROVED') {
    throw new AppError(403, 'Your team is not approved for examination access');
  }
  if (!exam) {
    throw new AppError(404, 'Examination not found');
  }

  const existing = await prisma.participantAttempt.findUnique({
    where: { examId_memberId: { examId: exam.id, memberId: participant.memberId } },
  });

  if (existing) {
    const checked = await autoExpireAttemptIfNeeded(existing);
    if (checked.status !== 'IN_PROGRESS') {
      throw new AppError(409, 'You have already submitted or expired this examination attempt');
    }
    return {
      attempt: {
        id: checked.id,
        examId: checked.examId,
        status: checked.status,
        startedAt: checked.startedAt,
        expiresAt: checked.expiresAt,
        serverTime: new Date().toISOString(),
        remainingSeconds: getRemainingSeconds(checked.expiresAt),
      },
    };
  }

  const availability = computeExamAvailability(exam, null);
  if (!availability.canStart) {
    throw new AppError(403, availability.reason);
  }

  const questions = await getCachedExamQuestions(exam.id);

  if (questions.length === 0) {
    throw new AppError(400, 'No active questions configured for this examination');
  }

  const orderPayload: QuestionOrderEntry[] = shuffleArray(questions).map((q) => ({
    questionId: q.id,
    optionIds: shuffleArray(q.options.map((o) => o.id)),
  }));

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + exam.durationMinutes * 60_000);

  try {
    const created = await prisma.participantAttempt.create({
      data: {
        examId: exam.id,
        teamId: participant.teamId,
        memberId: participant.memberId,
        status: 'IN_PROGRESS',
        startedAt,
        expiresAt,
        lastHeartbeatAt: startedAt,
        questionOrderJson: JSON.stringify(orderPayload),
      },
    });

    return {
      attempt: {
        id: created.id,
        examId: created.examId,
        status: created.status,
        startedAt: created.startedAt,
        expiresAt: created.expiresAt,
        serverTime: new Date().toISOString(),
        remainingSeconds: getRemainingSeconds(created.expiresAt),
      },
    };
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      const raceAttempt = await prisma.participantAttempt.findUnique({
        where: { examId_memberId: { examId: exam.id, memberId: participant.memberId } },
      });
      if (raceAttempt && raceAttempt.status === 'IN_PROGRESS') {
        return {
          attempt: {
            id: raceAttempt.id,
            examId: raceAttempt.examId,
            status: raceAttempt.status,
            startedAt: raceAttempt.startedAt,
            expiresAt: raceAttempt.expiresAt,
            serverTime: new Date().toISOString(),
            remainingSeconds: getRemainingSeconds(raceAttempt.expiresAt),
          },
        };
      }
      throw new AppError(409, 'Attempt already exists');
    }
    throw err;
  }
}

export async function getParticipantAttempt(
  participant: AuthenticatedParticipant,
  attemptId: string
) {
  const attempt = await prisma.participantAttempt.findUnique({
    where: { id: attemptId },
    include: {
      exam: { select: { id: true, title: true } },
      responses: true,
    },
  });

  if (!attempt) {
    throw new AppError(404, 'Attempt not found');
  }
  if (attempt.memberId !== participant.memberId) {
    throw new AppError(403, 'You are not authorized to access this attempt');
  }

  const checked = await autoExpireAttemptIfNeeded(attempt);
  const orderEntries: QuestionOrderEntry[] = JSON.parse(attempt.questionOrderJson);
  const questionIds = orderEntries.map((e) => e.questionId);

  const dbQuestions = await prisma.question.findMany({
    where: { id: { in: questionIds } },
    select: {
      id: true,
      prompt: true,
      codeSnippet: true,
      marks: true,
      section: { select: { id: true, name: true, slug: true } },
      options: { select: { id: true, label: true } },
    },
  });

  const qMap = new Map(dbQuestions.map((q) => [q.id, q]));
  const respMap = new Map(attempt.responses.map((r) => [r.questionId, r]));

  const questions = orderEntries
    .map((entry, idx) => {
      const q = qMap.get(entry.questionId);
      if (!q) return null;
      const optMap = new Map(q.options.map((o) => [o.id, o]));
      const orderedOptions = entry.optionIds
        .map((oid) => optMap.get(oid))
        .filter((o): o is { id: string; label: string } => Boolean(o))
        .map((o) => ({ id: o.id, label: o.label }));
      const saved = respMap.get(q.id);
      return {
        questionId: q.id,
        orderIndex: idx,
        prompt: q.prompt,
        codeSnippet: q.codeSnippet,
        marks: q.marks,
        section: q.section,
        options: orderedOptions,
        selectedOptionId: saved?.selectedOptionId ?? null,
        markedForReview: saved?.markedForReview ?? false,
        visited: saved?.visited ?? idx === 0,
      };
    })
    .filter((q): q is NonNullable<typeof q> => Boolean(q));

  const now = new Date();
  return {
    attempt: {
      id: checked.id,
      examId: attempt.exam.id,
      examTitle: attempt.exam.title,
      status: checked.status,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      serverTime: now.toISOString(),
      remainingSeconds: checked.status === 'IN_PROGRESS' ? getRemainingSeconds(attempt.expiresAt, now.getTime()) : 0,
      submittedAt: checked.submittedAt ?? null,
      submissionReason: checked.submissionReason ?? null,
    },
    questions,
  };
}

export async function saveParticipantAnswer(
  participant: AuthenticatedParticipant,
  attemptId: string,
  questionId: string,
  input: { selectedOptionId?: string | null; markedForReview?: boolean; visited?: boolean }
) {
  const attempt = await prisma.participantAttempt.findUnique({
    where: { id: attemptId },
  });

  if (!attempt) {
    throw new AppError(404, 'Attempt not found');
  }
  if (attempt.memberId !== participant.memberId) {
    throw new AppError(403, 'You are not authorized to modify this attempt');
  }

  const checked = await autoExpireAttemptIfNeeded(attempt);
  if (checked.status !== 'IN_PROGRESS') {
    throw new AppError(409, 'Examination attempt is locked; answers can no longer be modified');
  }

  const orderEntries: QuestionOrderEntry[] = JSON.parse(attempt.questionOrderJson);
  const questionEntry = orderEntries.find((e) => e.questionId === questionId);
  if (!questionEntry) {
    throw new AppError(400, 'Question does not belong to this examination attempt');
  }

  if (input.selectedOptionId !== undefined && input.selectedOptionId !== null) {
    if (!questionEntry.optionIds.includes(input.selectedOptionId)) {
      throw new AppError(400, 'Selected option does not belong to this question');
    }
  }

  const saved = await prisma.participantResponse.upsert({
    where: { attemptId_questionId: { attemptId: attempt.id, questionId } },
    update: {
      ...(input.selectedOptionId !== undefined ? { selectedOptionId: input.selectedOptionId } : {}),
      ...(input.markedForReview !== undefined ? { markedForReview: input.markedForReview } : {}),
      ...(input.visited !== undefined ? { visited: input.visited } : { visited: true }),
    },
    create: {
      attemptId: attempt.id,
      questionId,
      selectedOptionId: input.selectedOptionId ?? null,
      markedForReview: input.markedForReview ?? false,
      visited: input.visited ?? true,
    },
  });

  return {
    saved: true,
    response: {
      questionId: saved.questionId,
      selectedOptionId: saved.selectedOptionId,
      markedForReview: saved.markedForReview,
      visited: saved.visited,
      updatedAt: saved.updatedAt,
    },
  };
}

export async function heartbeatParticipantAttempt(
  participant: AuthenticatedParticipant,
  attemptId: string
) {
  const attempt = await prisma.participantAttempt.findUnique({
    where: { id: attemptId },
  });

  if (!attempt) {
    throw new AppError(404, 'Attempt not found');
  }
  if (attempt.memberId !== participant.memberId) {
    throw new AppError(403, 'You are not authorized to access this attempt');
  }

  const checked = await autoExpireAttemptIfNeeded(attempt);
  const now = new Date();

  if (checked.status === 'IN_PROGRESS') {
    await prisma.participantAttempt.update({
      where: { id: attempt.id },
      data: { lastHeartbeatAt: now },
    });
  }

  return {
    status: checked.status,
    serverTime: now.toISOString(),
    expiresAt: attempt.expiresAt,
    remainingSeconds: checked.status === 'IN_PROGRESS' ? getRemainingSeconds(attempt.expiresAt, now.getTime()) : 0,
  };
}

export async function submitParticipantAttempt(
  participant: AuthenticatedParticipant,
  attemptId: string,
  reasonOrInput:
    | 'MANUAL'
    | 'AUTO_SUBMITTED'
    | 'COMPLETED'
    | 'TIME_EXPIRED'
    | 'AUTO_SUBMITTED_3_STRIKES'
    | {
        reason?: 'MANUAL' | 'AUTO_SUBMITTED' | 'COMPLETED' | 'TIME_EXPIRED' | 'AUTO_SUBMITTED_3_STRIKES';
        totalTimeTakenSeconds?: number;
        strikesCount?: number;
        questionTimes?: Array<{
          questionNumber: number;
          questionId: string;
          timeTakenSeconds: number;
        }>;
        violations?: Array<{
          type: string;
          questionNumber?: number;
          timestamp?: string;
          details?: string;
        }>;
      } = 'MANUAL'
) {
  const input = typeof reasonOrInput === 'string' ? { reason: reasonOrInput } : reasonOrInput;
  const reason = input.reason ?? 'MANUAL';
  const attempt = await prisma.participantAttempt.findUnique({
    where: { id: attemptId },
  });

  if (!attempt) {
    throw new AppError(404, 'Attempt not found');
  }
  if (attempt.memberId !== participant.memberId) {
    throw new AppError(403, 'You are not authorized to submit this attempt');
  }

  if (attempt.status !== 'IN_PROGRESS') {
    const elapsedSec = attempt.submittedAt
      ? Math.max(0, Math.round((attempt.submittedAt.getTime() - attempt.startedAt.getTime()) / 1000))
      : 0;
    return {
      submitted: true,
      attempt: {
        id: attempt.id,
        status: attempt.status,
        startedAt: attempt.startedAt,
        submittedAt: attempt.submittedAt,
        totalTimeTakenSeconds: elapsedSec,
        submissionReason: attempt.submissionReason,
      },
    };
  }

  const now = new Date();
  const effectiveReason = now > attempt.expiresAt && reason === 'MANUAL' ? 'TIME_EXPIRED' : reason;
  const nextStatus =
    effectiveReason === 'AUTO_SUBMITTED' ||
    effectiveReason === 'TIME_EXPIRED' ||
    effectiveReason === 'AUTO_SUBMITTED_3_STRIKES'
      ? 'AUTO_SUBMITTED'
      : 'SUBMITTED';

  const updated = await prisma.participantAttempt.update({
    where: { id: attempt.id },
    data: {
      status: nextStatus,
      submittedAt: now,
      submissionReason: effectiveReason,
    },
  });

  const serverElapsedSec = Math.max(
    0,
    Math.round((now.getTime() - attempt.startedAt.getTime()) / 1000)
  );
  const effectiveElapsedSec = input.totalTimeTakenSeconds ?? serverElapsedSec;

  if (input.questionTimes && input.questionTimes.length > 0) {
    await prisma.antiCheatEvent.create({
      data: {
        attemptId: attempt.id,
        memberId: participant.memberId,
        teamId: participant.teamId,
        examId: attempt.examId,
        eventType: 'QUESTION_TIMING_SUMMARY',
        metadata: {
          questionTimes: input.questionTimes,
          individualTotalTimeSeconds: effectiveElapsedSec,
        } as object,
      },
    });
  }

  return {
    submitted: true,
    attempt: {
      id: updated.id,
      status: updated.status,
      startedAt: updated.startedAt,
      submittedAt: updated.submittedAt,
      totalTimeTakenSeconds: effectiveElapsedSec,
      submissionReason: updated.submissionReason,
    },
  };
}

export async function recordParticipantAntiCheatEvent(
  participant: AuthenticatedParticipant,
  input: { attemptId: string; eventType: string; metadata?: Record<string, unknown> }
) {
  const attempt = await prisma.participantAttempt.findUnique({
    where: { id: input.attemptId },
    select: { id: true, memberId: true, teamId: true, examId: true },
  });

  if (!attempt) {
    throw new AppError(404, 'Attempt not found');
  }
  if (attempt.memberId !== participant.memberId) {
    throw new AppError(403, 'You are not authorized to log events for this attempt');
  }

  const created = await prisma.antiCheatEvent.create({
    data: {
      attemptId: attempt.id,
      memberId: participant.memberId,
      teamId: participant.teamId,
      examId: attempt.examId,
      eventType: input.eventType,
      metadata: (input.metadata ?? {}) as object,
    },
  });

  return {
    recorded: true,
    eventId: created.id,
    createdAt: created.createdAt,
  };
}
