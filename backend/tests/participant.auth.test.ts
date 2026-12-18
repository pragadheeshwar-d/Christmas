import { describe, it, expect, beforeEach, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Prisma } from '@prisma/client';

// In-memory isolated test store (never touches production DB)
const store = vi.hoisted(() => ({
  teams: [] as any[],
  members: [] as any[],
  credentials: [] as any[],
}));

vi.mock('../src/database/prisma.js', () => {
  const prismaMock = {
    teamMember: {
      findUnique: vi.fn(async ({ where }: any) => {
        const member = store.members.find((m) => m.email === where.email);
        if (!member) return null;
        const team = store.teams.find((t) => t.id === member.teamId);
        const teamMembers = store.members
          .filter((m) => m.teamId === member.teamId)
          .sort((a, b) => Number(b.isCaptain) - Number(a.isCaptain));
        const cred = store.credentials.find((c) => c.memberId === member.id) ?? null;
        return {
          ...member,
          participantCredential: cred,
          team: team ? { ...team, members: teamMembers } : null,
        };
      }),
    },
    participantCredential: {
      findUnique: vi.fn(async ({ where }: any) => {
        const cred = store.credentials.find((c) =>
          where.id ? c.id === where.id : c.memberId === where.memberId
        );
        if (!cred) return null;
        const member = store.members.find((m) => m.id === cred.memberId);
        const team = store.teams.find((t) => t.id === cred.teamId);
        return { ...cred, member, team };
      }),
      create: vi.fn(async ({ data }: any) => {
        if (store.credentials.some((c) => c.memberId === data.memberId || c.email === data.email)) {
          throw new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
            code: 'P2002',
            clientVersion: '6.19.3',
          });
        }
        const created = {
          id: `cred-${store.credentials.length + 1}`,
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        store.credentials.push(created);
        return created;
      }),
      update: vi.fn(async ({ where, data }: any) => {
        const idx = store.credentials.findIndex((c) => c.id === where.id);
        store.credentials[idx] = { ...store.credentials[idx], ...data, updatedAt: new Date() };
        return store.credentials[idx];
      }),
    },
  };
  return { prisma: prismaMock };
});

import { createApp } from '../src/app.js';
import { env } from '../src/config/env.js';
import { signSessionToken, SESSION_COOKIE_NAME } from '../src/middleware/auth.js';
import { PARTICIPANT_SESSION_COOKIE_NAME } from '../src/participant/participant.auth.middleware.js';

describe('Phase 2 — Participant Authentication & Security', () => {
  const app = createApp();

  beforeEach(() => {
    store.teams.length = 0;
    store.members.length = 0;
    store.credentials.length = 0;

    store.teams.push(
      { id: 'team-approved', teamCode: 'CTQ-123456', name: 'SnowCoders', status: 'APPROVED' },
      { id: 'team-pending', teamCode: 'CTQ-PEND01', name: 'Pending Squad', status: 'PENDING' },
      { id: 'team-rejected', teamCode: 'CTQ-REJ001', name: 'Rejected Squad', status: 'REJECTED' }
    );

    store.members.push(
      { id: 'm1', teamId: 'team-approved', fullName: 'Member One', email: 'member1@example.com', isCaptain: true },
      { id: 'm2', teamId: 'team-approved', fullName: 'Member Two', email: 'member2@example.com', isCaptain: false },
      { id: 'm3', teamId: 'team-approved', fullName: 'Member Three', email: 'member3@example.com', isCaptain: false },
      { id: 'mp', teamId: 'team-pending', fullName: 'Pending Member', email: 'pending@example.com', isCaptain: true },
      { id: 'mr', teamId: 'team-rejected', fullName: 'Rejected Member', email: 'rejected@example.com', isCaptain: true }
    );
  });

  it('allows Member 1, Member 2, and Member 3 to log in independently and hashes Team ID', async () => {
    for (const [idx, email] of ['member1@example.com', 'member2@example.com', 'member3@example.com'].entries()) {
      const res = await request(app)
        .post('/api/participant/auth/login')
        .send({ email, password: 'CTQ-123456' });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.authenticated).toBe(true);
      expect(res.body.participant.email).toBe(email);
      expect(res.body.participant.memberPosition).toBe(idx + 1);
      expect(res.body.participant.passwordHash).toBeUndefined();
      expect(res.body.team.teamCode).toBe('CTQ-123456');

      const setCookie = res.headers['set-cookie']?.[0] ?? '';
      expect(setCookie).toContain(`${PARTICIPANT_SESSION_COOKIE_NAME}=`);
      expect(setCookie).toContain('HttpOnly');
    }

    expect(store.credentials).toHaveLength(3);
    for (const cred of store.credentials) {
      expect(cred.passwordHash).not.toBe('CTQ-123456');
      expect(await bcrypt.compare('CTQ-123456', cred.passwordHash)).toBe(true);
    }
  });

  it('handles concurrent first-login requests without duplicate credentials', async () => {
    const [r1, r2] = await Promise.all([
      request(app).post('/api/participant/auth/login').send({ email: 'member1@example.com', password: 'CTQ-123456' }),
      request(app).post('/api/participant/auth/login').send({ email: 'member1@example.com', password: 'CTQ-123456' }),
    ]);

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(store.credentials).toHaveLength(1);
  });

  it('returns generic 401 for unregistered email, wrong Team ID, or another team code', async () => {
    const badEmail = await request(app)
      .post('/api/participant/auth/login')
      .send({ email: 'nobody@example.com', password: 'CTQ-123456' });
    expect(badEmail.status).toBe(401);
    expect(badEmail.body.error).toBe('Invalid email or Team ID');

    const badPass = await request(app)
      .post('/api/participant/auth/login')
      .send({ email: 'member1@example.com', password: 'CTQ-WRONG1' });
    expect(badPass.status).toBe(401);
    expect(badPass.body.error).toBe('Invalid email or Team ID');

    const otherTeam = await request(app)
      .post('/api/participant/auth/login')
      .send({ email: 'member1@example.com', password: 'CTQ-PEND01' });
    expect(otherTeam.status).toBe(401);
    expect(otherTeam.body.error).toBe('Invalid email or Team ID');
  });

  it('rejects PENDING teams, REJECTED teams, and disabled credentials', async () => {
    const pend = await request(app)
      .post('/api/participant/auth/login')
      .send({ email: 'pending@example.com', password: 'CTQ-PEND01' });
    expect(pend.status).toBe(403);

    const rej = await request(app)
      .post('/api/participant/auth/login')
      .send({ email: 'rejected@example.com', password: 'CTQ-REJ001' });
    expect(rej.status).toBe(403);

    await request(app)
      .post('/api/participant/auth/login')
      .send({ email: 'member2@example.com', password: 'CTQ-123456' });
    store.credentials[0].isActive = false;

    const disabled = await request(app)
      .post('/api/participant/auth/login')
      .send({ email: 'member2@example.com', password: 'CTQ-123456' });
    expect(disabled.status).toBe(403);
  });

  it('validates /me session, rejects missing/invalid/expired/admin sessions, and clears cookie on logout', async () => {
    const loginRes = await request(app)
      .post('/api/participant/auth/login')
      .send({ email: 'member1@example.com', password: 'CTQ-123456' });
    const cookie = loginRes.headers['set-cookie']![0].split(';')[0];

    const meOk = await request(app).get('/api/participant/auth/me').set('Cookie', [cookie]);
    expect(meOk.status).toBe(200);
    expect(meOk.body.participant.email).toBe('member1@example.com');

    // Participant cookie cannot access admin routes
    const adminRes = await request(app).get('/api/admin/dashboard').set('Cookie', [cookie]);
    expect(adminRes.status).toBe(401);

    // Admin cookie cannot authenticate as participant
    const adminToken = signSessionToken({ userId: 'adm-1', email: 'admin@test.org', role: 'ADMIN' });
    const adminAsPart = await request(app)
      .get('/api/participant/auth/me')
      .set('Cookie', [`${SESSION_COOKIE_NAME}=${adminToken}`]);
    expect(adminAsPart.status).toBe(401);

    // Expired token rejected
    const expiredToken = jwt.sign(
      {
        scope: 'PARTICIPANT_PORTAL',
        credentialId: 'cred-1',
        memberId: 'm1',
        teamId: 'team-approved',
        email: 'member1@example.com',
        memberPosition: 1,
      },
      env.SESSION_SECRET,
      { expiresIn: -10 }
    );
    const expRes = await request(app)
      .get('/api/participant/auth/me')
      .set('Cookie', [`${PARTICIPANT_SESSION_COOKIE_NAME}=${expiredToken}`]);
    expect(expRes.status).toBe(401);

    // Disallowed Origin on logout rejected (CSRF check)
    const csrfRes = await request(app)
      .post('/api/participant/auth/logout')
      .set('Origin', 'https://evil.example.com');
    expect(csrfRes.status).toBe(403);

    // Valid logout clears cookie
    const logoutRes = await request(app).post('/api/participant/auth/logout').set('Cookie', [cookie]);
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.authenticated).toBe(false);
    expect(logoutRes.headers['set-cookie']?.[0]).toContain(`${PARTICIPANT_SESSION_COOKIE_NAME}=;`);
  });

  it('enforces login rate limiting after 20 requests per minute', async () => {
    const freshApp = createApp();
    let lastStatus = 200;
    for (let i = 0; i < 21; i++) {
      const r = await request(freshApp)
        .post('/api/participant/auth/login')
        .send({ email: 'nobody@example.com', password: 'CTQ-123456' });
      lastStatus = r.status;
    }
    expect(lastStatus).toBe(429);
  });
});
