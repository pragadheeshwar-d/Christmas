import { z } from 'zod';

export const participantLoginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address'),
  password: z.string().trim().min(1, 'Team ID is required').max(64),
});

export type ParticipantLoginInput = z.infer<typeof participantLoginSchema>;

export const saveAnswerSchema = z.object({
  selectedOptionId: z.string().min(1).nullable().optional(),
  markedForReview: z.boolean().optional(),
  visited: z.boolean().optional(),
});

export const submitAttemptSchema = z.object({
  reason: z
    .enum(['MANUAL', 'AUTO_SUBMITTED', 'COMPLETED', 'TIME_EXPIRED', 'AUTO_SUBMITTED_3_STRIKES'])
    .optional()
    .default('MANUAL'),
  startedAt: z.string().optional(),
  submittedAt: z.string().optional(),
  totalTimeTakenSeconds: z.number().int().min(0).optional(),
  strikesCount: z.number().int().min(0).max(20).optional(),
  questionTimes: z
    .array(
      z.object({
        questionNumber: z.number().int().min(1),
        questionId: z.string(),
        timeTakenSeconds: z.number().int().min(0),
      })
    )
    .optional(),
  violations: z
    .array(
      z.object({
        type: z.string(),
        questionNumber: z.number().int().optional(),
        timestamp: z.string().optional(),
        details: z.string().optional(),
      })
    )
    .optional(),
});

export const ANTI_CHEAT_EVENT_TYPES = [
  'FULLSCREEN_EXIT',
  'TAB_SWITCH',
  'WINDOW_BLUR',
  'AI_ASSISTANT_OR_RESIZE',
  'AUTOMATION_DETECTED',
  'COPY_ATTEMPT',
  'CUT_ATTEMPT',
  'PASTE_ATTEMPT',
  'RIGHT_CLICK',
  'RESTRICTED_SHORTCUT',
  'RELOAD_ATTEMPT',
  'NAVIGATION_ATTEMPT',
] as const;

export const antiCheatEventSchema = z.object({
  attemptId: z.string().min(1),
  eventType: z.enum(ANTI_CHEAT_EVENT_TYPES),
  metadata: z.record(z.unknown()).optional(),
});
