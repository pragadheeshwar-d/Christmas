import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { env } from '../config/env.js';
import {
  antiCheatEventSchema,
  participantLoginSchema,
  saveAnswerSchema,
  submitAttemptSchema,
} from './participant.validation.js';
import {
  getParticipantAttempt,
  heartbeatParticipantAttempt,
  recordParticipantAntiCheatEvent,
  saveParticipantAnswer,
  startParticipantExam,
  submitParticipantAttempt,
} from './participant.exam.service.js';
import { authenticateParticipant } from './participant.auth.service.js';
import {
  PARTICIPANT_SESSION_COOKIE_NAME,
  PARTICIPANT_SESSION_MAX_AGE_MS,
  requireParticipantPortalAuth,
  signParticipantSessionToken,
} from './participant.auth.middleware.js';
import {
  getAvailableExams,
  getParticipantDashboard,
  getParticipantTeam,
} from './participant.dashboard.service.js';
import {
  getParticipantExamResult,
  getParticipantPublishedResults,
  getParticipantTeamResult,
  getPublishedLeaderboard,
} from './participant.results.service.js';

export const participantAuthRouter = Router();
export const participantRouter = Router();

const participantLoginLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again in a minute.' },
});

function getAllowedOrigins(): string[] {
  return env.CORS_ORIGIN.split(',')
    .map((o) => o.trim())
    .filter((o) => o.length > 0 && o !== '*');
}

function getCookieOptions() {
  return {
    httpOnly: true,
    sameSite: (env.COOKIE_SECURE ? 'none' : 'lax') as 'none' | 'lax',
    secure: env.COOKIE_SECURE,
    maxAge: PARTICIPANT_SESSION_MAX_AGE_MS,
    path: '/',
  };
}

participantAuthRouter.post('/login', participantLoginLimiter, async (req, res, next) => {
  try {
    const { email, password } = participantLoginSchema.parse(req.body);
    const verified = await authenticateParticipant(email, password);

    const token = signParticipantSessionToken({
      scope: 'PARTICIPANT_PORTAL',
      credentialId: verified.credentialId,
      memberId: verified.memberId,
      teamId: verified.teamId,
      email: verified.email,
      memberPosition: verified.memberPosition,
    });

    res.cookie(PARTICIPANT_SESSION_COOKIE_NAME, token, getCookieOptions());

    res.json({
      success: true,
      authenticated: true,
      participant: {
        id: verified.credentialId,
        memberId: verified.memberId,
        fullName: verified.fullName,
        email: verified.email,
        memberPosition: verified.memberPosition,
      },
      team: {
        id: verified.teamId,
        teamCode: verified.teamCode,
        name: verified.teamName,
      },
    });
  } catch (err) {
    next(err);
  }
});

participantAuthRouter.get('/me', requireParticipantPortalAuth, (req, res) => {
  const p = req.participant!;
  res.json({
    authenticated: true,
    participant: {
      id: p.credentialId,
      memberId: p.memberId,
      fullName: p.fullName,
      email: p.email,
      teamId: p.teamId,
      teamCode: p.teamCode,
      teamName: p.teamName,
      memberPosition: p.memberPosition,
    },
  });
});

participantAuthRouter.post('/logout', (req, res) => {
  const origin = req.headers.origin;
  if (origin && !getAllowedOrigins().includes(origin)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }

  res.clearCookie(PARTICIPANT_SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: env.COOKIE_SECURE ? 'none' : 'lax',
    secure: env.COOKIE_SECURE,
    path: '/',
  });
  res.json({ success: true, authenticated: false });
});

// Phase 3 — Dashboard, Team & Availability
participantRouter.use('/auth', participantAuthRouter);

participantRouter.get('/dashboard', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const data = await getParticipantDashboard(req.participant!);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

participantRouter.get('/team', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const data = await getParticipantTeam(req.participant!);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

participantRouter.get('/exams/available', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const data = await getAvailableExams(req.participant!);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// Phase 4 — Individual Examination Engine
const antiCheatLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many anti-cheat events submitted' },
});

participantRouter.post('/exams/:examId/start', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const data = await startParticipantExam(req.participant!, String(req.params.examId));
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
});

participantRouter.get('/attempts/:attemptId', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const data = await getParticipantAttempt(req.participant!, String(req.params.attemptId));
    res.json(data);
  } catch (err) {
    next(err);
  }
});

participantRouter.put('/answers/:attemptId/:questionId', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const body = saveAnswerSchema.parse(req.body);
    const data = await saveParticipantAnswer(
      req.participant!,
      String(req.params.attemptId),
      String(req.params.questionId),
      body
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
});

participantRouter.post('/attempts/:attemptId/heartbeat', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const data = await heartbeatParticipantAttempt(req.participant!, String(req.params.attemptId));
    res.json(data);
  } catch (err) {
    next(err);
  }
});

participantRouter.post('/attempts/:attemptId/submit', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const body = submitAttemptSchema.parse(req.body ?? {});
    const data = await submitParticipantAttempt(
      req.participant!,
      String(req.params.attemptId),
      body
    );
    res.json(data);
  } catch (err) {
    next(err);
  }
});

participantRouter.post(
  '/anti-cheat/events',
  requireParticipantPortalAuth,
  antiCheatLimiter,
  async (req, res, next) => {
    try {
      const body = antiCheatEventSchema.parse(req.body);
      const data = await recordParticipantAntiCheatEvent(req.participant!, body);
      res.status(201).json(data);
    } catch (err) {
      next(err);
    }
  }
);

participantRouter.post('/feedback', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const FORMFLOW_BASE = 'https://formflow.gssriram.workers.dev/api/v1';
    const FORMFLOW_SLUG = 'techxmas-2026-preliminary-quiz-feedback--8468bf';
    const body = req.body ?? {};
    let sessionId: string | null = body.session_id ?? null;

    if (!sessionId) {
      try {
        const startRes = await fetch(`${FORMFLOW_BASE}/public/forms/${FORMFLOW_SLUG}/start`, {
          method: 'POST',
        });
        if (startRes.ok) {
          const startData = (await startRes.json()) as { session_id?: string };
          sessionId = startData.session_id ?? null;
        }
      } catch {
        // Proceed without session_id
      }
    }

    const upstreamRes = await fetch(`${FORMFLOW_BASE}/public/${FORMFLOW_SLUG}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        session_id: sessionId,
        responses: body.responses ?? [],
        completion_time_seconds: body.completion_time_seconds ?? 15,
      }),
    });

    const data = (await upstreamRes.json().catch(() => ({}))) as Record<string, unknown>;
    if (!upstreamRes.ok) {
      res.status(upstreamRes.status).json({
        success: false,
        error: data?.detail || data?.message || `FormFlow returned ${upstreamRes.status}`,
      });
      return;
    }

    res.json({
      success: true,
      confirmationId: data.response_id || data.confirmation_id || data.id || 'RECORDED',
      feedbackSubmitted: true,
    });
  } catch (err) {
    next(err);
  }
});

// Phase 5 — Participant Results & Leaderboard
participantRouter.get('/results', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const data = await getParticipantPublishedResults(req.participant!);
    res.json(data);
  } catch (err) {
    next(err);
  }
});

participantRouter.get('/results/:examId', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const data = await getParticipantExamResult(req.participant!, String(req.params.examId));
    res.json(data);
  } catch (err) {
    next(err);
  }
});

participantRouter.get('/team-results/:examId', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const data = await getParticipantTeamResult(req.participant!, String(req.params.examId));
    res.json(data);
  } catch (err) {
    next(err);
  }
});

participantRouter.get('/leaderboard/:examId', requireParticipantPortalAuth, async (req, res, next) => {
  try {
    const data = await getPublishedLeaderboard(String(req.params.examId));
    res.json(data);
  } catch (err) {
    next(err);
  }
});
