import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import { Prisma } from '@prisma/client';

const store = vi.hoisted(() => ({
  teams: [] as any[],
  members: [] as any[],
  credentials: [] as any[],
  exams: [] as any[],
  questions: [] as any[],
  attempts: [] as any[],
  responses: [] as any[],
  antiCheatEvents: [] as any[],
}));

vi.mock('../src/database/prisma.js', () => {
  const prismaMock: any = {
    $transaction: vi.fn(async (fn: any) => fn(prismaMock)),
    participantCredential: {
      findUnique: vi.fn(async ({ where }: any) => {
        const cred = store.credentials.find((c) => c.id === where.id);
        if (!cred) return null;
        const member = store.members.find((m) => m.id === cred.memberId);
        const team = store.teams.find((t) => t.id === cred.teamId);
        return { ...cred, member, team };
      }),
    },
    team: {
      findUnique: vi.fn(async ({ where }: any) => store.teams.find((t) => t.id === where.id) ?? null),
    },
    exam: {
      findUnique: vi.fn(async ({ where }: any) => store.exams.find((e) => e.id === where.id) ?? null),
    },
    question: {
      findMany: vi.fn(async ({ where }: any) => {
        if (where.id?.in) {
          return store.questions.filter((q) => where.id.in.includes(q.id));
        }
        return store.questions.filter((q) => q.examId === where.examId && q.isActive && !q.isTieBreak);
      }),
    },
    participantAttempt: {
      findUnique: vi.fn(async ({ where, include }: any) => {
        const att = where.id
          ? store.attempts.find((a) => a.id === where.id)
          : store.attempts.find(
              (a) => a.examId === where.examId_memberId.examId && a.memberId === where.examId_memberId.memberId
            );
        if (!att) return null;
        const res: any = { ...att };
        if (include?.exam) res.exam = store.exams.find((e) => e.id === att.examId);
        if (include?.responses) res.responses = store.responses.filter((r) => r.attemptId === att.id);
        return res;
      }),
      create: vi.fn(async ({ data }: any) => {
        if (store.attempts.some((a) => a.examId === data.examId && a.memberId === data.memberId)) {
          throw new Prisma.PrismaClientKnownRequestError('Unique constraint', {
            code: 'P2002',
            clientVersion: '6.19.3',
          });
        }
        const created = { id: `att-${store.attempts.length + 1}`, ...data, createdAt: new Date(), updatedAt: new Date() };
        store.attempts.push(created);
        return created;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = store.attempts.findIndex((a) => a.id === where.id);
        store.attempts[idx] = { ...store.attempts[idx], ...data, updatedAt: new Date() };
        return store.attempts[idx];
      }),
    },
    participantResponse: {
      upsert: vi.fn(async ({ where, update, create }: any) => {
        const idx = store.responses.findIndex(
          (r) => r.attemptId === where.attemptId_questionId.attemptId && r.questionId === where.attemptId_questionId.questionId
        );
        if (idx >= 0) {
          store.responses[idx] = { ...store.responses[idx], ...update, updatedAt: new Date() };
          return store.responses[idx];
        }
        const created = { id: `resp-${store.responses.length + 1}`, ...create, createdAt: new Date(), updatedAt: new Date() };
        store.responses.push(created);
        return created;
      }),
    },
    antiCheatEvent: {
      create: vi.fn(async ({ data }: any) => {
        const created = { id: `evt-${store.antiCheatEvents.length + 1}`, ...data, createdAt: new Date() };
        store.antiCheatEvents.push(created);
        return created;
      }),
    },
  };
  return { prisma: prismaMock };
});

import { createApp } from '../src/app.js';
import {
  PARTICIPANT_SESSION_COOKIE_NAME,
  signParticipantSessionToken,
} from '../src/participant/participant.auth.middleware.js';

function cookieFor(credId: string, memberId: string, pos: number) {
  const token = signParticipantSessionToken({
    scope: 'PARTICIPANT_PORTAL',
    credentialId: credId,
    memberId,
    teamId: 'team-1',
    email: `${memberId}@test.edu`,
    memberPosition: pos,
  });
  return `${PARTICIPANT_SESSION_COOKIE_NAME}=${token}`;
}

describe('Phase 4 — Individual Examination Engine', () => {
  const app = createApp();
  let c1 = '';
  let c2 = '';
  let c3 = '';

  beforeEach(() => {
    store.teams.length = 0;
    store.members.length = 0;
    store.credentials.length = 0;
    store.exams.length = 0;
    store.questions.length = 0;
    store.attempts.length = 0;
    store.responses.length = 0;
    store.antiCheatEvents.length = 0;

    store.teams.push({ id: 'team-1', teamCode: 'CTQ-111111', name: 'SnowCoders', status: 'APPROVED' });
    store.members.push(
      { id: 'm1', teamId: 'team-1', fullName: 'M1', email: 'm1@test.edu', isCaptain: true },
      { id: 'm2', teamId: 'team-1', fullName: 'M2', email: 'm2@test.edu', isCaptain: false },
      { id: 'm3', teamId: 'team-1', fullName: 'M3', email: 'm3@test.edu', isCaptain: false }
    );
    store.credentials.push(
      { id: 'cred-1', memberId: 'm1', teamId: 'team-1', email: 'm1@test.edu', memberPosition: 1, isActive: true },
      { id: 'cred-2', memberId: 'm2', teamId: 'team-1', email: 'm2@test.edu', memberPosition: 2, isActive: true },
      { id: 'cred-3', memberId: 'm3', teamId: 'team-1', email: 'm3@test.edu', memberPosition: 3, isActive: true }
    );
    store.exams.push({
      id: 'exam-1',
      title: 'CTQ 2026',
      durationMinutes: 40,
      status: 'LIVE',
      scheduledStartAt: null,
      scheduledEndAt: null,
    });
    store.questions.push({
      id: 'q1',
      examId: 'exam-1',
      prompt: 'What is 2+2?',
      codeSnippet: null,
      marks: 20,
      isActive: true,
      isTieBreak: false,
      section: { id: 'sec-1', name: 'Math', slug: 'math' },
      options: [
        { id: 'opt-1', label: '4', isCorrect: true },
        { id: 'opt-2', label: '5', isCorrect: false },
      ],
    });

    c1 = cookieFor('cred-1', 'm1', 1);
    c2 = cookieFor('cred-2', 'm2', 2);
    c3 = cookieFor('cred-3', 'm3', 3);
  });

  it('creates independent attempts for all 3 members and prevents duplicate/concurrent starts', async () => {
    const [r1a, r1b, r2, r3] = await Promise.all([
      request(app).post('/api/participant/exams/exam-1/start').set('Cookie', [c1]),
      request(app).post('/api/participant/exams/exam-1/start').set('Cookie', [c1]),
      request(app).post('/api/participant/exams/exam-1/start').set('Cookie', [c2]),
      request(app).post('/api/participant/exams/exam-1/start').set('Cookie', [c3]),
    ]);

    expect(r1a.status).toBe(201);
    expect(r1b.status).toBe(201);
    expect(r1a.body.attempt.id).toBe(r1b.body.attempt.id);
    expect(r2.status).toBe(201);
    expect(r3.status).toBe(201);
    expect(store.attempts).toHaveLength(3);
  });

  it('delivers questions without answer keys, saves/updates answers, and rejects invalid question/option/cross-member access', async () => {
    const start = await request(app).post('/api/participant/exams/exam-1/start').set('Cookie', [c1]);
    const attemptId = start.body.attempt.id;

    const getAtt = await request(app).get(`/api/participant/attempts/${attemptId}`).set('Cookie', [c1]);
    expect(getAtt.status).toBe(200);
    expect(getAtt.body.questions).toHaveLength(1);
    expect(getAtt.body.questions[0].options[0].isCorrect).toBeUndefined();

    // Cross-member access rejected
    const cross = await request(app).get(`/api/participant/attempts/${attemptId}`).set('Cookie', [c2]);
    expect(cross.status).toBe(403);

    // Invalid question rejected
    const badQ = await request(app)
      .put(`/api/participant/answers/${attemptId}/q-nonexistent`)
      .set('Cookie', [c1])
      .send({ selectedOptionId: 'opt-1' });
    expect(badQ.status).toBe(400);

    // Invalid option rejected
    const badOpt = await request(app)
      .put(`/api/participant/answers/${attemptId}/q1`)
      .set('Cookie', [c1])
      .send({ selectedOptionId: 'opt-wrong' });
    expect(badOpt.status).toBe(400);

    // Valid save & update
    const save1 = await request(app)
      .put(`/api/participant/answers/${attemptId}/q1`)
      .set('Cookie', [c1])
      .send({ selectedOptionId: 'opt-1', markedForReview: true, visited: true });
    expect(save1.status).toBe(200);
    expect(save1.body.saved).toBe(true);

    // Refresh recovery
    const recover = await request(app).get(`/api/participant/attempts/${attemptId}`).set('Cookie', [c1]);
    expect(recover.body.questions[0].selectedOptionId).toBe('opt-1');
    expect(recover.body.questions[0].markedForReview).toBe(true);
  });

  it('enforces server timer, prevents heartbeat deadline extension, auto-submits expired attempts, and is idempotent on submit', async () => {
    const start = await request(app).post('/api/participant/exams/exam-1/start').set('Cookie', [c1]);
    const attemptId = start.body.attempt.id;
    const origExpires = store.attempts[0].expiresAt;

    const hb = await request(app).post(`/api/participant/attempts/${attemptId}/heartbeat`).set('Cookie', [c1]);
    expect(hb.status).toBe(200);
    expect(new Date(hb.body.expiresAt).getTime()).toBe(new Date(origExpires).getTime());

    // Simulate expiration
    store.attempts[0].expiresAt = new Date(Date.now() - 5000);

    const lateAns = await request(app)
      .put(`/api/participant/answers/${attemptId}/q1`)
      .set('Cookie', [c1])
      .send({ selectedOptionId: 'opt-2' });
    expect(lateAns.status).toBe(409);
    expect(store.attempts[0].status).toBe('AUTO_SUBMITTED');

    // Idempotent submit
    const sub1 = await request(app).post(`/api/participant/attempts/${attemptId}/submit`).set('Cookie', [c1]).send({});
    expect(sub1.status).toBe(200);
    expect(sub1.body.attempt.status).toBe('AUTO_SUBMITTED');
  });

  it('records valid anti-cheat events and rejects invalid event types', async () => {
    const start = await request(app).post('/api/participant/exams/exam-1/start').set('Cookie', [c1]);
    const attemptId = start.body.attempt.id;

    const bad = await request(app)
      .post('/api/participant/anti-cheat/events')
      .set('Cookie', [c1])
      .send({ attemptId, eventType: 'INVALID_EVENT' });
    expect(bad.status).toBe(400);

    const ok = await request(app)
      .post('/api/participant/anti-cheat/events')
      .set('Cookie', [c1])
      .send({ attemptId, eventType: 'TAB_SWITCH', metadata: { count: 1 } });
    expect(ok.status).toBe(201);
    expect(ok.body.recorded).toBe(true);
  });
});
