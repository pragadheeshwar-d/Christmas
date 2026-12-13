# Christmas Tech Quest – Operation: Save Christmas

Complete online qualifier & anti-cheating examination platform.

## Project Structure
- `backend/`: Express + TypeScript + Prisma ORM + PostgreSQL API
- `frontend/`: React 18 + TypeScript + Vite + Tailwind CSS + TanStack Query
- `tests/load/`: k6 100-concurrent-user load test script
- `docs/`: Deployment and security documentation

## Quick Start
1. Copy `.env.example` to `.env` and set `DATABASE_URL`.
2. Run `npm --prefix backend install` and `npm --prefix frontend install`.
3. Run `npm --prefix backend run prisma:migrate` and `npm --prefix backend run prisma:seed`.
4. Start backend (`npm run dev:backend`) and frontend (`npm run dev:frontend`).
