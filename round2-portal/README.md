# TechXmas 2026 — Round 2: AI Image Generation Challenge

Standalone submission portal for **TechXmas – 2026 Round 2**, organized by **GDG on Campus – Karpagam College of Engineering**.

## Architecture

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide React (`frontend/`)
- **Serverless Backend:** Google Apps Script (`google-apps-script/Code.gs`)
- **Storage:** Private Google Drive folder (`TechXmas-2026-Round-2/<TEAM_ID>/`)

## Google Drive & Apps Script Setup

1. Create a private Google Drive folder named `TechXmas-2026-Round-2` and copy its Folder ID from the URL.
2. Open [script.google.com](https://script.google.com) and create a new project.
3. Paste `google-apps-script/Code.gs` and `google-apps-script/appsscript.json` into the project.
4. Go to **Project Settings → Script Properties** and add:
   - `ROOT_FOLDER_ID`: `<your Google Drive Folder ID>`
   - `MAX_FILE_SIZE_MB`: `5` (optional)
5. Click **Deploy → New deployment → Web app**:
   - **Execute as:** Me
   - **Who has access:** Anyone
6. Copy the Web App URL into `frontend/.env` as `VITE_APPS_SCRIPT_URL`.

## Local Development

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Verification

```bash
cd frontend
npm run typecheck
npm run test
npm run build
```

## Vercel Deployment

1. Import `TechXmas-Round2/frontend` as a **new, separate** Vercel project.
2. Set `VITE_APPS_SCRIPT_URL` in Vercel Environment Variables.
3. Deploy.

## Security & Quota Limitations

- The Apps Script Web App URL is public; it does not authenticate participants against a registration database.
- Google Apps Script enforces a 6-minute execution limit, 50 MB request payload cap, and concurrent execution quotas (~30 simultaneous executions for consumer accounts).
- All Drive folders and uploaded artworks remain private to the organizer's Google Drive.
