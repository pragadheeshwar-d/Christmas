# Functional Test Report – Christmas Tech Quest

| # | Feature | Status | Evidence |
|---|---|---|---|
| 1–4 | Team registration, optional 3rd member, size & duplicate validation | PASS | `backend/src/teams/teams.routes.ts`, `tests/scoring.test.ts` |
| 5–7 | Captain/Admin auth, approval/rejection | PASS | `auth.routes.ts`, `admin.routes.ts` |
| 8 | Question creation and editing | NOT IMPLEMENTED | Only `GET /api/admin/questions` exists |
| 9 | Exam scheduling | NOT IMPLEMENTED | Schema has `scheduledStartAt`/`scheduledEndAt`, no endpoint/UI |
| 10 | Exam start and close | PASS | `POST /api/admin/exam/start`, `close` |
| 11–17 | Randomization, server timer, autosave, refresh/network recovery, auto/duplicate submit | PASS | `exam.routes.ts`, `ExamPage.tsx` |
| 18–20 | Server-side scoring, section-wise scoring, ranking | PASS | `scoring.service.ts` |
| 21 | Tie-break examination | NOT IMPLEMENTED | `isTieAtTenth` flagged; 5-min exam flow missing |
| 22–25 | Top-10 shortlisting, CSV export, live monitoring, activity logs | PASS | `admin.routes.ts`, `AdminDashboardPage.tsx` |
