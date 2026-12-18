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
    participantResult: { findMany: vi.fn(async () => store.results) },
    teamQuizResult: {
      count: vi.fn(async ({ where }: any) =>
        store.teamResults.filter((r) => r.examId === where.examId && r.status === where.status).length
      ),
      findMany: vi.fn(async () => store.teamResults),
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
});
