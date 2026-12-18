import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../database/prisma.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
import { recalculateRankings } from '../scoring/scoring.service.js';
import { invalidateExamQuestionCache } from '../participant/participant.exam.service.js';
import {
  ensureRegistrationEmailTemplate,
  REGISTRATION_TEMPLATE_VARIABLES,
} from '../email/email.service.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

async function auditAdmin(adminId: string, action: string, targetId?: string, details?: object) {
  await prisma.adminAuditLog.create({
    data: {
      adminId,
      action,
      targetId: targetId ?? null,
      details: details ?? {},
    },
  });
}

adminRouter.get('/teams', async (_req, res, next) => {
  try {
    const teams = await prisma.team.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        members: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            isCaptain: true,
            qrToken: true,
            qrGeneratedAt: true,
          },
        },
        examSessions: {
          select: { id: true, status: true, startedAt: true, submittedAt: true, activityCount: true },
        },
      },
    });
    res.json({ teams });
  } catch (err) {
    next(err);
  }
});

const teamStatusSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED', 'PENDING']),
});

adminRouter.patch('/teams/:id/status', async (req, res, next) => {
  try {
    const { status } = teamStatusSchema.parse(req.body);
    const team = await prisma.team.update({
      where: { id: req.params.id },
      data: { status },
    });

    await auditAdmin(req.user!.userId, 'UPDATE_TEAM_STATUS', team.id, { status });
    res.json({ team });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/dashboard', async (_req, res, next) => {
  try {
    const [
      totalTeams,
      approvedTeams,
      activeSessions,
      submittedTeams,
      disconnectedSessions,
      exam,
    ] = await Promise.all([
      prisma.team.count(),
      prisma.team.count({ where: { status: 'APPROVED' } }),
      prisma.examSession.count({ where: { status: 'IN_PROGRESS' } }),
      prisma.submission.count(),
      prisma.examSession.count({
        where: {
          status: 'IN_PROGRESS',
          lastHeartbeatAt: { lt: new Date(Date.now() - 45_000) },
        },
      }),
      prisma.exam.findFirst({ orderBy: { createdAt: 'desc' } }),
    ]);

    const notStartedTeams = Math.max(0, approvedTeams - activeSessions - submittedTeams);

    res.json({
      overview: {
        totalTeams,
        approvedTeams,
        activeSessions,
        submittedTeams,
        notStartedTeams,
        disconnectedSessions,
      },
      exam,
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/live', async (_req, res, next) => {
  try {
    const sessions = await prisma.examSession.findMany({
      orderBy: { startedAt: 'desc' },
      include: {
        team: { select: { id: true, name: true, teamCode: true } },
        _count: { select: { answers: true } },
      },
    });

    const now = Date.now();
    const live = sessions.map((s) => ({
      sessionId: s.id,
      teamId: s.team.id,
      teamName: s.team.name,
      teamCode: s.team.teamCode,
      status: s.status,
      startedAt: s.startedAt,
      remainingSeconds:
        s.status === 'SUBMITTED' ? 0 : Math.max(0, Math.floor((s.expiresAt.getTime() - now) / 1000)),
      answeredCount: s._count.answers,
      activityCount: s.activityCount,
      lastHeartbeatAt: s.lastHeartbeatAt,
      isDisconnected: s.status === 'IN_PROGRESS' && now - s.lastHeartbeatAt.getTime() > 45_000,
    }));

    res.json({ live });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/results', async (_req, res, next) => {
  try {
    const exam = await prisma.exam.findFirst({ orderBy: { createdAt: 'desc' } });
    if (exam) {
      await recalculateRankings(exam.id);
    }

    const submissions = await prisma.submission.findMany({
      orderBy: [{ rank: 'asc' }, { totalScore: 'desc' }, { debuggingScore: 'desc' }],
      include: {
        team: { select: { id: true, name: true, teamCode: true, institution: true, isShortlisted: true } },
        sectionScores: { include: { section: { select: { slug: true, name: true } } } },
      },
    });

    res.json({ results: submissions });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/activity', async (req, res, next) => {
  try {
    const teamId = typeof req.query.teamId === 'string' ? req.query.teamId : undefined;
    const logs = await prisma.activityLog.findMany({
      where: teamId ? { teamId } : undefined,
      orderBy: { createdAt: 'desc' },
      take: 200,
      include: {
        team: { select: { name: true, teamCode: true } },
      },
    });
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/export', async (req, res, next) => {
  try {
    const exam = await prisma.exam.findFirst({ orderBy: { createdAt: 'desc' } });
    if (exam) {
      await recalculateRankings(exam.id);
    }

    const submissions = await prisma.submission.findMany({
      orderBy: [{ rank: 'asc' }, { totalScore: 'desc' }],
      include: {
        team: { select: { name: true, teamCode: true, institution: true, isShortlisted: true } },
        sectionScores: { include: { section: { select: { slug: true } } } },
      },
    });

    const header = [
      'Rank',
      'TeamCode',
      'TeamName',
      'Institution',
      'TotalScore',
      'Programming',
      'Reasoning',
      'Debugging',
      'Technology',
      'Shortlisted',
      'TieAt10th',
      'SubmittedAt',
    ].join(',');

    const rows = submissions.map((s) => {
      const bySlug = new Map(s.sectionScores.map((sc) => [sc.section.slug, sc.score]));
      const esc = (val: string) => `"${val.replace(/"/g, '""')}"`;
      return [
        s.rank ?? '',
        esc(s.team.teamCode),
        esc(s.team.name),
        esc(s.team.institution),
        s.totalScore,
        bySlug.get('programming') ?? 0,
        bySlug.get('reasoning') ?? 0,
        bySlug.get('debugging') ?? 0,
        bySlug.get('technology') ?? 0,
        s.team.isShortlisted ? 'YES' : 'NO',
        s.isTieAtTenth ? 'YES' : 'NO',
        s.submittedAt.toISOString(),
      ].join(',');
    });

    await auditAdmin(req.user!.userId, 'EXPORT_RESULTS_CSV', exam?.id);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="christmas-tech-quest-results.csv"');
    res.send([header, ...rows].join('\n'));
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/exam/start', async (req, res, next) => {
  try {
    const exam = await prisma.exam.findFirst({ orderBy: { createdAt: 'desc' } });
    if (!exam) {
      res.status(404).json({ error: 'No exam found' });
      return;
    }

    const updated = await prisma.exam.update({
      where: { id: exam.id },
      data: { status: 'LIVE', startedAt: new Date() },
    });

    await auditAdmin(req.user!.userId, 'START_EXAM', exam.id);
    res.json({ exam: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/exam/close', async (req, res, next) => {
  try {
    const exam = await prisma.exam.findFirst({ orderBy: { createdAt: 'desc' } });
    if (!exam) {
      res.status(404).json({ error: 'No exam found' });
      return;
    }

    const updated = await prisma.exam.update({
      where: { id: exam.id },
      data: { status: 'CLOSED', closedAt: new Date() },
    });

    await auditAdmin(req.user!.userId, 'CLOSE_EXAM', exam.id);
    res.json({ exam: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/shortlist', async (req, res, next) => {
  try {
    const exam = await prisma.exam.findFirst({ orderBy: { createdAt: 'desc' } });
    if (!exam) {
      res.status(404).json({ error: 'No exam found' });
      return;
    }

    const ranked = await recalculateRankings(exam.id);
    const top10Ids = ranked.filter((r) => r.computedRank <= 10).map((r) => r.teamId);

    await prisma.$transaction([
      prisma.team.updateMany({ data: { isShortlisted: false } }),
      prisma.team.updateMany({
        where: { id: { in: top10Ids } },
        data: { isShortlisted: true },
      }),
    ]);

    await auditAdmin(req.user!.userId, 'SHORTLIST_TOP_10', exam.id, { shortlistedCount: top10Ids.length });
    res.json({ shortlistedTeamIds: top10Ids });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/questions', async (_req, res, next) => {
  try {
    const [questions, sections] = await Promise.all([
      prisma.question.findMany({
        orderBy: [{ section: { orderIndex: 'asc' } }, { createdAt: 'asc' }],
        include: {
          section: { select: { id: true, name: true, slug: true } },
          options: true,
        },
      }),
      prisma.examSection.findMany({ orderBy: { orderIndex: 'asc' } }),
    ]);
    res.json({ questions, sections });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/questions/:id', async (req, res, next) => {
  try {
    const question = await prisma.question.findUnique({
      where: { id: req.params.id },
      include: { section: true, options: true },
    });
    if (!question) {
      res.status(404).json({ error: 'Question not found' });
      return;
    }
    res.json({ question });
  } catch (err) {
    next(err);
  }
});

const questionSchema = z.object({
  sectionId: z.string().min(1),
  prompt: z.string().trim().min(5),
  codeSnippet: z.string().nullable().optional(),
  explanation: z.string().nullable().optional(),
  marks: z.number().positive().max(10),
  isActive: z.boolean().optional(),
  options: z
    .array(
      z.object({
        label: z.string().trim().min(1),
        isCorrect: z.boolean(),
      })
    )
    .min(2)
    .refine((opts) => opts.filter((o) => o.isCorrect).length === 1, {
      message: 'Exactly one option must be marked as correct',
    }),
});

adminRouter.post('/questions', async (req, res, next) => {
  try {
    const data = questionSchema.parse(req.body);
    const exam = await prisma.exam.findFirst({ orderBy: { createdAt: 'desc' } });
    if (!exam) {
      res.status(404).json({ error: 'No exam found' });
      return;
    }

    const question = await prisma.question.create({
      data: {
        examId: exam.id,
        sectionId: data.sectionId,
        prompt: data.prompt,
        codeSnippet: data.codeSnippet ?? null,
        explanation: data.explanation ?? null,
        marks: data.marks,
        isActive: data.isActive ?? true,
        options: {
          create: data.options.map((o) => ({ label: o.label, isCorrect: o.isCorrect })),
        },
      },
      include: { section: true, options: true },
    });
    invalidateExamQuestionCache(exam.id);

    await auditAdmin(req.user!.userId, 'CREATE_QUESTION', question.id);
    res.status(201).json({ question });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/questions/:id', async (req, res, next) => {
  try {
    const data = questionSchema.partial().parse(req.body);
    const existing = await prisma.question.findUnique({ where: { id: req.params.id } });
    if (!existing) {
      res.status(404).json({ error: 'Question not found' });
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (data.options) {
        await tx.questionOption.deleteMany({ where: { questionId: existing.id } });
        await tx.questionOption.createMany({
          data: data.options.map((o) => ({
            questionId: existing.id,
            label: o.label,
            isCorrect: o.isCorrect,
          })),
        });
      }
      return tx.question.update({
        where: { id: existing.id },
        data: {
          ...(data.sectionId ? { sectionId: data.sectionId } : {}),
          ...(data.prompt ? { prompt: data.prompt } : {}),
          ...(data.codeSnippet !== undefined ? { codeSnippet: data.codeSnippet } : {}),
          ...(data.explanation !== undefined ? { explanation: data.explanation } : {}),
          ...(data.marks !== undefined ? { marks: data.marks } : {}),
          ...(data.isActive !== undefined ? { isActive: data.isActive } : {}),
        },
        include: { section: true, options: true },
      });
    });

    invalidateExamQuestionCache(existing.examId);
    await auditAdmin(req.user!.userId, 'UPDATE_QUESTION', existing.id);
    res.json({ question: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/questions/:id', async (req, res, next) => {
  try {
    const refCount = await prisma.sessionQuestion.count({ where: { questionId: req.params.id } });
    if (refCount > 0) {
      const deactivated = await prisma.question.update({
        where: { id: req.params.id },
        data: { isActive: false },
      });
      invalidateExamQuestionCache(deactivated.examId);
      await auditAdmin(req.user!.userId, 'DEACTIVATE_QUESTION', req.params.id, { refCount });
      res.json({ deactivated: true, question: deactivated });
      return;
    }

    const deleted = await prisma.question.delete({ where: { id: req.params.id }, select: { examId: true } });
    invalidateExamQuestionCache(deleted.examId);
    await auditAdmin(req.user!.userId, 'DELETE_QUESTION', req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/exam/schedule', async (_req, res, next) => {
  try {
    const exam = await prisma.exam.findFirst({ orderBy: { createdAt: 'desc' } });
    if (!exam) {
      res.status(404).json({ error: 'No exam found' });
      return;
    }
    res.json({
      schedule: {
        examId: exam.id,
        status: exam.status,
        durationMinutes: exam.durationMinutes,
        scheduledStartAt: exam.scheduledStartAt,
        scheduledEndAt: exam.scheduledEndAt,
      },
    });
  } catch (err) {
    next(err);
  }
});

const scheduleSchema = z.object({
  scheduledStartAt: z.string().datetime(),
  scheduledEndAt: z.string().datetime(),
  durationMinutes: z.number().int().min(5).max(180).default(40),
});

adminRouter.patch('/exam/schedule', async (req, res, next) => {
  try {
    const data = scheduleSchema.parse(req.body);
    const start = new Date(data.scheduledStartAt);
    const end = new Date(data.scheduledEndAt);
    if (end <= start) {
      res.status(400).json({ error: 'Scheduled end time must be after start time' });
      return;
    }

    const exam = await prisma.exam.findFirst({ orderBy: { createdAt: 'desc' } });
    if (!exam) {
      res.status(404).json({ error: 'No exam found' });
      return;
    }

    const updated = await prisma.exam.update({
      where: { id: exam.id },
      data: {
        scheduledStartAt: start,
        scheduledEndAt: end,
        durationMinutes: data.durationMinutes,
        status: exam.status === 'DRAFT' ? 'SCHEDULED' : exam.status,
      },
    });

    await auditAdmin(req.user!.userId, 'UPDATE_EXAM_SCHEDULE', exam.id, {
      scheduledStartAt: start.toISOString(),
      scheduledEndAt: end.toISOString(),
      durationMinutes: data.durationMinutes,
    });

    res.json({ schedule: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/tiebreak/create', async (req, res, next) => {
  try {
    const exam = await prisma.exam.findFirst({ orderBy: { createdAt: 'desc' } });
    if (!exam) {
      res.status(404).json({ error: 'No exam found' });
      return;
    }

    await recalculateRankings(exam.id);
    const tiedSubmissions = await prisma.submission.findMany({
      where: { examId: exam.id, isTieAtTenth: true },
      include: { team: { select: { id: true, name: true, teamCode: true } } },
    });

    if (tiedSubmissions.length < 2) {
      res.status(400).json({ error: 'No tie at the 10th qualifying position' });
      return;
    }

    const tbExam = await prisma.tieBreakExam.create({
      data: { examId: exam.id, durationMinutes: 5, status: 'DRAFT' },
    });

    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);

    for (const sub of tiedSubmissions) {
      await prisma.tieBreakSession.upsert({
        where: { examId_teamId: { examId: exam.id, teamId: sub.teamId } },
        update: { tieBreakExamId: tbExam.id },
        create: {
          tieBreakExamId: tbExam.id,
          examId: exam.id,
          teamId: sub.teamId,
          status: 'IN_PROGRESS',
          startedAt: now,
          expiresAt,
        },
      });
    }

    await auditAdmin(req.user!.userId, 'CREATE_TIEBREAK_EXAM', tbExam.id, {
      eligibleTeams: tiedSubmissions.map((s) => s.teamId),
    });

    res.status(201).json({ tieBreakExam: tbExam, eligibleTeams: tiedSubmissions.map((s) => s.team) });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/tiebreak/:id/start', async (req, res, next) => {
  try {
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000);
    const tbExam = await prisma.tieBreakExam.update({
      where: { id: req.params.id },
      data: { status: 'LIVE', startedAt: now },
    });
    await prisma.tieBreakSession.updateMany({
      where: { tieBreakExamId: tbExam.id },
      data: { startedAt: now, expiresAt },
    });
    await auditAdmin(req.user!.userId, 'START_TIEBREAK_EXAM', tbExam.id);
    res.json({ tieBreakExam: tbExam });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/tiebreak/:id/results', async (req, res, next) => {
  try {
    const sessions = await prisma.tieBreakSession.findMany({
      where: { tieBreakExamId: req.params.id },
      include: {
        team: { select: { id: true, name: true, teamCode: true } },
        result: true,
      },
      orderBy: { result: { score: 'desc' } },
    });
    res.json({ results: sessions });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/audit-logs', async (_req, res, next) => {
  try {
    const logs = await prisma.adminAuditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { admin: { select: { email: true, fullName: true } } },
    });
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/qr/:qrToken', async (req, res, next) => {
  try {
    const qrToken = req.params.qrToken.replace(/\.png$/i, '').trim();
    const member = await prisma.teamMember.findUnique({
      where: { qrToken },
      include: {
        team: {
          select: { id: true, teamCode: true, name: true, status: true, createdAt: true },
        },
      },
    });

    if (!member) {
      res.status(404).json({ error: 'Participant QR pass not found' });
      return;
    }

    res.json({
      participant: {
        id: member.id,
        fullName: member.fullName,
        email: member.email,
        phone: member.phone,
        isCaptain: member.isCaptain,
        qrToken: member.qrToken,
        qrGeneratedAt: member.qrGeneratedAt,
        team: member.team,
      },
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/email-templates', async (_req, res, next) => {
  try {
    await ensureRegistrationEmailTemplate();
    const templates = await prisma.emailTemplate.findMany({
      orderBy: { key: 'asc' },
    });
    res.json({
      templates,
      variables: REGISTRATION_TEMPLATE_VARIABLES,
    });
  } catch (err) {
    next(err);
  }
});

const updateEmailTemplateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  subject: z.string().trim().min(2).max(300),
  body: z.string().trim().min(10),
});

adminRouter.put('/email-templates/:key', async (req, res, next) => {
  try {
    const data = updateEmailTemplateSchema.parse(req.body);
    const key = req.params.key.trim();

    const updated = await prisma.emailTemplate.upsert({
      where: { key },
      update: {
        ...(data.name ? { name: data.name } : {}),
        subject: data.subject,
        body: data.body,
      },
      create: {
        key,
        name: data.name ?? key,
        subject: data.subject,
        body: data.body,
      },
    });

    await auditAdmin(req.user!.userId, 'UPDATE_EMAIL_TEMPLATE', updated.id, { key });
    res.json({ template: updated });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/email-logs', async (_req, res, next) => {
  try {
    const logs = await prisma.emailDeliveryLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});
