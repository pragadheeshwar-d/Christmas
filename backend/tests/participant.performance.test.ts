import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';

const mockPrisma = vi.hoisted(() => ({
  teamMember: {
    findUnique: vi.fn(),
  },
  team: {
    findUnique: vi.fn(),
  },
  participantCredential: {
    create: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
  },
  exam: {
    findUnique: vi.fn(),
  },
  participantAttempt: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
  question: {
    findMany: vi.fn(),
  },
}));

vi.mock('../src/database/prisma.js', () => ({
  prisma: mockPrisma,
}));

import { authenticateParticipant } from '../src/participant/participant.auth.service.js';
import {
  startParticipantExam,
  invalidateExamQuestionCache,
} from '../src/participant/participant.exam.service.js';

describe('Phase 8.2 — Performance & Concurrency Optimizations', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    invalidateExamQuestionCache();
    vi.useRealTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('1. Native bcrypt authentication & concurrency', () => {
    it('verifies existing $2a$10$ bcryptjs-compatible hashes', async () => {
      const legacyHash = await bcrypt.hash('CTQ-123456', 10);
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        id: 'mem-1',
        email: 'alice@example.com',
        fullName: 'Alice',
        isCaptain: true,
        team: {
          id: 'team-1',
          teamCode: 'CTQ-123456',
          teamName: 'SnowCoders',
          status: 'APPROVED',
          members: [{ id: 'mem-1' }],
        },
        participantCredential: {
          id: 'cred-1',
          memberId: 'mem-1',
          passwordHash: legacyHash,
          memberPosition: 1,
          isActive: true,
        },
      });
      mockPrisma.participantCredential.update.mockResolvedValue({
        id: 'cred-1',
        memberId: 'mem-1',
        passwordHash: legacyHash,
        memberPosition: 1,
        isActive: true,
      });

      const result = await authenticateParticipant('Alice@Example.com', 'ctq-123456');
      expect(result.memberId).toBe('mem-1');
      expect(result.teamCode).toBe('CTQ-123456');
      expect(mockPrisma.participantCredential.update).toHaveBeenCalledTimes(1);
    });

    it('rejects invalid credentials without creating a credential', async () => {
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        id: 'mem-1',
        email: 'alice@example.com',
        fullName: 'Alice',
        isCaptain: true,
        team: {
          id: 'team-1',
          teamCode: 'CTQ-123456',
          teamName: 'SnowCoders',
          status: 'APPROVED',
          members: [{ id: 'mem-1' }],
        },
        participantCredential: null,
      });

      await expect(authenticateParticipant('alice@example.com', 'WRONG-ID')).rejects.toThrow(
        'Invalid email or Team ID',
      );
      expect(mockPrisma.participantCredential.create).not.toHaveBeenCalled();
    });

    it('handles concurrent first-login P2002 race idempotently', async () => {
      const hash = await bcrypt.hash('CTQ-123456', 10);
      mockPrisma.teamMember.findUnique.mockResolvedValue({
        id: 'mem-2',
        email: 'bob@example.com',
        fullName: 'Bob',
        isCaptain: false,
        team: {
          id: 'team-1',
          teamCode: 'CTQ-123456',
          teamName: 'SnowCoders',
          status: 'APPROVED',
          members: [{ id: 'mem-1' }, { id: 'mem-2' }],
        },
        participantCredential: null,
      });

      mockPrisma.participantCredential.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: '6.4.1',
        }),
      );
      mockPrisma.participantCredential.findUnique.mockResolvedValue({
        id: 'cred-2',
        memberId: 'mem-2',
        passwordHash: hash,
        memberPosition: 2,
        isActive: true,
      });

      const result = await authenticateParticipant('bob@example.com', 'CTQ-123456');
      expect(result.credentialId).toBe('cred-2');
      expect(result.memberPosition).toBe(2);
    });
  });

  describe('2. Exam start optimization & question cache', () => {
    const participant = {
      credentialId: 'cred-1',
      memberId: 'mem-1',
      teamId: 'team-1',
      email: 'alice@example.com',
      fullName: 'Alice',
      teamCode: 'CTQ-123456',
      teamName: 'SnowCoders',
      memberPosition: 1,
    };

    const liveExam = {
      id: 'exam-1',
      title: 'Round 1',
      status: 'LIVE',
      scheduledStartAt: null,
      scheduledEndAt: null,
      durationMinutes: 30,
      resultsPublished: false,
    };

    it('caches exam questions across starts, coalesces concurrent misses, and invalidates on TTL or explicit clear', async () => {
      mockPrisma.team.findUnique.mockResolvedValue({ id: 'team-1', status: 'APPROVED' });
      mockPrisma.exam.findUnique.mockResolvedValue(liveExam);
      mockPrisma.participantAttempt.findUnique.mockResolvedValue(null);
      mockPrisma.question.findMany.mockResolvedValue([
        { id: 'q1', options: [{ id: 'o1' }, { id: 'o2' }] },
        { id: 'q2', options: [{ id: 'o3' }, { id: 'o4' }] },
      ]);
      mockPrisma.participantAttempt.create.mockImplementation(async ({ data }) => ({
        id: `att-${data.memberId}`,
        ...data,
      }));

      // Concurrent starts for 3 different members on the same exam -> 1 DB question query (singleflight)
      const [r1, r2, r3] = await Promise.all([
        startParticipantExam({ ...participant, memberId: 'mem-1' }, 'exam-1'),
        startParticipantExam({ ...participant, memberId: 'mem-2' }, 'exam-1'),
        startParticipantExam({ ...participant, memberId: 'mem-3' }, 'exam-1'),
      ]);

      expect(r1.attempt.id).toBe('att-mem-1');
      expect(r2.attempt.id).toBe('att-mem-2');
      expect(r3.attempt.id).toBe('att-mem-3');
      expect(mockPrisma.question.findMany).toHaveBeenCalledTimes(1);

      // Subsequent start within TTL hits cache
      await startParticipantExam({ ...participant, memberId: 'mem-4' }, 'exam-1');
      expect(mockPrisma.question.findMany).toHaveBeenCalledTimes(1);

      // Explicit invalidation forces reload
      invalidateExamQuestionCache('exam-1');
      await startParticipantExam({ ...participant, memberId: 'mem-5' }, 'exam-1');
      expect(mockPrisma.question.findMany).toHaveBeenCalledTimes(2);

      // TTL expiration (30s) forces reload
      vi.useFakeTimers();
      vi.advanceTimersByTime(31_000);
      await startParticipantExam({ ...participant, memberId: 'mem-6' }, 'exam-1');
      expect(mockPrisma.question.findMany).toHaveBeenCalledTimes(3);
    });

    it('handles concurrent P2002 on startParticipantExam idempotently', async () => {
      mockPrisma.team.findUnique.mockResolvedValue({ id: 'team-1', status: 'APPROVED' });
      mockPrisma.exam.findUnique.mockResolvedValue(liveExam);
      mockPrisma.participantAttempt.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce({
          id: 'att-existing',
          examId: 'exam-1',
          status: 'IN_PROGRESS',
          startedAt: new Date(),
          expiresAt: new Date(Date.now() + 600_000),
        });
      mockPrisma.question.findMany.mockResolvedValue([
        { id: 'q1', options: [{ id: 'o1' }, { id: 'o2' }] },
      ]);
      mockPrisma.participantAttempt.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: '6.4.1',
        }),
      );

      const res = await startParticipantExam(participant, 'exam-1');
      expect(res.attempt.id).toBe('att-existing');
    });
  });
});
