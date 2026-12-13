# Security Review – Christmas Tech Quest

## Implemented Controls
1. **Password Hashing**: `bcryptjs` (salt rounds = 10); no plaintext passwords stored.
2. **Session Handling**: Signed JWT stored in `HttpOnly`, `SameSite=Lax`, `Secure` (in production) cookies.
3. **RBAC**: `requireAuth`, `requireAdmin`, `requireParticipant` middleware on all protected routes.
4. **Answer Key Protection**: `isCorrect` is never queried or returned in `/api/exam/questions` or `/api/exam/submission`. All scoring runs server-side inside a Prisma transaction.
5. **Server-Authoritative Timer**: Remaining time is computed from `expiresAt - now` on the server. Late saves are rejected.
6. **Idempotent Submission**: `evaluateAndSubmitSession` uses a database transaction and checks for an existing `Submission` record to prevent duplicate submissions.
7. **Security Headers & Rate Limiting**: `helmet`, `cors` origin allowlist, `express-rate-limit` on `/api/auth` and `/api/*`.
8. **Audit Logging**: Sensitive organizer actions (team approval, exam start/close, shortlist, CSV export) are recorded in `admin_audit_logs`.

## Browser Monitoring Scope
- Records tab visibility changes, window blur, copy/paste, and context-menu events as evidence for organizer review.
- Does **not** claim to prevent external devices, second screens, or AI tools.
