import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';

const store = vi.hoisted(() => ({
  exams: [] as any[],
  attempts: [] as any[],
  results: [] as any[],
  teamResults: [] as any[],
  auditLogs: [] as any[],
}));

vi.mock('../src/database/prisma.js', () => ({
  prisma: {
    exam: {
      findUnique: vi.fn(async ({ where }: any) => store.exams.find((e) => e.id === where.id) ?? null),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = store.exams.findIndex((e) => e.id === where.id);
        store.exams[idx] = { ...store.exams[idx], ...data };
        return store.exams[idx];
      }),
    },
    team: { count: vi.fn(async () => 1) },
    teamMember: { count: vi.fn(async () => 3) },
    participantAttempt: {
      count: vi.fn(async ({ where }: any) =>
        store.attempts.filter((a) => {
          if (a.examId !== where.examId) return false;
          if (where.status?.in) return where.status.in.includes(a.status);
          return a.status === where.status;
        }).length
      ),
      findMany: vi.fn(async () => []),
      updateMany: vi.fn(async ({ where, data }: any) => {
        let count = 0;
        for (let i = 0; i < store.attempts.length; i++) {
          const a = store.attempts[i];
          if (
            a.examId === where.examId &&
            a.status === where.status &&
            a.expiresAt < where.expiresAt.lt
          ) {
            store.attempts[i] = { ...a, ...data };
            count++;
          }
        }
        return { count };
      }),
    },
    participantResult: {
      findMany: vi.fn(async ({ where }: any = {}) =>
        store.results.filter((r) => {
          if (where?.examId && r.examId !== where.examId) return false;
          if (where?.teamId?.in && !where.teamId.in.includes(r.teamId)) return false;
          return true;
        })
      ),
    },
    teamQuizResult: {
      count: vi.fn(async ({ where }: any) =>
        store.teamResults.filter((r) => r.examId === where.examId && r.status === where.status).length
      ),
      findMany: vi.fn(async ({ where, take }: any = {}) => {
        const filtered = store.teamResults.filter((r) => {
          if (where?.examId && r.examId !== where.examId) return false;
          if (where?.status && r.status !== where.status) return false;
          return true;
        });
        return typeof take === 'number' ? filtered.slice(0, take) : filtered;
      }),
    },
    adminAuditLog: {
      create: vi.fn(async ({ data }: any) => {
        store.auditLogs.push(data);
        return data;
      }),
    },
  },
}));

import { createApp } from '../src/app.js';
import { signSessionToken, SESSION_COOKIE_NAME } from '../src/middleware/auth.js';
import {
  PARTICIPANT_SESSION_COOKIE_NAME,
  signParticipantSessionToken,
} from '../src/participant/participant.auth.middleware.js';

describe('Phase 6 — Admin Result Management & RBAC', () => {
  const app = createApp();
  let adminCookie = '';
  let participantCookie = '';

  beforeEach(() => {
    store.exams.length = 0;
    store.attempts.length = 0;
    store.results.length = 0;
    store.teamResults.length = 0;
    store.auditLogs.length = 0;

    store.exams.push({ id: 'exam-1', title: 'CTQ 2026', status: 'LIVE', resultsPublished: false });

    const admToken = signSessionToken({ userId: 'adm-1', email: 'admin@test.org', role: 'ADMIN' });
    adminCookie = `${SESSION_COOKIE_NAME}=${admToken}`;

    const partToken = signParticipantSessionToken({
      scope: 'PARTICIPANT_PORTAL',
      credentialId: 'cred-1',
      memberId: 'm1',
      teamId: 'team-1',
      email: 'm1@test.edu',
      memberPosition: 1,
    });
    participantCookie = `${PARTICIPANT_SESSION_COOKIE_NAME}=${partToken}`;
  });

  it('rejects unauthenticated and participant-cookie access to admin result endpoints', async () => {
    const r1 = await request(app).get('/api/admin/exams/exam-1/results');
    expect(r1.status).toBe(401);

    const r2 = await request(app)
      .post('/api/admin/exams/exam-1/publish-results')
      .set('Cookie', [participantCookie]);
    expect(r2.status).toBe(401);
  });

  it('blocks publishing when submitted attempts remain unevaluated, then publishes & logs audit', async () => {
    store.attempts.push({ id: 'a1', examId: 'exam-1', status: 'SUBMITTED' });

    const blocked = await request(app)
      .post('/api/admin/exams/exam-1/publish-results')
      .set('Cookie', [adminCookie]);
    expect(blocked.status).toBe(409);

    store.attempts[0].status = 'EVALUATED';
    const pub = await request(app)
      .post('/api/admin/exams/exam-1/publish-results')
      .set('Cookie', [adminCookie]);
    expect(pub.status).toBe(200);
    expect(pub.body.exam.resultsPublished).toBe(true);
    expect(store.auditLogs.some((l) => l.action === 'PUBLISH_PARTICIPANT_RESULTS')).toBe(true);

    const unpub = await request(app)
      .post('/api/admin/exams/exam-1/unpublish-results')
      .set('Cookie', [adminCookie]);
    expect(unpub.status).toBe(200);
    expect(unpub.body.exam.resultsPublished).toBe(false);
  });

  it('auto-expires only IN_PROGRESS attempts with expiresAt < now during admin evaluation', async () => {
    store.attempts.push(
      { id: 'a-exp', examId: 'exam-1', status: 'IN_PROGRESS', expiresAt: new Date(Date.now() - 5000) },
      { id: 'a-live', examId: 'exam-1', status: 'IN_PROGRESS', expiresAt: new Date(Date.now() + 60_000) }
    );

    const res = await request(app)
      .post('/api/admin/exams/exam-1/evaluate')
      .set('Cookie', [adminCookie]);
    expect(res.status).toBe(200);
    expect(res.body.autoExpiredCount).toBe(1);
    expect(store.attempts.find((a) => a.id === 'a-exp')?.status).toBe('AUTO_SUBMITTED');
    expect(store.attempts.find((a) => a.id === 'a-live')?.status).toBe('IN_PROGRESS');
  });

  it('returns top teams with participants and exports CSV with audit log', async () => {
    store.teamResults.push(
      {
        id: 'tr-1',
        examId: 'exam-1',
        teamId: 'team-1',
        status: 'COMPLETED',
        rank: 1,
        submittedMembersCount: 3,
        member1Score: 28,
        member2Score: 26,
        member3Score: 24,
        averageScore: 78,
        completedAt: new Date('2026-12-20T10:00:00.000Z'),
        team: {
          id: 'team-1',
          teamCode: 'CTQ-001',
          name: 'FrostBytes',
          institution: 'MIT',
          status: 'APPROVED',
          isShortlisted: true,
          members: [
            { id: 'm1', fullName: 'Alice', email: 'alice@mit.edu', phone: '9999999991', isCaptain: true },
            { id: 'm2', fullName: 'Bob', email: 'bob@mit.edu', phone: '9999999992', isCaptain: false },
            { id: 'm3', fullName: 'Carol', email: 'carol@mit.edu', phone: '9999999993', isCaptain: false },
          ],
        },
      },
      {
        id: 'tr-2',
        examId: 'exam-1',
        teamId: 'team-2',
        status: 'PENDING',
        rank: null,
        submittedMembersCount: 1,
        member1Score: 15,
        member2Score: null,
        member3Score: null,
        averageScore: null,
        completedAt: null,
        team: {
          id: 'team-2',
          teamCode: 'CTQ-002',
          name: 'SnowCoders',
          institution: 'IIT',
          status: 'APPROVED',
          isShortlisted: false,
          members: [
            { id: 'm4', fullName: 'Dave', email: 'dave@iit.edu', phone: '9999999994', isCaptain: true },
          ],
        },
      }
    );
    store.results.push(
      {
        examId: 'exam-1',
        teamId: 'team-1',
        memberId: 'm1',
        totalScore: 28,
        maxMarks: 30,
        accuracy: 93.33,
        correctCount: 28,
        incorrectCount: 2,
        unansweredCount: 0,
        evaluatedAt: new Date('2026-12-20T10:00:00.000Z'),
      },
      {
        examId: 'exam-1',
        teamId: 'team-1',
        memberId: 'm2',
        totalScore: 26,
        maxMarks: 30,
        accuracy: 86.67,
        correctCount: 26,
        incorrectCount: 4,
        unansweredCount: 0,
        evaluatedAt: new Date('2026-12-20T10:00:00.000Z'),
      }
    );

    const jsonRes = await request(app)
      .get('/api/admin/exams/exam-1/results/top-teams?limit=20')
      .set('Cookie', [adminCookie]);
    expect(jsonRes.status).toBe(200);
    expect(jsonRes.body.limit).toBe(20);
    expect(jsonRes.body.teams).toHaveLength(1);
    expect(jsonRes.body.teams[0].teamName).toBe('FrostBytes');
    expect(jsonRes.body.teams[0].participants).toHaveLength(3);
    expect(jsonRes.body.teams[0].participants[0].totalScore).toBe(28);

    const csvRes = await request(app)
      .get('/api/admin/exams/exam-1/results/top-teams/export?limit=20')
      .set('Cookie', [adminCookie]);
    expect(csvRes.status).toBe(200);
    expect(csvRes.headers['content-type']).toContain('text/csv');
    expect(csvRes.headers['content-disposition']).toContain('top-20-teams-participants.csv');
    expect(csvRes.text).toContain('"TeamRank","TeamCode","TeamName"');
    expect(csvRes.text).toContain('"1","CTQ-001","FrostBytes","MIT","78","Captain","Alice","alice@mit.edu"');
    expect(store.auditLogs.some((l) => l.action === 'EXPORT_TOP_TEAMS_PARTICIPANTS_CSV')).toBe(true);
  });
});
