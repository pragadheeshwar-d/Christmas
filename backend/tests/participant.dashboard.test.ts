import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';

const store = vi.hoisted(() => ({
  teams: [] as any[],
  members: [] as any[],
  credentials: [] as any[],
  exams: [] as any[],
  attempts: [] as any[],
  teamResults: [] as any[],
}));

vi.mock('../src/database/prisma.js', () => ({
  prisma: {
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
      findUnique: vi.fn(async ({ where }: any) => {
        const team = store.teams.find((t) => t.id === where.id);
        if (!team) return null;
        const members = store.members.filter((m) => m.teamId === team.id);
        return { ...team, members };
      }),
    },
    exam: {
      findFirst: vi.fn(async () => {
        const exam = store.exams[0];
        if (!exam) return null;
        return { ...exam, _count: { questions: 5 } };
      }),
    },
    participantAttempt: {
      findUnique: vi.fn(async ({ where }: any) => {
        const { examId, memberId } = where.examId_memberId;
        return store.attempts.find((a) => a.examId === examId && a.memberId === memberId) ?? null;
      }),
      findMany: vi.fn(async ({ where }: any) =>
        store.attempts.filter((a) => a.examId === where.examId && a.teamId === where.teamId)
      ),
    },
    teamQuizResult: {
      findUnique: vi.fn(async ({ where }: any) => {
        const { examId, teamId } = where.examId_teamId;
        return store.teamResults.find((r) => r.examId === examId && r.teamId === teamId) ?? null;
      }),
    },
  },
}));

import { createApp } from '../src/app.js';
import {
  PARTICIPANT_SESSION_COOKIE_NAME,
  signParticipantSessionToken,
} from '../src/participant/participant.auth.middleware.js';

describe('Phase 3 — Participant Dashboard & Availability APIs', () => {
  const app = createApp();
  let m1Cookie = '';

  beforeEach(() => {
    store.teams.length = 0;
    store.members.length = 0;
    store.credentials.length = 0;
    store.exams.length = 0;
    store.attempts.length = 0;
    store.teamResults.length = 0;

    store.teams.push(
      { id: 'team-1', teamCode: 'CTQ-111111', name: 'SnowCoders', status: 'APPROVED' },
      { id: 'team-2', teamCode: 'CTQ-222222', name: 'OtherTeam', status: 'APPROVED' }
    );
    store.members.push(
      { id: 'm1', teamId: 'team-1', fullName: 'M1', email: 'm1@test.edu', isCaptain: true },
      { id: 'm2', teamId: 'team-1', fullName: 'M2', email: 'm2@test.edu', isCaptain: false },
      { id: 'm3', teamId: 'team-1', fullName: 'M3', email: 'm3@test.edu', isCaptain: false },
      { id: 'm4', teamId: 'team-2', fullName: 'Other', email: 'o@test.edu', isCaptain: true }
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
      description: 'Qualifier',
      durationMinutes: 40,
      totalMarks: 100,
      status: 'LIVE',
      scheduledStartAt: null,
      scheduledEndAt: null,
      resultsPublished: false,
    });

    const token = signParticipantSessionToken({
      scope: 'PARTICIPANT_PORTAL',
      credentialId: 'cred-1',
      memberId: 'm1',
      teamId: 'team-1',
      email: 'm1@test.edu',
      memberPosition: 1,
    });
    m1Cookie = `${PARTICIPANT_SESSION_COOKIE_NAME}=${token}`;
  });

  it('rejects unauthenticated dashboard requests', async () => {
    const res = await request(app).get('/api/participant/dashboard');
    expect(res.status).toBe(401);
  });

  it('returns authenticated dashboard with team members and hides other teams', async () => {
    store.attempts.push({
      id: 'att-2',
      examId: 'exam-1',
      teamId: 'team-1',
      memberId: 'm2',
      status: 'EVALUATED',
      expiresAt: new Date(Date.now() + 60_000),
    });

    const res = await request(app).get('/api/participant/dashboard').set('Cookie', [m1Cookie]);
    expect(res.status).toBe(200);
    expect(res.body.participant.email).toBe('m1@test.edu');
    expect(res.body.team.id).toBe('team-1');
    expect(res.body.team.members).toHaveLength(3);
    expect(res.body.teamProgress.completedMembers).toBe(1);
    expect(res.body.teamProgress.completionStatus).toBe('PENDING');
    expect(res.body.quiz.availability).toBe('ACTIVE');
    expect(res.body.quiz.canStart).toBe(true);
  });

  it('computes DRAFT, SCHEDULED, LIVE, and CLOSED exam availability accurately', async () => {
    store.exams[0].status = 'DRAFT';
    let res = await request(app).get('/api/participant/dashboard').set('Cookie', [m1Cookie]);
    expect(res.body.quiz.availability).toBe('NOT_STARTED');
    expect(res.body.quiz.canStart).toBe(false);

    store.exams[0].status = 'SCHEDULED';
    res = await request(app).get('/api/participant/dashboard').set('Cookie', [m1Cookie]);
    expect(res.body.quiz.availability).toBe('WAITING');
    expect(res.body.quiz.canStart).toBe(false);

    store.exams[0].status = 'CLOSED';
    res = await request(app).get('/api/participant/dashboard').set('Cookie', [m1Cookie]);
    expect(res.body.quiz.availability).toBe('ENDED');
    expect(res.body.quiz.canStart).toBe(false);

    store.exams[0].status = 'LIVE';
    res = await request(app).get('/api/participant/dashboard').set('Cookie', [m1Cookie]);
    expect(res.body.quiz.availability).toBe('ACTIVE');
    expect(res.body.quiz.canStart).toBe(true);
  });

  it('returns team info via GET /api/participant/team', async () => {
    const res = await request(app).get('/api/participant/team').set('Cookie', [m1Cookie]);
    expect(res.status).toBe(200);
    expect(res.body.team.teamCode).toBe('CTQ-111111');
    expect(res.body.currentParticipant.memberId).toBe('m1');
  });
});
