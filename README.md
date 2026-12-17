<div align="center">

<h1>🎄 TechXmas 2026</h1>
<h3><em>Help Santa and Save Christmas</em></h3>

<p>
  <img alt="TechXmas 2026" src="https://img.shields.io/badge/TechXmas-2026-EA4335?style=for-the-badge">
  <img alt="Full-Stack" src="https://img.shields.io/badge/Full--Stack-React%20%2B%20Express-4285F4?style=for-the-badge">
  <img alt="PostgreSQL + Prisma" src="https://img.shields.io/badge/PostgreSQL-Prisma%20ORM-34A853?style=for-the-badge&logo=postgresql&logoColor=white">
  <img alt="Vercel + Render" src="https://img.shields.io/badge/Deploy-Vercel%20%2B%20Render-FBBC05?style=for-the-badge">
</p>

<p>
  <a href="#-features">Features</a> &nbsp;·&nbsp;
  <a href="#-tech-stack">Tech Stack</a> &nbsp;·&nbsp;
  <a href="#-quick-start">Quick Start</a> &nbsp;·&nbsp;
  <a href="#-contributing">Contributing</a>
</p>

</div>

A full-stack online team registration, CMS administration, and timed anti-cheating examination platform for **TechXmas 2026** (GDGoC KCE). Three-member squads register for downloadable QR receipts and compete in randomized timed quizzes with automated scoring and tie-breakers, while organizers manage the event through a role-based admin dashboard.

---

## ✨ Features

<table>
  <tr>
    <td align="center" width="33%"><h3>🎟️</h3><b>Team Registration & QR</b><br><sub>3-member sign-up with unique <code>CTQ-XXXXXX</code> codes and downloadable PNG QR receipts</sub></td>
    <td align="center" width="33%"><h3>⏱️</h3><b>Timed Exam Engine</b><br><sub>Per-session shuffled questions and options, 15s heartbeats, instant answer saving, and timer auto-submit</sub></td>
    <td align="center" width="33%"><h3>🛡️</h3><b>Activity Monitoring</b><br><sub>Logs tab switches, window blur, copy/paste, and context menu events to the database</sub></td>
  </tr>
  <tr>
    <td align="center"><h3>🏆</h3><b>Scoring & Tie-Breakers</b><br><sub>Section-wise grading, deterministic ranking, top-10 shortlisting, and 5-min tie-break rounds</sub></td>
    <td align="center"><h3>🎛️</h3><b>Organizer CMS & Admin</b><br><sub>Team approvals, draft/publish CMS with version history, schedule/rules/instructions/announcements CRUD, and audit logs</sub></td>
    <td align="center"><h3>🔐</h3><b>Security & Fencing</b><br><sub>JWT cookie/Bearer auth, RBAC, Helmet, rate limiting, Zod validation, and primary write fencing</sub></td>
  </tr>
</table>

---

## 💻 Tech Stack

<p align="center">
  <img alt="React 18.3.1" src="https://img.shields.io/badge/React-18.3.1-4285F4?style=flat-square&logo=react&logoColor=white">
  <img alt="TypeScript 5.7.3" src="https://img.shields.io/badge/TypeScript-5.7.3-34A853?style=flat-square&logo=typescript&logoColor=white">
  <img alt="Vite 6.1.0" src="https://img.shields.io/badge/Vite-6.1.0-FBBC05?style=flat-square&logo=vite&logoColor=black">
  <img alt="Tailwind CSS 4.0.6" src="https://img.shields.io/badge/Tailwind%20CSS-4.0.6-EA4335?style=flat-square&logo=tailwindcss&logoColor=white">
  <img alt="React Router 7.1.5" src="https://img.shields.io/badge/React%20Router-7.1.5-4285F4?style=flat-square&logo=reactrouter&logoColor=white">
  <img alt="TanStack Query 5.66.0" src="https://img.shields.io/badge/TanStack%20Query-5.66.0-34A853?style=flat-square&logo=reactquery&logoColor=white">
  <img alt="Framer Motion 15.0.3" src="https://img.shields.io/badge/Framer%20Motion-15.0.3-FBBC05?style=flat-square&logo=framer&logoColor=black">
</p>

<p align="center">
  <img alt="Node.js 22" src="https://img.shields.io/badge/Node.js-22-34A853?style=flat-square&logo=nodedotjs&logoColor=white">
  <img alt="Express 4.21.2" src="https://img.shields.io/badge/Express-4.21.2-4285F4?style=flat-square&logo=express&logoColor=white">
  <img alt="Prisma 6.4.1" src="https://img.shields.io/badge/Prisma-6.4.1-FBBC05?style=flat-square&logo=prisma&logoColor=black">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-Database-EA4335?style=flat-square&logo=postgresql&logoColor=white">
  <img alt="Vitest 3.0.6" src="https://img.shields.io/badge/Vitest-3.0.6-34A853?style=flat-square&logo=vitest&logoColor=white">
  <img alt="k6" src="https://img.shields.io/badge/k6-Load%20Test-4285F4?style=flat-square&logo=k6&logoColor=white">
  <img alt="Vercel" src="https://img.shields.io/badge/Frontend-Vercel-FBBC05?style=flat-square&logo=vercel&logoColor=black">
  <img alt="Render" src="https://img.shields.io/badge/Backend-Render-EA4335?style=flat-square&logo=render&logoColor=white">
</p>

<details>
<summary><b>📁 Project Structure</b></summary>

```text
Christmas/
├── .github/workflows/staging-verification.yml   # CI checks, DB backup/restore, k6 load test
├── backend/
│   ├── prisma/schema.prisma                     # Users, Teams, Exams, Sessions, CMS & Audit tables
│   ├── src/
│   │   ├── admin/       auth/       cms/        # Admin, Auth, and CMS API routes
│   │   ├── config/      database/   exams/      # Env config, Prisma & seeders, Exam & Tie-break APIs
│   │   ├── middleware/  scoring/    teams/      # Auth, fencing, error handler, grading, registration
│   │   └── app.ts       server.ts               # Express app setup and Node.js server entry
│   └── tests/scoring.test.ts                    # Vitest + Supertest security & RBAC tests
├── frontend/
│   └── src/
│       ├── components/  contexts/   hooks/      # Snowfall, festive UI, QR receipt, auth & CMS hooks
│       ├── layouts/     services/   types/      # AppLayout, API client, TypeScript definitions
│       └── pages/                               # Landing, Instructions, Exam, Submission, Admin CMS
├── tests/load/                                  # k6-100-users.js & node-100-users.mjs
├── docs/                                        # Deployment, security, and audit documentation
├── .env.example                                 # Environment template
├── package.json                                 # Root workspace helper scripts
├── render.yaml                                  # Render web service config (backend API)
└── vercel.json                                  # Vercel SPA build & rewrite config (frontend)
```

</details>

---

## 🚀 Quick Start

**Prerequisites:** Node.js (v22 recommended), npm, and a PostgreSQL database.

### 1️⃣ Configure Environment

```bash
cp .env.example .env
```

Set `DATABASE_URL`, `SESSION_SECRET` (`>= 16` chars; 32+ recommended in production), `CORS_ORIGIN`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`.

<details>
<summary><b>⚙️ All Environment Variables</b></summary>

| Variable | Purpose | Default / Example |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://postgres:postgres@localhost:5432/christmas_tech_quest?schema=public` |
| `PORT` | Backend API port | `4000` |
| `NODE_ENV` | `development` \| `test` \| `production` | `development` |
| `CORS_ORIGIN` | Comma-separated allowed origins | `http://localhost:5173` |
| `SESSION_SECRET` | JWT signing secret (`>= 16` chars) | `replace-with-a-long-random-secret-at-least-32-chars` |
| `COOKIE_SECURE` | `true` for HTTPS, `false` locally | `false` |
| `ADMIN_EMAIL` | Seeded admin email | `admin@christmastechquest.org` |
| `ADMIN_PASSWORD` | Seeded admin password (`>= 8` chars) | `ChangeMe!2026` |
| `SERVER_ID` / `SERVER_ROLE` | Optional fencing node ID & `primary` \| `standby` | `server-a` / `primary` |
| `ENABLE_OWNERSHIP_FENCING` | Enable primary/standby write fencing | `false` |
| `OWNERSHIP_EPOCH` / `LEASE_EXPIRES_AT` | Fencing epoch & optional ISO lease expiry | `1` / — |
| `VITE_API_URL` | Production API base URL for Vite build | `https://api.example.com` *(unused in dev proxy)* |

</details>

### 2️⃣ Install & Setup Database

```bash
npm --prefix backend install
npm --prefix frontend install

npm --prefix backend run prisma:generate
npm --prefix backend run prisma:migrate
npm --prefix backend run prisma:seed
```

### 3️⃣ Run Locally

```bash
# Terminal 1 — Backend API (http://localhost:4000)
npm --prefix backend run dev

# Terminal 2 — Frontend App (http://localhost:5173, proxies /api to :4000)
npm --prefix frontend run dev
```

<table>
  <tr>
    <td align="center" width="20%"><b><code>/</code></b><br><sub>Landing & Team Sign-Up</sub></td>
    <td align="center" width="20%"><b><code>/instructions</code></b><br><sub>Pre-Exam Brief</sub></td>
    <td align="center" width="20%"><b><code>/exam</code></b><br><sub>Timed Quiz Engine</sub></td>
    <td align="center" width="20%"><b><code>/submission</code></b><br><sub>Receipt Confirmation</sub></td>
    <td align="center" width="20%"><b><code>/admin</code></b><br><sub>Organizer CMS & Logs</sub></td>
  </tr>
</table>

### 4️⃣ Verify & Deploy

```bash
npm --prefix backend run typecheck   # TypeScript check
npm --prefix backend test            # Vitest + Supertest security & RBAC tests
npm --prefix backend run build       # Compile backend to backend/dist
npm --prefix frontend run build      # Build frontend to frontend/dist (requires VITE_API_URL)
k6 run tests/load/k6-100-users.js    # 100-VU exam flow load test (requires k6)
```

> **Deployment:** Frontend deploys to **Vercel** via `vercel.json` (`frontend/dist`, set `VITE_API_URL`), and the backend API deploys to **Render** via `render.yaml` (`backend/`, health check `/api/health`) backed by PostgreSQL.

---

## 🤝 Contributing

1. **Branch:** `git checkout -b feature/your-feature`
2. **Verify:** Run `npm --prefix backend run typecheck`, `npm --prefix backend test`, and `npm --prefix frontend run build`
3. **Commit & PR:** `git commit -m "Add concise description"` and open a pull request
