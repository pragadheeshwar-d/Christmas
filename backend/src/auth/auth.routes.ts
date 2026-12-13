import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../database/prisma.js';
import { env } from '../config/env.js';
import {
  requireAuth,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from '../middleware/auth.js';

export const authRouter = Router();

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const normalizedEmail = email.trim().toLowerCase();

    const user = await prisma.user.findUnique({
      where: { email: normalizedEmail },
      include: { captainTeam: true },
    });

    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      if (user.captainTeam) {
        await prisma.activityLog.create({
          data: {
            teamId: user.captainTeam.id,
            eventType: 'FAILED_LOGIN_ATTEMPT',
            metadata: { email: normalizedEmail },
          },
        });
      }
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    if (user.role === 'PARTICIPANT') {
      if (!user.captainTeam) {
        res.status(403).json({ error: 'No team associated with this account' });
        return;
      }
      if (user.captainTeam.status === 'PENDING') {
        res.status(403).json({ error: 'Your team registration is pending organizer approval' });
        return;
      }
      if (user.captainTeam.status === 'REJECTED') {
        res.status(403).json({ error: 'Your team registration was not approved' });
        return;
      }
    }

    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      teamId: user.captainTeam?.id,
    });

    res.cookie(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.COOKIE_SECURE,
      maxAge: 12 * 60 * 60 * 1000,
      path: '/',
    });

    res.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        team: user.captainTeam
          ? {
              id: user.captainTeam.id,
              teamCode: user.captainTeam.teamCode,
              name: user.captainTeam.name,
              status: user.captainTeam.status,
            }
          : null,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  res.json({ ok: true });
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        captainTeam: {
          select: {
            id: true,
            teamCode: true,
            name: true,
            institution: true,
            status: true,
          },
        },
      },
    });

    if (!user) {
      res.status(401).json({ error: 'User not found' });
      return;
    }

    res.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
        team: user.captainTeam,
      },
    });
  } catch (err) {
    next(err);
  }
});
