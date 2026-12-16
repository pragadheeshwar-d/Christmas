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
import { errorHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true,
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

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'christmas-tech-quest-api', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authLimiter, authRouter);
  app.use('/api/teams', apiLimiter, teamsRouter);
  app.use('/api/exam', apiLimiter, examRouter);
  app.use('/api/tiebreak', apiLimiter, tiebreakRouter);
  app.use('/api/admin', apiLimiter, adminRouter);
  app.use('/api/cms', apiLimiter, cmsRouter);

  app.use(errorHandler);

  return app;
}
