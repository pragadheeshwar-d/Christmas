import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { authRouter } from './auth/auth.routes.js';
import { teamsRouter } from './teams/teams.routes.js';
import { examRouter } from './exams/exam.routes.js';
import { tiebreakRouter } from './exams/tiebreak.routes.js';
import { adminRouter } from './admin/admin.routes.js';
import { cmsRouter } from './cms/cms.routes.js';
import { participantRouter } from './participant/participant.routes.js';
import { participantAdminRouter } from './participant/participant.admin.routes.js';
import { certificatesRouter } from './certificates/certificates.routes.js';
import { getOwnershipState, isWritablePrimary, requirePrimaryOwnership } from './middleware/fencing.js';
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  const allowedOrigins = env.CORS_ORIGIN.split(',')
    .map((o) => o.trim())
    .filter((o) => o.length > 0 && o !== '*');

  app.use(helmet());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) {
          callback(null, true);
          return;
        }
        if (allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json({ limit: '256kb' }));
  app.use(cookieParser());

  const apiLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  });

  const authLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 30,
    standardHeaders: true,
    legacyHeaders: false,
  });

  app.get('/health', (_req, res) => {
    const ownership = getOwnershipState();
    res.json({
      ok: true,
      service: 'christmas-tech-quest-api',
      serverId: ownership.serverId,
      role: ownership.role,
      writable: isWritablePrimary(ownership),
      epoch: ownership.epoch,
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/health', (_req, res) => {
    const ownership = getOwnershipState();
    res.json({
      ok: true,
      service: 'christmas-tech-quest-api',
      serverId: ownership.serverId,
      role: ownership.role,
      writable: isWritablePrimary(ownership),
      epoch: ownership.epoch,
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api', requirePrimaryOwnership);

  app.use('/api/auth', authLimiter, authRouter);
  app.use('/api/participant', participantRouter);
  app.use('/api/teams', apiLimiter, teamsRouter);
  app.use('/api/exam', apiLimiter, examRouter);
  app.use('/api/tiebreak', apiLimiter, tiebreakRouter);
  app.use('/api/admin/exams', apiLimiter, participantAdminRouter);
  app.use('/api/admin', apiLimiter, adminRouter);
  app.use('/api/cms', apiLimiter, cmsRouter);
  app.use('/api/certificates', apiLimiter, certificatesRouter);

  app.use(errorHandler);

  return app;
}
