import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../database/prisma.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';

export const cmsRouter = Router();

// Default CMS content so the public site works immediately before any edits
const DEFAULT_SECTIONS: Record<string, any> = {
  hero: {
    badge: 'Christmas Quiz 2026',
    titleTop: 'Christmas',
    titleBottom: 'Quiz',
    subtitle: 'Test Your Knowledge. Celebrate the Spirit!',
    description:
      'Celebrate the magic of Christmas with an exciting online quiz competition. Bring your teammates together, challenge your knowledge, and enjoy a festive experience filled with fun, learning, and friendly competition.',
    dateLabel: 'Dec 25, 2026',
    dayLabel: 'Friday',
    timeLabel: '4:00 PM – 6:00 PM',
    timeZone: '(IST)',
    modeLabel: 'Online Event',
    platformLabel: 'Live Portal',
    primaryBtnText: 'Register Your Team',
    primaryBtnLink: '/register',
  },
  event_details: {
    eventName: 'Christmas Quiz 2026',
    tagline: 'Test Your Knowledge. Celebrate the Spirit!',
    description: 'Annual online team-based Christmas Quiz competition.',
    eventDate: 'December 25, 2026',
    day: 'Friday',
    startTime: '4:00 PM',
    endTime: '6:00 PM',
    timeZone: 'IST',
    mode: 'Online Event',
    platform: 'Live Portal',
    status: 'OPEN',
  },
  about: {
    heading: 'About the Event',
    intro:
      'The Christmas Quiz is an exciting team-based competition designed to bring students together through knowledge, teamwork, and creativity.',
    description:
      'Form a team of three, participate in interesting quiz challenges, and showcase your knowledge while enjoying the Christmas spirit.',
  },
  contact: {
    heading: "We're Here to Help!",
    description:
      'Have questions or need assistance regarding registration or the event? Feel free to contact the organizing team.',
    email: 'christmasquiz@event.com',
    phone: '+91 98765 43210',
    organizerName: 'Christmas Quiz Organizing Committee',
  },
  registration_settings: {
    isOpen: true,
    deadline: '2026-12-24T23:59',
    closedMessage: 'Team registration is currently closed.',
    confirmationMessage: 'Your three-member team is registered for Christmas Quiz 2026.',
  },
};

function requireCmsRole(allowedRoles: string[]) {
  return async (req: any, res: any, next: any) => {
    const user = await prisma.user.findUnique({ where: { id: req.user.userId } });
    if (!user || user.role !== 'ADMIN' || !user.isActive) {
      res.status(403).json({ error: 'Forbidden: inactive or non-admin account' });
      return;
    }
    const effectiveRole = user.adminRole ?? 'SUPER_ADMIN';
    if (!allowedRoles.includes(effectiveRole)) {
      res.status(403).json({ error: `Forbidden: requires ${allowedRoles.join(' or ')}` });
      return;
    }
    next();
  };
}

// ==========================================
// PUBLIC CMS ENDPOINT
// ==========================================
cmsRouter.get('/public', async (_req, res, next) => {
  try {
    const [sections, schedule, rules, instructions, announcements] = await Promise.all([
      prisma.cmsSection.findMany({ where: { isPublished: true } }),
      prisma.eventScheduleItem.findMany({
        where: { isPublished: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.eventRule.findMany({
        where: { isPublished: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.eventInstruction.findMany({
        where: { isPublished: true },
        orderBy: { sortOrder: 'asc' },
      }),
      prisma.announcement.findMany({
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    const sectionMap: Record<string, unknown> = { ...DEFAULT_SECTIONS };
    for (const s of sections) {
      if (s.publishedData) {
        sectionMap[s.slug] = s.publishedData;
      }
    }

    res.json({
      sections: sectionMap,
      schedule,
      rules,
      instructions,
      announcements,
    });
  } catch (err) {
    next(err);
  }
});

// ==========================================
// ADMIN CMS & MANAGEMENT ENDPOINTS
// ==========================================
cmsRouter.use('/admin', requireAuth, requireAdmin);

cmsRouter.get('/admin/sections', async (_req, res, next) => {
  try {
    const rows = await prisma.cmsSection.findMany();
    const map: Record<string, any> = {};
    for (const slug of Object.keys(DEFAULT_SECTIONS)) {
      const found = rows.find((r) => r.slug === slug);
      map[slug] = found ?? {
        slug,
        draftData: DEFAULT_SECTIONS[slug],
        publishedData: DEFAULT_SECTIONS[slug],
        isPublished: true,
        updatedAt: new Date().toISOString(),
      };
    }
    res.json({ sections: map });
  } catch (err) {
    next(err);
  }
});

cmsRouter.put(
  '/admin/sections/:slug/draft',
  requireCmsRole(['SUPER_ADMIN', 'EVENT_MANAGER', 'CONTENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      const { slug } = req.params;
      const { data } = req.body;
      const section = await prisma.cmsSection.upsert({
        where: { slug },
        update: { draftData: data, updatedById: req.user.userId },
        create: {
          slug,
          draftData: data,
          publishedData: DEFAULT_SECTIONS[slug] ?? data,
          isPublished: true,
          updatedById: req.user.userId,
        },
      });
      res.json({ section });
    } catch (err) {
      next(err);
    }
  }
);

cmsRouter.post(
  '/admin/sections/:slug/publish',
  requireCmsRole(['SUPER_ADMIN', 'EVENT_MANAGER', 'CONTENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      const { slug } = req.params;
      const existing = await prisma.cmsSection.findUnique({ where: { slug } });
      const dataToPublish = req.body?.data ?? existing?.draftData ?? DEFAULT_SECTIONS[slug];

      const section = await prisma.$transaction(async (tx) => {
        const updated = await tx.cmsSection.upsert({
          where: { slug },
          update: {
            draftData: dataToPublish,
            publishedData: dataToPublish,
            isPublished: true,
            updatedById: req.user.userId,
          },
          create: {
            slug,
            draftData: dataToPublish,
            publishedData: dataToPublish,
            isPublished: true,
            updatedById: req.user.userId,
          },
        });

        await tx.contentVersion.create({
          data: {
            sectionSlug: slug,
            data: dataToPublish,
            action: 'PUBLISH',
            createdById: req.user.userId,
          },
        });

        await tx.adminAuditLog.create({
          data: {
            adminId: req.user.userId,
            action: 'CMS_PUBLISH',
            targetId: slug,
            details: `Published CMS section: ${slug}`,
          },
        });

        return updated;
      });

      res.json({ section });
    } catch (err) {
      next(err);
    }
  }
);

cmsRouter.get('/admin/sections/:slug/versions', async (req, res, next) => {
  try {
    const versions = await prisma.contentVersion.findMany({
      where: { sectionSlug: req.params.slug },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json({ versions });
  } catch (err) {
    next(err);
  }
});

// Schedule CRUD
cmsRouter.get('/admin/schedule', async (_req, res, next) => {
  try {
    const items = await prisma.eventScheduleItem.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

cmsRouter.post(
  '/admin/schedule',
  requireCmsRole(['SUPER_ADMIN', 'EVENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      const item = await prisma.eventScheduleItem.create({ data: req.body });
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  }
);

cmsRouter.put(
  '/admin/schedule/:id',
  requireCmsRole(['SUPER_ADMIN', 'EVENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      const item = await prisma.eventScheduleItem.update({
        where: { id: req.params.id },
        data: req.body,
      });
      res.json({ item });
    } catch (err) {
      next(err);
    }
  }
);

cmsRouter.delete(
  '/admin/schedule/:id',
  requireCmsRole(['SUPER_ADMIN', 'EVENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      await prisma.eventScheduleItem.delete({ where: { id: req.params.id } });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

// Rules CRUD
cmsRouter.get('/admin/rules', async (_req, res, next) => {
  try {
    const items = await prisma.eventRule.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

cmsRouter.post(
  '/admin/rules',
  requireCmsRole(['SUPER_ADMIN', 'CONTENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      const item = await prisma.eventRule.create({ data: req.body });
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  }
);

cmsRouter.delete(
  '/admin/rules/:id',
  requireCmsRole(['SUPER_ADMIN', 'CONTENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      await prisma.eventRule.delete({ where: { id: req.params.id } });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

// Instructions CRUD
cmsRouter.get('/admin/instructions', async (_req, res, next) => {
  try {
    const items = await prisma.eventInstruction.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

cmsRouter.post(
  '/admin/instructions',
  requireCmsRole(['SUPER_ADMIN', 'CONTENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      const item = await prisma.eventInstruction.create({ data: req.body });
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  }
);

cmsRouter.delete(
  '/admin/instructions/:id',
  requireCmsRole(['SUPER_ADMIN', 'CONTENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      await prisma.eventInstruction.delete({ where: { id: req.params.id } });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

// Announcements CRUD
cmsRouter.get('/admin/announcements', async (_req, res, next) => {
  try {
    const items = await prisma.announcement.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ items });
  } catch (err) {
    next(err);
  }
});

cmsRouter.post(
  '/admin/announcements',
  requireCmsRole(['SUPER_ADMIN', 'CONTENT_MANAGER', 'EVENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      const item = await prisma.announcement.create({
        data: {
          title: req.body.title,
          description: req.body.description,
          priority: req.body.priority ?? 'NORMAL',
          isPublished: Boolean(req.body.isPublished),
          publishedAt: req.body.isPublished ? new Date() : null,
        },
      });
      res.status(201).json({ item });
    } catch (err) {
      next(err);
    }
  }
);

cmsRouter.delete(
  '/admin/announcements/:id',
  requireCmsRole(['SUPER_ADMIN', 'CONTENT_MANAGER', 'EVENT_MANAGER']),
  async (req: any, res, next) => {
    try {
      await prisma.announcement.delete({ where: { id: req.params.id } });
      res.json({ ok: true });
    } catch (err) {
      next(err);
    }
  }
);

// Organizer Management (Super Admin only)
cmsRouter.get(
  '/admin/organizers',
  requireCmsRole(['SUPER_ADMIN']),
  async (_req, res, next) => {
    try {
      const organizers = await prisma.user.findMany({
        where: { role: 'ADMIN' },
        select: { id: true, email: true, fullName: true, adminRole: true, isActive: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      });
      res.json({ organizers });
    } catch (err) {
      next(err);
    }
  }
);

const createOrganizerSchema = z.object({
  fullName: z.string().trim().min(2),
  email: z.string().trim().email(),
  password: z.string().min(8),
  adminRole: z.enum(['SUPER_ADMIN', 'EVENT_MANAGER', 'REGISTRATION_MANAGER', 'CONTENT_MANAGER', 'VIEWER']),
});

cmsRouter.post(
  '/admin/organizers',
  requireCmsRole(['SUPER_ADMIN']),
  async (req: any, res, next) => {
    try {
      const data = createOrganizerSchema.parse(req.body);
      const passwordHash = await bcrypt.hash(data.password, 10);
      const organizer = await prisma.user.create({
        data: {
          fullName: data.fullName,
          email: data.email.toLowerCase(),
          passwordHash,
          role: 'ADMIN',
          adminRole: data.adminRole,
        },
        select: { id: true, email: true, fullName: true, adminRole: true, isActive: true },
      });
      res.status(201).json({ organizer });
    } catch (err) {
      next(err);
    }
  }
);

// Analytics & Reports (real database counts)
cmsRouter.get('/admin/analytics', async (_req, res, next) => {
  try {
    const [totalTeams, approvedTeams, pendingTeams, rejectedTeams, totalParticipants] =
      await Promise.all([
        prisma.team.count(),
        prisma.team.count({ where: { status: 'APPROVED' } }),
        prisma.team.count({ where: { status: 'PENDING' } }),
        prisma.team.count({ where: { status: 'REJECTED' } }),
        prisma.teamMember.count(),
      ]);

    res.json({
      totalTeams,
      approvedTeams,
      pendingTeams,
      rejectedTeams,
      totalParticipants,
    });
  } catch (err) {
    next(err);
  }
});
