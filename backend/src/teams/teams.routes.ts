import { Router } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { prisma } from '../database/prisma.js';
import { requireAuth, requireParticipant } from '../middleware/auth.js';

export const teamsRouter = Router();

const memberSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  phone: z.string().trim().min(7).max(20).optional(),
});

const registerTeamSchema = z.object({
  teamName: z.string().trim().min(2).max(80),
  institution: z.string().trim().min(2).max(120),
  captainName: z.string().trim().min(2).max(100),
  captainEmail: z.string().trim().email(),
  captainPhone: z.string().trim().min(7).max(20),
  password: z.string().min(8).max(100),
  member2: memberSchema,
  member3: memberSchema.optional(),
});

function generateTeamCode(): string {
  const hex = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `CTQ-${hex}`;
}

teamsRouter.post('/register', async (req, res, next) => {
  try {
    const data = registerTeamSchema.parse(req.body);
    const captainEmail = data.captainEmail.toLowerCase();
    const member2Email = data.member2.email.toLowerCase();
    const member3Email = data.member3?.email.toLowerCase();

    const emails = [captainEmail, member2Email, ...(member3Email ? [member3Email] : [])];
    if (new Set(emails).size !== emails.length) {
      res.status(400).json({ error: 'All team members must have distinct email addresses' });
      return;
    }

    const existingTeam = await prisma.team.findUnique({ where: { name: data.teamName } });
    if (existingTeam) {
      res.status(409).json({ error: 'A team with this name is already registered' });
      return;
    }

    const existingUser = await prisma.user.findUnique({ where: { email: captainEmail } });
    if (existingUser) {
      res.status(409).json({ error: 'Captain email is already registered' });
      return;
    }

    const existingMember = await prisma.teamMember.findFirst({
      where: { email: { in: emails } },
    });
    if (existingMember) {
      res.status(409).json({ error: `Email ${existingMember.email} is already registered in another team` });
      return;
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const teamCode = generateTeamCode();

    const created = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: captainEmail,
          passwordHash,
          role: 'PARTICIPANT',
          fullName: data.captainName,
        },
      });

      const team = await tx.team.create({
        data: {
          teamCode,
          name: data.teamName,
          institution: data.institution,
          captainId: user.id,
          captainPhone: data.captainPhone,
          status: 'PENDING',
          members: {
            create: [
              {
                fullName: data.captainName,
                email: captainEmail,
                phone: data.captainPhone,
                isCaptain: true,
              },
              {
                fullName: data.member2.fullName,
                email: member2Email,
                phone: data.member2.phone ?? null,
                isCaptain: false,
              },
              ...(data.member3
                ? [
                    {
                      fullName: data.member3.fullName,
                      email: member3Email!,
                      phone: data.member3.phone ?? null,
                      isCaptain: false,
                    },
                  ]
                : []),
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
