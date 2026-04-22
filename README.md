# Pulse Ledger

![Pulse Ledger logo](./public/brand/logo-wordmark.svg)

Modern expense tracker built with React, Vite, Tailwind CSS, LocalStorage, Supabase Auth/Realtime, and PWA support.

## Features

- Income and expense CRUD
- JWT-backed login and signup with Supabase Auth
- Cloud sync with offline-safe local queueing
- Multi-device realtime updates
- Category and monthly charts
- CSV export
- Dark and light mode
- Recurring expenses and monthly budget alerts
- Voice input for quick transaction capture
- Installable PWA with offline app shell support
- Smart spending insights generated from transaction patterns

## Local Run

```bash
npm install
npm run dev
```

## Deployment

### Vercel

```bash
vercel
```

- The repo includes [`vercel.json`](./vercel.json) so the app behaves correctly as a Vite SPA/PWA.
- Add the same `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` values in your Vercel project settings if you want cloud auth and sync in production.

### GitHub

```bash
git init
git branch -M main
git add .
git commit -m "Build Pulse Ledger expense tracker"
```

- Create a new GitHub repository, add it as `origin`, then push `main`.
- If the GitHub CLI is authenticated, you can also use `gh repo create` and `git push -u origin main`.
- Full publish/deploy notes are in [`DEPLOYMENT.md`](./DEPLOYMENT.md).

## Enable Auth + Cloud Sync

1. Copy `.env.example` to `.env`.
2. Add your Supabase URL and publishable key.
3. In Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
4. In Supabase Auth settings, keep Email + Password enabled.
5. Make sure your local dev URL is added to the Auth redirect URLs list.

If the environment variables are missing, the app still runs in browser-only local mode.

## Notes

- Voice input uses the browser Web Speech API, so it works best in Chromium-based browsers with microphone permission enabled.
- Offline mode caches the app shell and preserves local mutations until the network returns.
- The "AI insights" panel is a local pattern-analysis layer, so it works without needing an external AI API key.
