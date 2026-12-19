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
    const [results, attempts] = await Promise.all([
      prisma.participantResult.findMany({
        where: { examId },
        include: {
          member: { select: { fullName: true, email: true, isCaptain: true } },
          team: { select: { name: true, teamCode: true } },
        },
        orderBy: [{ totalScore: 'desc' }, { evaluatedAt: 'asc' }],
      }),
      prisma.participantAttempt.findMany({
        where: { examId },
        include: {
          member: { select: { id: true, fullName: true, email: true, isCaptain: true } },
          team: { select: { id: true, name: true, teamCode: true } },
          result: {
            select: {
              totalScore: true,
              maxMarks: true,
              accuracy: true,
              correctCount: true,
              incorrectCount: true,
            },
          },
          antiCheatEvents: {
            orderBy: { createdAt: 'asc' },
            select: {
              id: true,
              eventType: true,
              metadata: true,
              createdAt: true,
            },
          },
        },
        orderBy: [{ submittedAt: 'desc' }, { startedAt: 'desc' }],
      }),
    ]);

    const STRIKE_TYPES = new Set([
      'FULLSCREEN_EXIT',
      'TAB_SWITCH',
      'WINDOW_BLUR',
      'AI_ASSISTANT_OR_RESIZE',
      'AUTOMATION_DETECTED',
      'RESTRICTED_SHORTCUT',
      'RELOAD_ATTEMPT',
      'NAVIGATION_ATTEMPT',
    ]);

    const participants = attempts.map((att) => {
      const endMs = att.submittedAt ? att.submittedAt.getTime() : Date.now();
      const totalTimeTakenSeconds = Math.max(0, Math.round((endMs - att.startedAt.getTime()) / 1000));
      const violations = att.antiCheatEvents.map((ev) => {
        const meta = (ev.metadata && typeof ev.metadata === 'object' ? ev.metadata : {}) as Record<
          string,
          unknown
        >;
        return {
          id: ev.id,
          type: ev.eventType,
          questionNumber:
            typeof meta.questionNumber === 'number'
              ? meta.questionNumber
              : typeof meta.questionIndex === 'number'
                ? meta.questionIndex
                : null,
          timestamp: ev.createdAt.toISOString(),
          details: typeof meta.detail === 'string' ? meta.detail : typeof meta.details === 'string' ? meta.details : '',
        };
      });
      const strikesCount = att.antiCheatEvents.filter((ev) => STRIKE_TYPES.has(ev.eventType)).length;

      return {
        attemptId: att.id,
        memberId: att.memberId,
        fullName: att.member.fullName,
        email: att.member.email,
        isCaptain: att.member.isCaptain,
        teamName: att.team.name,
        teamCode: att.team.teamCode,
        status: att.status,
        submissionReason: att.submissionReason ?? 'COMPLETED',
        startedAt: att.startedAt.toISOString(),
        submittedAt: att.submittedAt ? att.submittedAt.toISOString() : null,
        totalTimeTakenSeconds,
        strikesCount,
        violations,
        totalScore: att.result?.totalScore ?? null,
        maxMarks: att.result?.maxMarks ?? null,
        accuracy: att.result?.accuracy ?? null,
      };
    });

    res.json({ results, participants });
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
