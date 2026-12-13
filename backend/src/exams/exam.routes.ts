import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../database/prisma.js';
import { requireAuth, requireParticipant } from '../middleware/auth.js';
import { evaluateAndSubmitSession } from '../scoring/scoring.service.js';

export const examRouter = Router();

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getRemainingSeconds(expiresAt: Date): number {
  return Math.max(0, Math.floor((expiresAt.getTime() - Date.now()) / 1000));
}

examRouter.use(requireAuth, requireParticipant);

examRouter.get('/instructions', async (_req, res, next) => {
  try {
    const exam = await prisma.exam.findFirst({
      orderBy: { createdAt: 'desc' },
      include: {
        sections: { orderBy: { orderIndex: 'asc' } },
      },
    });

    if (!exam) {
      res.status(404).json({ error: 'No examination configured' });
      return;
    }

    res.json({
      exam: {
        id: exam.id,
        title: exam.title,
        description: exam.description,
        durationMinutes: exam.durationMinutes,
        totalMarks: exam.totalMarks,
        negativeMarkingEnabled: exam.negativeMarkingEnabled,
        status: exam.status,
        sections: exam.sections,
      },
    });
  } catch (err) {
    next(err);
  }
});

examRouter.post('/start', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const exam = await prisma.exam.findFirst({
      where: { status: 'LIVE' },
      orderBy: { createdAt: 'desc' },
    });

    if (!exam) {
      res.status(403).json({ error: 'Examination is not currently live' });
      return;
    }

    const existingSession = await prisma.examSession.findUnique({
      where: { examId_teamId: { examId: exam.id, teamId } },
    });

    if (existingSession) {
      if (existingSession.status === 'SUBMITTED') {
        res.status(409).json({ error: 'Your team has already submitted this examination' });
        return;
      }

      const remainingSeconds = getRemainingSeconds(existingSession.expiresAt);
      if (remainingSeconds <= 0) {
        await evaluateAndSubmitSession(existingSession.id, true);
        res.status(409).json({ error: 'Your examination time has expired and was auto-submitted' });
        return;
      }

      await prisma.activityLog.create({
        data: {
          teamId,
          sessionId: existingSession.id,
          eventType: 'SESSION_RESUMED',
          metadata: { userAgent: req.headers['user-agent'] ?? 'unknown' },
        },
      });

      res.json({
        session: {
          id: existingSession.id,
          status: existingSession.status,
          startedAt: existingSession.startedAt,
          expiresAt: existingSession.expiresAt,
          remainingSeconds,
        },
      });
      return;
    }

    const questions = await prisma.question.findMany({
      where: { examId: exam.id, isTieBreak: false },
      include: { options: { select: { id: true } } },
    });

    const shuffledQuestions = shuffleArray(questions);
    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + exam.durationMinutes * 60 * 1000);
    const sessionToken = crypto.randomBytes(24).toString('hex');

    const session = await prisma.$transaction(async (tx) => {
      const created = await tx.examSession.create({
        data: {
          examId: exam.id,
          teamId,
          sessionToken,
          status: 'IN_PROGRESS',
          startedAt,
          expiresAt,
          lastHeartbeatAt: startedAt,
        },
      });

      await tx.sessionQuestion.createMany({
        data: shuffledQuestions.map((q, idx) => ({
          sessionId: created.id,
          questionId: q.id,
          orderIndex: idx,
          optionOrderJson: JSON.stringify(shuffleArray(q.options.map((o) => o.id))),
        })),
      });

      return created;
    });

    res.status(201).json({
      session: {
        id: session.id,
        status: session.status,
        startedAt: session.startedAt,
        expiresAt: session.expiresAt,
        remainingSeconds: getRemainingSeconds(session.expiresAt),
      },
    });
  } catch (err) {
    next(err);
  }
});

examRouter.get('/session', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const session = await prisma.examSession.findFirst({
      where: { teamId },
      orderBy: { startedAt: 'desc' },
    });

    if (!session) {
      res.status(404).json({ error: 'No exam session found' });
      return;
    }

    const remainingSeconds = getRemainingSeconds(session.expiresAt);
    if (session.status === 'IN_PROGRESS' && remainingSeconds <= 0) {
      await evaluateAndSubmitSession(session.id, true);
      res.json({
        session: {
          id: session.id,
          status: 'SUBMITTED',
          startedAt: session.startedAt,
          expiresAt: session.expiresAt,
          remainingSeconds: 0,
        },
      });
      return;
    }

    res.json({
      session: {
        id: session.id,
        status: session.status,
        startedAt: session.startedAt,
        expiresAt: session.expiresAt,
        remainingSeconds: session.status === 'SUBMITTED' ? 0 : remainingSeconds,
      },
    });
  } catch (err) {
    next(err);
  }
});

examRouter.get('/questions', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const session = await prisma.examSession.findFirst({
      where: { teamId },
      orderBy: { startedAt: 'desc' },
      include: {
        sessionQuestions: {
          orderBy: { orderIndex: 'asc' },
          include: {
            question: {
              select: {
                id: true,
                prompt: true,
                codeSnippet: true,
                marks: true,
                section: { select: { id: true, name: true, slug: true } },
                options: { select: { id: true, label: true } },
              },
            },
          },
        },
        answers: true,
      },
    });

    if (!session) {
      res.status(404).json({ error: 'No active exam session found' });
      return;
    }

    const answerMap = new Map(session.answers.map((a) => [a.questionId, a]));

    const questions = session.sessionQuestions.map((sq) => {
      const optionOrder: string[] = JSON.parse(sq.optionOrderJson);
      const optionById = new Map(sq.question.options.map((o) => [o.id, o]));
      const orderedOptions = optionOrder
        .map((id) => optionById.get(id))
        .filter((o): o is { id: string; label: string } => Boolean(o));

      const saved = answerMap.get(sq.questionId);
      return {
        questionId: sq.questionId,
        orderIndex: sq.orderIndex,
        prompt: sq.question.prompt,
        codeSnippet: sq.question.codeSnippet,
        marks: sq.question.marks,
        section: sq.question.section,
        options: orderedOptions,
        selectedOptionId: saved?.selectedOptionId ?? null,
        markedForReview: saved?.markedForReview ?? sq.markedForReview,
      };
    });

    res.json({
      sessionId: session.id,
      status: session.status,
      remainingSeconds: session.status === 'SUBMITTED' ? 0 : getRemainingSeconds(session.expiresAt),
      questions,
    });
  } catch (err) {
    next(err);
  }
});

const answerSchema = z.object({
  questionId: z.string().min(1),
  selectedOptionId: z.string().min(1).nullable().optional(),
  markedForReview: z.boolean().optional(),
});

examRouter.post('/answers', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const body = answerSchema.parse(req.body);

    const session = await prisma.examSession.findFirst({
      where: { teamId },
      orderBy: { startedAt: 'desc' },
    });

    if (!session) {
      res.status(404).json({ error: 'No exam session found' });
      return;
    }

    if (session.status !== 'IN_PROGRESS') {
      res.status(409).json({ error: 'Exam already submitted; answers are locked' });
      return;
    }

    if (getRemainingSeconds(session.expiresAt) <= 0) {
      await evaluateAndSubmitSession(session.id, true);
      res.status(409).json({ error: 'Exam time expired; auto-submitted' });
      return;
    }

    const answer = await prisma.answer.upsert({
      where: {
        sessionId_questionId: {
          sessionId: session.id,
          questionId: body.questionId,
        },
      },
      update: {
        ...(body.selectedOptionId !== undefined ? { selectedOptionId: body.selectedOptionId } : {}),
        ...(body.markedForReview !== undefined ? { markedForReview: body.markedForReview } : {}),
      },
      create: {
        sessionId: session.id,
        questionId: body.questionId,
        selectedOptionId: body.selectedOptionId ?? null,
        markedForReview: body.markedForReview ?? false,
      },
    });

    res.json({
      saved: true,
      answer: {
        questionId: answer.questionId,
        selectedOptionId: answer.selectedOptionId,
        markedForReview: answer.markedForReview,
        updatedAt: answer.updatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

examRouter.post('/heartbeat', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const session = await prisma.examSession.findFirst({
      where: { teamId },
      orderBy: { startedAt: 'desc' },
    });

    if (!session) {
      res.status(404).json({ error: 'No exam session found' });
      return;
    }

    const remainingSeconds = getRemainingSeconds(session.expiresAt);
    if (session.status === 'IN_PROGRESS' && remainingSeconds <= 0) {
      await evaluateAndSubmitSession(session.id, true);
      res.json({ status: 'SUBMITTED', remainingSeconds: 0, autoSubmitted: true });
      return;
    }

    await prisma.examSession.update({
      where: { id: session.id },
      data: { lastHeartbeatAt: new Date(), isDisconnected: false },
    });

    res.json({
      status: session.status,
      remainingSeconds: session.status === 'SUBMITTED' ? 0 : remainingSeconds,
    });
  } catch (err) {
    next(err);
  }
});

const activitySchema = z.object({
  eventType: z.enum([
    'TAB_HIDDEN',
    'WINDOW_BLUR',
    'FULLSCREEN_EXIT',
    'COPY_ATTEMPT',
    'PASTE_ATTEMPT',
    'CONTEXT_MENU',
    'UNEXPECTED_NAVIGATION',
    'CONNECTION_LOST',
    'CONNECTION_RESTORED',
  ]),
  metadata: z.record(z.unknown()).optional(),
});

examRouter.post('/activity', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const { eventType, metadata } = activitySchema.parse(req.body);

    const session = await prisma.examSession.findFirst({
      where: { teamId },
      orderBy: { startedAt: 'desc' },
    });

    await prisma.$transaction(async (tx) => {
      await tx.activityLog.create({
        data: {
          teamId,
          sessionId: session?.id ?? null,
          eventType,
          metadata: (metadata ?? {}) as object,
        },
      });

      if (session) {
        await tx.examSession.update({
          where: { id: session.id },
          data: { activityCount: { increment: 1 } },
        });
      }
    });

    res.status(201).json({ recorded: true });
  } catch (err) {
    next(err);
  }
});

examRouter.post('/submit', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const session = await prisma.examSession.findFirst({
      where: { teamId },
      orderBy: { startedAt: 'desc' },
    });

    if (!session) {
      res.status(404).json({ error: 'No exam session found' });
      return;
    }

    const submission = await evaluateAndSubmitSession(session.id, false);
    res.json({
      submitted: true,
      submission: {
        id: submission.id,
        submittedAt: submission.submittedAt,
        autoSubmitted: submission.autoSubmitted,
      },
    });
  } catch (err) {
    next(err);
  }
});

examRouter.get('/submission', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const submission = await prisma.submission.findFirst({
      where: { teamId },
      orderBy: { submittedAt: 'desc' },
      include: {
        team: { select: { name: true, teamCode: true } },
        exam: { select: { title: true } },
      },
    });

    if (!submission) {
      res.status(404).json({ error: 'No submission found' });
      return;
    }

    res.json({
      submission: {
        id: submission.id,
        examTitle: submission.exam.title,
        teamName: submission.team.name,
        teamCode: submission.team.teamCode,
        submittedAt: submission.submittedAt,
        autoSubmitted: submission.autoSubmitted,
      },
    });
  } catch (err) {
    next(err);
  }
});
