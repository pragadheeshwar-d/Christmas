import { Router } from 'express';
import { prisma } from '../database/prisma.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  aggregateTeamQuizResult,
  evaluateParticipantAttempt,
  recalculateTeamRankings,
} from './participant.scoring.service.js';

export const participantAdminRouter = Router();

participantAdminRouter.use(requireAuth, requireAdmin);

async function auditAdminAction(
  adminId: string,
  action: string,
  targetId: string,
  details?: object
) {
  await prisma.adminAuditLog.create({
    data: {
      adminId,
      action,
      targetId,
      details: details ?? {},
    },
  });
}

participantAdminRouter.get('/:examId/results', async (req, res, next) => {
  try {
    const examId = String(req.params.examId);
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      select: { id: true, title: true, status: true, resultsPublished: true },
    });
    if (!exam) {
      throw new AppError(404, 'Examination not found');
    }

    const [
      totalTeams,
      totalParticipants,
      submittedAttempts,
      evaluatedAttempts,
      completedTeamResults,
      pendingTeamResults,
    ] = await Promise.all([
      prisma.team.count({ where: { status: 'APPROVED' } }),
      prisma.teamMember.count({ where: { team: { status: 'APPROVED' } } }),
      prisma.participantAttempt.count({
        where: { examId, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED', 'EVALUATED'] } },
      }),
      prisma.participantAttempt.count({ where: { examId, status: 'EVALUATED' } }),
      prisma.teamQuizResult.count({ where: { examId, status: 'COMPLETED' } }),
      prisma.teamQuizResult.count({ where: { examId, status: 'PENDING' } }),
    ]);

    res.json({
      exam,
      summary: {
        totalTeams,
        totalParticipants,
        submittedAttempts,
        evaluatedAttempts,
        pendingEvaluations: Math.max(0, submittedAttempts - evaluatedAttempts),
        completedTeamResults,
        pendingTeamResults,
      },
    });
  } catch (err) {
    next(err);
  }
});

participantAdminRouter.get('/:examId/results/participants', async (req, res, next) => {
  try {
    const examId = String(req.params.examId);
    const results = await prisma.participantResult.findMany({
      where: { examId },
      include: {
        member: { select: { fullName: true, email: true, isCaptain: true } },
        team: { select: { name: true, teamCode: true } },
      },
      orderBy: [{ totalScore: 'desc' }, { evaluatedAt: 'asc' }],
    });
    res.json({ results });
  } catch (err) {
    next(err);
  }
});

participantAdminRouter.get('/:examId/results/teams', async (req, res, next) => {
  try {
    const examId = String(req.params.examId);
    const teams = await prisma.teamQuizResult.findMany({
      where: { examId },
      include: { team: { select: { name: true, teamCode: true } } },
      orderBy: [{ status: 'asc' }, { rank: 'asc' }, { averageScore: 'desc' }],
    });
    res.json({ teams });
  } catch (err) {
    next(err);
  }
});

participantAdminRouter.post('/:examId/evaluate', async (req, res, next) => {
  try {
    const examId = String(req.params.examId);
    const exam = await prisma.exam.findUnique({ where: { id: examId }, select: { id: true } });
    if (!exam) {
      throw new AppError(404, 'Examination not found');
    }

    const now = new Date();
    const expiredSweep = await prisma.participantAttempt.updateMany({
      where: {
        examId,
        status: 'IN_PROGRESS',
        expiresAt: { lt: now },
      },
      data: {
        status: 'AUTO_SUBMITTED',
        submittedAt: now,
        submissionReason: 'AUTO_SUBMITTED',
      },
    });

    const pendingAttempts = await prisma.participantAttempt.findMany({
      where: { examId, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
      select: { id: true, teamId: true },
    });

    const affectedTeamIds = new Set<string>();
    let evaluatedCount = 0;
    for (const att of pendingAttempts) {
      await evaluateParticipantAttempt(att.id);
      affectedTeamIds.add(att.teamId);
      evaluatedCount++;
    }

    for (const teamId of affectedTeamIds) {
      await aggregateTeamQuizResult(examId, teamId);
    }

    await recalculateTeamRankings(examId);
    await auditAdminAction(req.user!.userId, 'EVALUATE_PARTICIPANT_RESULTS', examId, {
      autoExpiredCount: expiredSweep.count,
      evaluatedCount,
      teamsAggregated: affectedTeamIds.size,
    });

    res.json({
      autoExpiredCount: expiredSweep.count,
      evaluatedCount,
      teamsAggregated: affectedTeamIds.size,
    });
  } catch (err) {
    next(err);
  }
});

participantAdminRouter.post('/:examId/publish-results', async (req, res, next) => {
  try {
    const examId = String(req.params.examId);
    const exam = await prisma.exam.findUnique({ where: { id: examId }, select: { id: true } });
    if (!exam) {
      throw new AppError(404, 'Examination not found');
    }

    const unevaluatedCount = await prisma.participantAttempt.count({
      where: { examId, status: { in: ['SUBMITTED', 'AUTO_SUBMITTED'] } },
    });
    if (unevaluatedCount > 0) {
      throw new AppError(
        409,
        `Cannot publish: ${unevaluatedCount} submitted attempt(s) have not been evaluated yet`
      );
    }

    const updated = await prisma.exam.update({
      where: { id: examId },
      data: { resultsPublished: true },
      select: { id: true, title: true, resultsPublished: true },
    });

    await auditAdminAction(req.user!.userId, 'PUBLISH_PARTICIPANT_RESULTS', examId);
    res.json({ exam: updated });
  } catch (err) {
    next(err);
  }
});

participantAdminRouter.post('/:examId/unpublish-results', async (req, res, next) => {
  try {
    const examId = String(req.params.examId);
    const updated = await prisma.exam.update({
      where: { id: examId },
      data: { resultsPublished: false },
      select: { id: true, title: true, resultsPublished: true },
    });

    await auditAdminAction(req.user!.userId, 'UNPUBLISH_PARTICIPANT_RESULTS', examId);
    res.json({ exam: updated });
  } catch (err) {
    next(err);
  }
});
