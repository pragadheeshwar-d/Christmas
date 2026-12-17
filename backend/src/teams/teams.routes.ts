import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../database/prisma.js';
import { requireAuth, requireParticipant } from '../middleware/auth.js';

export const teamsRouter = Router();

const memberSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(100),
  rollNumber: z.string().trim().min(1, 'Roll number is required').max(50),
  department: z.string().trim().min(1, 'Department is required').max(100),
  email: z
    .string()
    .trim()
    .email('Valid email address is required')
    .refine((val) => val.toLowerCase().endsWith('@kce.ac.in'), {
      message: 'Only @kce.ac.in email addresses are allowed',
    }),
});

const registerTeamSchema = z.object({
  teamName: z.string().trim().min(2, 'Team name is required').max(80),
  teamLead: memberSchema,
  member1: memberSchema,
  member2: memberSchema,
  declaration: z.literal(true, {
    errorMap: () => ({ message: 'You must accept the declaration to register' }),
  }),
});

function generateTeamCode(): string {
  const hex = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CTQ-${hex}`;
}

teamsRouter.post('/register', async (req, res, next) => {
  try {
    const data = registerTeamSchema.parse(req.body);
    const normalizedTeamName = data.teamName.trim();
    const leadEmail = data.teamLead.email.toLowerCase();
    const member1Email = data.member1.email.toLowerCase();
    const member2Email = data.member2.email.toLowerCase();

    const emails = [leadEmail, member1Email, member2Email];
    if (new Set(emails).size !== emails.length) {
      res.status(400).json({ error: 'All three team members must have distinct email addresses' });
      return;
    }

    const existingTeam = await prisma.team.findFirst({
      where: { name: { equals: normalizedTeamName, mode: 'insensitive' } },
    });
    if (existingTeam) {
      res.status(409).json({ error: 'A team with this name is already registered' });
      return;
    }

    const existingUser = await prisma.user.findUnique({ where: { email: leadEmail } });
    if (existingUser) {
      res.status(409).json({ error: 'Team Lead email is already registered' });
      return;
    }

    const existingMember = await prisma.teamMember.findFirst({
      where: { email: { in: emails } },
    });
    if (existingMember) {
      res.status(409).json({ error: `Email ${existingMember.email} is already registered in another team` });
      return;
    }

    const passwordHash = await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10);
    const teamCode = generateTeamCode();

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: leadEmail,
          passwordHash,
          role: 'PARTICIPANT',
          fullName: data.teamLead.fullName,
        },
      });

      const team = await tx.team.create({
        data: {
          teamCode,
          name: normalizedTeamName,
          institution: 'Same College',
          captainId: user.id,
          captainPhone: data.teamLead.rollNumber,
          status: 'PENDING',
          members: {
            create: [
              {
                fullName: data.teamLead.fullName,
                email: leadEmail,
                phone: `${data.teamLead.rollNumber} | ${data.teamLead.department}`,
                isCaptain: true,
              },
              {
                fullName: data.member1.fullName,
                email: member1Email,
                phone: `${data.member1.rollNumber} | ${data.member1.department}`,
                isCaptain: false,
              },
              {
                fullName: data.member2.fullName,
                email: member2Email,
                phone: `${data.member2.rollNumber} | ${data.member2.department}`,
                isCaptain: false,
              },
            ],
          },
        },
        include: { members: true },
      });

      return team;
    });

    res.status(201).json({
      message: 'Team registered successfully. Awaiting organizer approval.',
      team: {
        id: created.id,
        teamCode: created.teamCode,
        name: created.name,
        institution: created.institution,
        status: created.status,
        members: created.members.map((m) => ({
          id: m.id,
          fullName: m.fullName,
          email: m.email,
          isCaptain: m.isCaptain,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

teamsRouter.get('/me', requireAuth, requireParticipant, async (req, res, next) => {
  try {
    const team = await prisma.team.findUnique({
      where: { id: req.user!.teamId },
      include: {
        members: {
          select: {
            id: true,
            fullName: true,
            email: true,
            phone: true,
            isCaptain: true,
          },
        },
      },
    });

    if (!team) {
      res.status(404).json({ error: 'Team not found' });
      return;
    }

    res.json({ team });
  } catch (err) {
    next(err);
  }
});
