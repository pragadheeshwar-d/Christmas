import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../database/prisma.js';
import { ParticipantSessionPayload } from './participant.types.js';

export const PARTICIPANT_SESSION_COOKIE_NAME = 'ctq_participant_session';
export const PARTICIPANT_SESSION_MAX_AGE_MS = 12 * 60 * 60 * 1000;

export function signParticipantSessionToken(payload: ParticipantSessionPayload): string {
  return jwt.sign(payload, env.SESSION_SECRET, { expiresIn: '12h' });
}

export function verifyParticipantSessionToken(token: string): ParticipantSessionPayload | null {
  try {
    const decoded = jwt.verify(token, env.SESSION_SECRET) as Partial<ParticipantSessionPayload>;
    if (
      decoded.scope !== 'PARTICIPANT_PORTAL' ||
      !decoded.credentialId ||
      !decoded.memberId ||
      !decoded.teamId ||
      !decoded.email
    ) {
      return null;
    }
    return decoded as ParticipantSessionPayload;
  } catch {
    return null;
  }
}

export async function requireParticipantPortalAuth(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cookieToken = req.cookies?.[PARTICIPANT_SESSION_COOKIE_NAME];
    if (!cookieToken || typeof cookieToken !== 'string') {
      res.status(401).json({ error: 'Participant authentication required' });
      return;
    }

    const payload = verifyParticipantSessionToken(cookieToken);
    if (!payload) {
      res.status(401).json({ error: 'Invalid or expired participant session' });
      return;
    }

    const credential = await prisma.participantCredential.findUnique({
      where: { id: payload.credentialId },
      include: {
        member: { select: { id: true, fullName: true, email: true, teamId: true } },
        team: { select: { id: true, teamCode: true, name: true, status: true } },
      },
    });

    if (
      !credential ||
      !credential.isActive ||
      credential.memberId !== payload.memberId ||
      credential.teamId !== payload.teamId ||
      credential.team.status !== 'APPROVED'
    ) {
      res.status(401).json({ error: 'Participant session is no longer valid' });
      return;
    }

    req.participant = {
      credentialId: credential.id,
      memberId: credential.member.id,
      teamId: credential.team.id,
      email: credential.email,
      fullName: credential.member.fullName,
      teamCode: credential.team.teamCode,
      teamName: credential.team.name,
      memberPosition: credential.memberPosition,
    };

    next();
  } catch (err) {
    next(err);
  }
}
