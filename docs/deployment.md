# Deployment Guide – Christmas Tech Quest

## 1. Architecture
- **Frontend**: React + Vite + Tailwind CSS (deploy to Vercel)
- **Backend**: Node.js + Express + Prisma (deploy to Render or always-on Node.js host)
- **Database**: Managed PostgreSQL (Render Postgres / Neon / Supabase)

## 2. Environment Variables
Copy `.env.example` to `.env` and configure:
- `DATABASE_URL`: PostgreSQL connection string with connection pooling
- `SESSION_SECRET`: 32+ character random secret
- `CORS_ORIGIN`: Comma-separated allowed frontend origins
- `COOKIE_SECURE`: `true` in production (HTTPS)
- `ADMIN_EMAIL` / `ADMIN_PASSWORD`: Initial organizer credentials

## 3. Database Migration & Seed
```bash
cd backend
npx prisma migrate deploy
npm run prisma:seed
```

## 4. Production Build
```bash
npm --prefix backend run build
npm --prefix frontend run build
```

## 5. Backup & Restore
```bash
pg_dump "$DATABASE_URL" > backup.sql
psql "$DATABASE_URL" < backup.sql
```
