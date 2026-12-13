import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../database/prisma.js';
import { requireAuth, requireParticipant } from '../middleware/auth.js';

export const tiebreakRouter = Router();

tiebreakRouter.use(requireAuth, requireParticipant);

async function evaluateTieBreak(sessionId: string) {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.tieBreakResult.findUnique({ where: { tieBreakSessionId: sessionId } });
    if (existing) return existing;

    const session = await tx.tieBreakSession.findUnique({
      where: { id: sessionId },
      include: { answers: true },
    });
    if (!session) throw new Error('Tie-break session not found');

    const tbQuestions = await tx.question.findMany({
      where: { examId: session.examId, isTieBreak: true },
      include: { options: true },
    });

    let score = 0;
    const answerMap = new Map(session.answers.map((a) => [a.questionId, a.selectedOptionId]));
    for (const q of tbQuestions) {
      const selected = answerMap.get(q.id);
      if (selected && q.options.some((o) => o.id === selected && o.isCorrect)) {
        score += q.marks;
      }
    }

    await tx.tieBreakSession.update({
      where: { id: session.id },
      data: { status: 'SUBMITTED', submittedAt: new Date() },
    });

    return tx.tieBreakResult.create({
      data: {
        tieBreakSessionId: session.id,
        score,
        maxScore: tbQuestions.reduce((sum, q) => sum + q.marks, 0) || 2,
      },
    });
  });
}

tiebreakRouter.get('/session', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const session = await prisma.tieBreakSession.findFirst({
      where: { teamId },
      include: { tieBreakExam: true, answers: true },
    });
    if (!session || session.tieBreakExam?.status !== 'LIVE') {
      res.status(404).json({ error: 'No active tie-break session for your team' });
      return;
    }

    const remainingSeconds = Math.max(0, Math.floor((session.expiresAt.getTime() - Date.now()) / 1000));
    if (session.status === 'IN_PROGRESS' && remainingSeconds <= 0) {
      await evaluateTieBreak(session.id);
    }

    const questions = await prisma.question.findMany({
      where: { examId: session.examId, isTieBreak: true },
      select: {
        id: true,
        prompt: true,
        marks: true,
        options: { select: { id: true, label: true } },
      },
    });

    res.json({ session, remainingSeconds, questions });
  } catch (err) {
    next(err);
  }
});

const tbAnswerSchema = z.object({
  questionId: z.string().min(1),
  selectedOptionId: z.string().min(1),
});

tiebreakRouter.post('/answers', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const body = tbAnswerSchema.parse(req.body);
    const session = await prisma.tieBreakSession.findFirst({ where: { teamId } });
    if (!session || session.status !== 'IN_PROGRESS') {
      res.status(409).json({ error: 'Tie-break session is not active' });
      return;
    }

    const answer = await prisma.tieBreakAnswer.upsert({
      where: {
        tieBreakSessionId_questionId: {
          tieBreakSessionId: session.id,
          questionId: body.questionId,
        },
      },
      update: { selectedOptionId: body.selectedOptionId },
      create: {
        tieBreakSessionId: session.id,
        questionId: body.questionId,
        selectedOptionId: body.selectedOptionId,
      },
    });

    res.json({ saved: true, answer });
  } catch (err) {
    next(err);
  }
});

tiebreakRouter.post('/submit', async (req, res, next) => {
  try {
    const teamId = req.user!.teamId!;
    const session = await prisma.tieBreakSession.findFirst({ where: { teamId } });
    if (!session) {
      res.status(404).json({ error: 'Tie-break session not found' });
      return;
    }
    const result = await evaluateTieBreak(session.id);
    res.json({ submitted: true, result });
  } catch (err) {
    next(err);
  }
});
