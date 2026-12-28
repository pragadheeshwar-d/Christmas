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

    const teamTimeMap = new Map<string, { totalSec: number; count: number }>();

    const participantsRaw = attempts.map((att) => {
      const timingEvent = att.antiCheatEvents.find((ev) => ev.eventType === 'QUESTION_TIMING_SUMMARY');
      const timingMeta = (
        timingEvent?.metadata && typeof timingEvent.metadata === 'object' ? timingEvent.metadata : {}
      ) as Record<string, unknown>;
      const questionTimes = Array.isArray(timingMeta.questionTimes)
        ? (timingMeta.questionTimes as Array<{
            questionNumber: number;
            questionId: string;
            timeTakenSeconds: number;
          }>)
        : [];
      const endMs = att.submittedAt ? att.submittedAt.getTime() : Date.now();
      const totalTimeTakenSeconds =
        typeof timingMeta.individualTotalTimeSeconds === 'number'
          ? timingMeta.individualTotalTimeSeconds
          : Math.max(0, Math.round((endMs - att.startedAt.getTime()) / 1000));

      const prevTeam = teamTimeMap.get(att.teamId) ?? { totalSec: 0, count: 0 };
      teamTimeMap.set(att.teamId, {
        totalSec: prevTeam.totalSec + totalTimeTakenSeconds,
        count: prevTeam.count + 1,
      });

      const violationEvents = att.antiCheatEvents.filter(
        (ev) => ev.eventType !== 'QUESTION_TIMING_SUMMARY'
      );
      const violations = violationEvents.map((ev) => {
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
          details:
            typeof meta.detail === 'string'
              ? meta.detail
              : typeof meta.details === 'string'
                ? meta.details
                : '',
        };
      });
      const strikesCount = violationEvents.filter((ev) => STRIKE_TYPES.has(ev.eventType)).length;
      const fairPlayStatus =
        strikesCount >= 3 || att.submissionReason === 'AUTO_SUBMITTED_3_STRIKES'
          ? 'Auto-Submitted'
          : strikesCount > 0
            ? 'Warned'
            : 'Clean';

      return {
        attemptId: att.id,
        memberId: att.memberId,
        teamId: att.teamId,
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
        individualTotalTimeSeconds: totalTimeTakenSeconds,
        strikesCount,
        fairPlayStatus,
        questionTimes,
        violations,
        totalScore: att.result?.totalScore ?? null,
        maxMarks: att.result?.maxMarks ?? null,
        accuracy: att.result?.accuracy ?? null,
      };
    });

    const participants = participantsRaw.map((p) => {
      const tt = teamTimeMap.get(p.teamId) ?? { totalSec: p.totalTimeTakenSeconds, count: 1 };
      return {
        ...p,
        teamTotalTimeSeconds: tt.totalSec,
        teamAverageTimeSeconds: Math.round(tt.totalSec / Math.max(1, tt.count)),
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

function parseTopTeamsLimit(raw: unknown): number {
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 1) return 20;
  return Math.min(100, Math.floor(parsed));
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

async function getTopTeamsWithParticipants(examId: string, limit: number) {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    select: { id: true, title: true },
  });
  if (!exam) {
    throw new AppError(404, 'Examination not found');
  }

  const topResults = await prisma.teamQuizResult.findMany({
    where: { examId, status: 'COMPLETED' },
    include: {
      team: {
        select: {
          id: true,
          name: true,
          teamCode: true,
          institution: true,
          status: true,
          isShortlisted: true,
          members: {
            select: {
              id: true,
              fullName: true,
              email: true,
              phone: true,
              isCaptain: true,
            },
            orderBy: [{ isCaptain: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }],
          },
        },
      },
    },
    orderBy: [{ rank: 'asc' }, { averageScore: 'desc' }, { completedAt: 'asc' }, { teamId: 'asc' }],
    take: limit,
  });

  const teamIds = topResults.map((r) => r.teamId);
  const participantResults =
    teamIds.length > 0
      ? await prisma.participantResult.findMany({
          where: { examId, teamId: { in: teamIds } },
          select: {
            memberId: true,
            totalScore: true,
            maxMarks: true,
            accuracy: true,
            correctCount: true,
            incorrectCount: true,
            unansweredCount: true,
            evaluatedAt: true,
          },
        })
      : [];

  const resultByMemberId = new Map(participantResults.map((r) => [r.memberId, r]));

  const teams = topResults.map((tr, index) => ({
    id: tr.id,
    examId: tr.examId,
    teamId: tr.teamId,
    rank: tr.rank ?? index + 1,
    teamCode: tr.team?.teamCode ?? '',
    teamName: tr.team?.name ?? '',
    institution: tr.team?.institution ?? '',
    isShortlisted: tr.team?.isShortlisted ?? false,
    submittedMembersCount: tr.submittedMembersCount,
    member1Score: tr.member1Score,
    member2Score: tr.member2Score,
    member3Score: tr.member3Score,
    teamScore: tr.averageScore,
    completedAt: tr.completedAt ? tr.completedAt.toISOString() : null,
    participants: (tr.team?.members ?? []).map((member) => {
      const pr = resultByMemberId.get(member.id);
      return {
        memberId: member.id,
        fullName: member.fullName,
        email: member.email,
        phone: member.phone ?? '',
        isCaptain: member.isCaptain,
        totalScore: pr?.totalScore ?? null,
        maxMarks: pr?.maxMarks ?? null,
        accuracy: pr?.accuracy ?? null,
        correctCount: pr?.correctCount ?? null,
        incorrectCount: pr?.incorrectCount ?? null,
        unansweredCount: pr?.unansweredCount ?? null,
        evaluatedAt: pr?.evaluatedAt ? pr.evaluatedAt.toISOString() : null,
      };
    }),
  }));

  return { exam, teams };
}

participantAdminRouter.get('/:examId/results/top-teams', async (req, res, next) => {
  try {
    const examId = String(req.params.examId);
    const limit = parseTopTeamsLimit(req.query.limit);
    const { teams } = await getTopTeamsWithParticipants(examId, limit);
    res.json({ limit, teams });
  } catch (err) {
    next(err);
  }
});

participantAdminRouter.get('/:examId/results/top-teams/export', async (req, res, next) => {
  try {
    const examId = String(req.params.examId);
    const limit = parseTopTeamsLimit(req.query.limit);
    const { teams } = await getTopTeamsWithParticipants(examId, limit);

    const headers = [
      'TeamRank',
      'TeamCode',
      'TeamName',
      'Institution',
      'TeamScore',
      'MemberRole',
      'ParticipantName',
      'Email',
      'Phone',
      'IndividualScore',
      'MaxMarks',
      'AccuracyPercent',
      'CorrectCount',
      'IncorrectCount',
      'UnansweredCount',
      'EvaluatedAt',
    ];

    const rows: string[] = [];
    for (const team of teams) {
      for (const p of team.participants) {
        rows.push(
          [
            team.rank,
            team.teamCode,
            team.teamName,
            team.institution,
            team.teamScore ?? '',
            p.isCaptain ? 'Captain' : 'Member',
            p.fullName,
            p.email,
            p.phone,
            p.totalScore ?? '',
            p.maxMarks ?? '',
            p.accuracy ?? '',
            p.correctCount ?? '',
            p.incorrectCount ?? '',
            p.unansweredCount ?? '',
            p.evaluatedAt ?? '',
          ]
            .map(escapeCsvCell)
            .join(',')
        );
      }
    }

    await auditAdminAction(req.user!.userId, 'EXPORT_TOP_TEAMS_PARTICIPANTS_CSV', examId, {
      limit,
      teamsExported: teams.length,
      participantsExported: rows.length,
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="top-${limit}-teams-participants.csv"`
    );
    res.send([headers.map(escapeCsvCell).join(','), ...rows].join('\n'));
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
