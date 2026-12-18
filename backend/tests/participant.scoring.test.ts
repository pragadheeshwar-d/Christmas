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
  results: [] as any[],
  teamResults: [] as any[],
}));

vi.mock('../src/database/prisma.js', () => {
  const prismaMock: any = {
    $transaction: vi.fn(async (arg: any) => {
      if (typeof arg === 'function') return arg(prismaMock);
      return Promise.all(arg);
    }),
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
      findUnique: vi.fn(async ({ where, include }: any) => {
        const team = store.teams.find((t) => t.id === where.id);
        if (!team) return null;
        if (include?.members) {
          return { ...team, members: store.members.filter((m) => m.teamId === team.id) };
        }
        return team;
      }),
    },
    exam: {
      findUnique: vi.fn(async ({ where }: any) => store.exams.find((e) => e.id === where.id) ?? null),
    },
    question: {
      findMany: vi.fn(async ({ where }: any) =>
        store.questions.filter((q) => where.id.in.includes(q.id))
      ),
    },
    participantAttempt: {
      findUnique: vi.fn(async ({ where, include }: any) => {
        const att = store.attempts.find((a) => a.id === where.id);
        if (!att) return null;
        const res: any = { ...att };
        if (include?.exam) res.exam = store.exams.find((e) => e.id === att.examId);
        if (include?.responses) res.responses = store.responses.filter((r) => r.attemptId === att.id);
        return res;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = store.attempts.findIndex((a) => a.id === where.id);
        store.attempts[idx] = { ...store.attempts[idx], ...data };
        return store.attempts[idx];
      }),
    },
    participantResult: {
      findUnique: vi.fn(async ({ where }: any) => {
        if (where.attemptId) {
          return store.results.find((r) => r.attemptId === where.attemptId) ?? null;
        }
        return (
          store.results.find(
            (r) => r.examId === where.examId_memberId.examId && r.memberId === where.examId_memberId.memberId
          ) ?? null
        );
      }),
      findMany: vi.fn(async ({ where }: any) =>
        store.results.filter((r) => {
          if (where.memberId && r.memberId !== where.memberId) return false;
          if (where.examId && r.examId !== where.examId) return false;
          if (where.teamId && r.teamId !== where.teamId) return false;
          return true;
        })
      ),
      create: vi.fn(async ({ data }: any) => {
        if (store.results.some((r) => r.attemptId === data.attemptId)) {
          throw new Prisma.PrismaClientKnownRequestError('Duplicate', {
            code: 'P2002',
            clientVersion: '6.19.3',
          });
        }
        const created = { id: `res-${store.results.length + 1}`, ...data, evaluatedAt: new Date() };
        store.results.push(created);
        return created;
      }),
    },
    teamQuizResult: {
      findUnique: vi.fn(async ({ where }: any) =>
        store.teamResults.find(
          (r) => r.examId === where.examId_teamId.examId && r.teamId === where.examId_teamId.teamId
        ) ?? null
      ),
      findMany: vi.fn(async ({ where }: any) =>
        store.teamResults
          .filter((r) => r.examId === where.examId && (!where.status || r.status === where.status))
          .map((r) => ({ ...r, team: store.teams.find((t) => t.id === r.teamId) }))
          .sort((a, b) => (b.averageScore ?? 0) - (a.averageScore ?? 0))
      ),
      upsert: vi.fn(async ({ where, update, create }: any) => {
        const idx = store.teamResults.findIndex(
          (r) => r.examId === where.examId_teamId.examId && r.teamId === where.examId_teamId.teamId
        );
        if (idx >= 0) {
          store.teamResults[idx] = { ...store.teamResults[idx], ...update };
          return store.teamResults[idx];
        }
        const created = { id: `tres-${store.teamResults.length + 1}`, ...create };
        store.teamResults.push(created);
        return created;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = store.teamResults.findIndex((r) => r.id === where.id);
        store.teamResults[idx] = { ...store.teamResults[idx], ...data };
        return store.teamResults[idx];
      }),
    },
  };
  return { prisma: prismaMock };
});

import { createApp } from '../src/app.js';
import {
  evaluateParticipantAttempt,
  aggregateTeamQuizResult,
  recalculateTeamRankings,
} from '../src/participant/participant.scoring.service.js';
import {
  PARTICIPANT_SESSION_COOKIE_NAME,
  signParticipantSessionToken,
} from '../src/participant/participant.auth.middleware.js';

describe('Phase 5 — Scoring, 3-Member Aggregation, Ranking & Publication', () => {
  const app = createApp();
  let c1 = '';

  beforeEach(() => {
    store.teams.length = 0;
    store.members.length = 0;
    store.credentials.length = 0;
    store.exams.length = 0;
    store.questions.length = 0;
    store.attempts.length = 0;
    store.responses.length = 0;
    store.results.length = 0;
    store.teamResults.length = 0;

    store.teams.push({ id: 'team-1', teamCode: 'CTQ-111111', name: 'SnowCoders', status: 'APPROVED' });
    store.members.push(
      { id: 'm1', teamId: 'team-1', fullName: 'M1', email: 'm1@test.edu', isCaptain: true },
      { id: 'm2', teamId: 'team-1', fullName: 'M2', email: 'm2@test.edu', isCaptain: false },
      { id: 'm3', teamId: 'team-1', fullName: 'M3', email: 'm3@test.edu', isCaptain: false }
    );
    store.credentials.push({
      id: 'cred-1',
      memberId: 'm1',
      teamId: 'team-1',
      email: 'm1@test.edu',
      memberPosition: 1,
      isActive: true,
    });
    store.exams.push({
      id: 'exam-1',
      title: 'CTQ 2026',
      negativeMarkingEnabled: true,
      negativeMarkFraction: 0.25,
      resultsPublished: false,
    });
    store.questions.push(
      {
        id: 'q1',
        marks: 4,
        options: [
          { id: 'o1a', isCorrect: true },
          { id: 'o1b', isCorrect: false },
        ],
      },
      {
        id: 'q2',
        marks: 4,
        options: [
          { id: 'o2a', isCorrect: true },
          { id: 'o2b', isCorrect: false },
        ],
      },
      {
        id: 'q3',
        marks: 2,
        options: [
          { id: 'o3a', isCorrect: true },
          { id: 'o3b', isCorrect: false },
        ],
      }
    );

    const token = signParticipantSessionToken({
      scope: 'PARTICIPANT_PORTAL',
      credentialId: 'cred-1',
      memberId: 'm1',
      teamId: 'team-1',
      email: 'm1@test.edu',
      memberPosition: 1,
    });
    c1 = `${PARTICIPANT_SESSION_COOKIE_NAME}=${token}`;
  });

  it('evaluates positive, negative, and unanswered marks idempotently and rejects IN_PROGRESS attempts', async () => {
    store.attempts.push({
      id: 'att-inprog',
      examId: 'exam-1',
      teamId: 'team-1',
      memberId: 'm1',
      status: 'IN_PROGRESS',
      questionOrderJson: JSON.stringify([{ questionId: 'q1', optionIds: ['o1a', 'o1b'] }]),
    });
    await expect(evaluateParticipantAttempt('att-inprog')).rejects.toThrow(
      'Cannot evaluate an in-progress attempt'
    );

    store.attempts[0].status = 'SUBMITTED';
    store.attempts[0].questionOrderJson = JSON.stringify([
      { questionId: 'q1', optionIds: ['o1a', 'o1b'] },
      { questionId: 'q2', optionIds: ['o2a', 'o2b'] },
      { questionId: 'q3', optionIds: ['o3a', 'o3b'] },
    ]);
    // q1 correct (+4), q2 incorrect (-1), q3 unanswered (0) => total 3
    store.responses.push(
      { attemptId: 'att-inprog', questionId: 'q1', selectedOptionId: 'o1a' },
      { attemptId: 'att-inprog', questionId: 'q2', selectedOptionId: 'o2b' }
    );

    const res1 = await evaluateParticipantAttempt('att-inprog');
    expect(res1.totalScore).toBe(3);
    expect(res1.marksObtained).toBe(4);
    expect(res1.negativeMarks).toBe(1);
    expect(res1.correctCount).toBe(1);
    expect(res1.incorrectCount).toBe(1);
    expect(res1.unansweredCount).toBe(1);

    // Idempotent retry
    const res2 = await evaluateParticipantAttempt('att-inprog');
    expect(res2.id).toBe(res1.id);
    expect(store.results).toHaveLength(1);
  });

  it('keeps team PENDING until all 3 members are evaluated and sums M1+M2+M3 on completion', async () => {
    store.results.push(
      { id: 'r1', attemptId: 'a1', examId: 'exam-1', teamId: 'team-1', memberId: 'm1', totalScore: 80 },
      { id: 'r2', attemptId: 'a2', examId: 'exam-1', teamId: 'team-1', memberId: 'm2', totalScore: 90 }
    );

    const pending = await aggregateTeamQuizResult('exam-1', 'team-1');
    expect(pending.status).toBe('PENDING');
    expect(pending.submittedMembersCount).toBe(2);
    expect(pending.averageScore).toBeNull();

    store.results.push({
      id: 'r3',
      attemptId: 'a3',
      examId: 'exam-1',
      teamId: 'team-1',
      memberId: 'm3',
      totalScore: 70,
    });

    const completed = await aggregateTeamQuizResult('exam-1', 'team-1');
    expect(completed.status).toBe('COMPLETED');
    expect(completed.submittedMembersCount).toBe(3);
    expect(completed.averageScore).toBe(240);
  });

  it('applies competition ranking (1, 2, 2, 4) and excludes PENDING teams', async () => {
    store.teamResults.push(
      { id: 'tr-a', examId: 'exam-1', teamId: 't-a', status: 'COMPLETED', averageScore: 280 },
      { id: 'tr-b', examId: 'exam-1', teamId: 't-b', status: 'COMPLETED', averageScore: 260 },
      { id: 'tr-c', examId: 'exam-1', teamId: 't-c', status: 'COMPLETED', averageScore: 260 },
      { id: 'tr-d', examId: 'exam-1', teamId: 't-d', status: 'COMPLETED', averageScore: 240 },
      { id: 'tr-p', examId: 'exam-1', teamId: 't-p', status: 'PENDING', averageScore: null }
    );

    const ranked = await recalculateTeamRankings('exam-1');
    expect(ranked.map((r) => r.rank)).toEqual([1, 2, 2, 4]);
    expect(store.teamResults.find((t) => t.id === 'tr-p')?.rank).toBeUndefined();
  });

  it('blocks unpublished results/leaderboard and returns published results to authorized participant', async () => {
    store.results.push({
      id: 'r1',
      attemptId: 'a1',
      examId: 'exam-1',
      teamId: 'team-1',
      memberId: 'm1',
      correctCount: 4,
      incorrectCount: 1,
      unansweredCount: 0,
      totalScore: 80,
      maxMarks: 100,
      accuracy: 80,
      evaluatedAt: new Date(),
    });

    const unpub = await request(app).get('/api/participant/results/exam-1').set('Cookie', [c1]);
    expect(unpub.status).toBe(403);

    const unpubLb = await request(app).get('/api/participant/leaderboard/exam-1').set('Cookie', [c1]);
    expect(unpubLb.status).toBe(403);

    store.exams[0].resultsPublished = true;
    const pub = await request(app).get('/api/participant/results/exam-1').set('Cookie', [c1]);
    expect(pub.status).toBe(200);
    expect(pub.body.result.totalScore).toBe(80);
  });
});
