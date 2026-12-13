# Remediation Plan – Christmas Tech Quest

1. **AUD-005 (Low)**: Add a confirmation modal before final exam submission in `frontend/src/pages/ExamPage.tsx`.
2. **AUD-002 (High)**: Add `POST /api/admin/questions` and `DELETE /api/admin/questions/:id` in `admin.routes.ts` plus a Questions tab in `AdminDashboardPage.tsx`.
3. **AUD-003 (Medium)**: Add `PATCH /api/admin/exam/schedule` for scheduling start/end timestamps.
4. **AUD-004 (Medium)**: Implement 5-minute tie-break exam endpoints for teams tied at 10th place.
5. **AUD-001 & AUD-006 (High)**: Switch `prisma/schema.prisma` back to `postgresql` before production deployment and run `tests/load/k6-100-users.js` against staging PostgreSQL.
