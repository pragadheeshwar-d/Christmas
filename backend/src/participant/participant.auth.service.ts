import bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';
import { prisma } from '../database/prisma.js';
import { AppError } from '../middleware/errorHandler.js';

export interface VerifiedParticipantLogin {
  credentialId: string;
  memberId: string;
  teamId: string;
  email: string;
  fullName: string;
  teamCode: string;
  teamName: string;
  memberPosition: number;
}

export async function authenticateParticipant(
  rawEmail: string,
  rawPassword: string
): Promise<VerifiedParticipantLogin> {
  const email = rawEmail.trim().toLowerCase();
  const submittedCode = rawPassword.trim().toUpperCase();

  const member = await prisma.teamMember.findUnique({
    where: { email },
    include: {
      participantCredential: true,
      team: {
        include: {
          members: {
            select: { id: true },
            orderBy: [{ isCaptain: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }],
          },
        },
      },
    },
  });

  if (!member || !member.team) {
    throw new AppError(401, 'Invalid email or Team ID');
  }

  const expectedTeamCode = member.team.teamCode.trim().toUpperCase();
  const positionIdx = member.team.members.findIndex((m) => m.id === member.id);
  const memberPosition = positionIdx >= 0 ? positionIdx + 1 : member.isCaptain ? 1 : 2;

  let credential = member.participantCredential;

  if (!credential) {
    if (submittedCode !== expectedTeamCode) {
      throw new AppError(401, 'Invalid email or Team ID');
    }

    if (member.team.status !== 'APPROVED') {
      throw new AppError(403, 'Your team registration is not approved for quiz access');
    }

    const passwordHash = await bcrypt.hash(expectedTeamCode, 10);
    try {
      credential = await prisma.participantCredential.create({
        data: {
          memberId: member.id,
          teamId: member.team.id,
          email: member.email,
          passwordHash,
          memberPosition,
          isActive: true,
          lastLoginAt: new Date(),
        },
      });
    } catch (err) {
      // Handle concurrent first-login race idempotently
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        credential = await prisma.participantCredential.findUnique({
          where: { memberId: member.id },
        });
        if (!credential) {
          throw new AppError(401, 'Invalid email or Team ID');
        }
      } else {
        throw err;
      }
    }
  } else {
    const hashValid = await bcrypt.compare(submittedCode, credential.passwordHash);
    if (!hashValid || submittedCode !== expectedTeamCode) {
      throw new AppError(401, 'Invalid email or Team ID');
    }

    if (member.team.status !== 'APPROVED') {
      throw new AppError(403, 'Your team registration is not approved for quiz access');
    }

    if (!credential.isActive) {
      throw new AppError(403, 'Participant account is disabled');
    }

    credential = await prisma.participantCredential.update({
      where: { id: credential.id },
      data: { lastLoginAt: new Date() },
    });
  }

  return {
    credentialId: credential.id,
    memberId: member.id,
    teamId: member.team.id,
    email: member.email,
    fullName: member.fullName,
    teamCode: member.team.teamCode,
    teamName: member.team.name,
    memberPosition: credential.memberPosition,
  };
}
