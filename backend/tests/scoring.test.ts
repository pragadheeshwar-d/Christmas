import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { signSessionToken, SESSION_COOKIE_NAME } from '../src/middleware/auth.js';

describe('API Security & RBAC', () => {
  const app = createApp();

  it('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
  });

  it('rejects unauthenticated access to /api/auth/me', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  it('rejects participant access to /api/admin/dashboard', async () => {
    const token = signSessionToken({
      userId: 'user-1',
      email: 'captain@team.edu',
      role: 'PARTICIPANT',
      teamId: 'team-1',
    });

    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Cookie', [`${SESSION_COOKIE_NAME}=${token}`]);

    expect(res.status).toBe(403);
  });

  it('rejects invalid team registration with missing member2', async () => {
    const res = await request(app)
      .post('/api/teams/register')
      .send({
        teamName: 'Solo Squad',
        institution: 'Test College',
        captainName: 'Alice',
        captainEmail: 'alice@test.edu',
        captainPhone: '1234567890',
        password: 'Password123!',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Validation failed');
  });

  it('rejects participant access to question creation, scheduling, and tie-break creation', async () => {
    const token = signSessionToken({
      userId: 'user-1',
      email: 'captain@team.edu',
      role: 'PARTICIPANT',
      teamId: 'team-1',
    });
    const cookie = [`${SESSION_COOKIE_NAME}=${token}`];

    const qRes = await request(app).post('/api/admin/questions').set('Cookie', cookie).send({});
    expect(qRes.status).toBe(403);

    const sRes = await request(app).patch('/api/admin/exam/schedule').set('Cookie', cookie).send({});
    expect(sRes.status).toBe(403);

    const tbRes = await request(app).post('/api/admin/tiebreak/create').set('Cookie', cookie).send({});
    expect(tbRes.status).toBe(403);
  });
});
