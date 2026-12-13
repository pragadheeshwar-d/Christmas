# Security Audit – Christmas Tech Quest

| ID | Control | Severity | Evidence | Status |
|---|---|---|---|---|
| SEC-001 | Password Hashing | Low | `backend/src/teams/teams.routes.ts`, `auth.routes.ts` (`bcryptjs` salt=10) | PASS |
| SEC-002 | Session Handling | Low | `backend/src/middleware/auth.ts` (`HttpOnly`, `SameSite=Lax`, `Secure` via `COOKIE_SECURE`) | PASS |
| SEC-003 | RBAC & Admin Protection | Low | `requireAuth`, `requireAdmin`, `requireParticipant`; verified by `tests/scoring.test.ts` | PASS |
| SEC-004 | Answer Key Protection | Low | `backend/src/exams/exam.routes.ts` (`GET /api/exam/questions` selects only `id, label`, never `isCorrect`) | PASS |
| SEC-005 | Server-Authoritative Timer | Low | `getRemainingSeconds(session.expiresAt)` in `exam.routes.ts` | PASS |
| SEC-006 | Duplicate Submission Prevention | Low | `evaluateAndSubmitSession` in `scoring.service.ts` uses Prisma `$transaction` + unique `sessionId` | PASS |
| SEC-007 | Rate Limiting & Headers | Low | `helmet()`, `cors()`, `express-rate-limit` in `backend/src/app.ts` | PASS |
| SEC-008 | Admin Audit Logging | Low | `auditAdmin()` writes to `admin_audit_logs` in `admin.routes.ts` | PASS |
