import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface AuthPayload {
  userId: string;
  email: string;
  role: 'PARTICIPANT' | 'ADMIN';
  teamId?: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export const SESSION_COOKIE_NAME = 'ctq_session';

export function signSessionToken(payload: AuthPayload): string {
  return jwt.sign(payload, env.SESSION_SECRET, { expiresIn: '12h' });
}

export function verifySessionToken(token: string): AuthPayload | null {
  try {
    return jwt.verify(token, env.SESSION_SECRET) as AuthPayload;
  } catch {
    return null;
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  const cookieToken = req.cookies?.[SESSION_COOKIE_NAME];
  const authHeader = req.headers.authorization;
  const bearerToken =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : undefined;

  const token = cookieToken || bearerToken;
  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session' });
    return;
  }

  req.user = payload;
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'ADMIN') {
    res.status(403).json({ error: 'Organizer/Admin access required' });
    return;
  }
  next();
}

export function requireParticipant(req: Request, res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'PARTICIPANT' || !req.user.teamId) {
    res.status(403).json({ error: 'Participant team access required' });
    return;
  }
  next();
}
