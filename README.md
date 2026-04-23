# Pulse Ledger

![Pulse Ledger logo](./public/brand/logo-wordmark.svg)

Modern expense tracker built with React, Vite, Tailwind CSS, LocalStorage, Supabase Auth/Realtime, and PWA support.

Live demo: [pulse-ledger.vercel.app](https://pulse-ledger.vercel.app)

GitHub: [Tamanash-009/pulse-ledger](https://github.com/Tamanash-009/pulse-ledger)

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

### Live Production

- App: [https://pulse-ledger.vercel.app](https://pulse-ledger.vercel.app)
- Repo: [https://github.com/Tamanash-009/pulse-ledger](https://github.com/Tamanash-009/pulse-ledger)

### Vercel

```bash
vercel --prod
```

- The repo includes [`vercel.json`](./vercel.json) so the app behaves correctly as a Vite SPA/PWA.
- The current production deploy works in local-first mode with no secrets configured.
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` in Vercel if you want hosted auth and cloud sync in production.

### GitHub

```bash
gh repo create pulse-ledger --public --source . --remote origin --push
```

- Full publish/deploy notes are in [`DEPLOYMENT.md`](./DEPLOYMENT.md).

## Enable Auth + Cloud Sync

1. Copy `.env.example` to `.env`.
2. Add your Supabase URL and publishable key.
3. In Supabase SQL Editor, run [`supabase/schema.sql`](./supabase/schema.sql).
4. In Supabase Auth settings, keep Email + Password enabled.
5. Add `http://localhost:5173` and `https://pulse-ledger.vercel.app` to the Auth redirect URLs list.

If the environment variables are missing, the app still runs in browser-only local mode.

## Notes

- Voice input uses the browser Web Speech API, so it works best in Chromium-based browsers with microphone permission enabled.
- Offline mode caches the app shell and preserves local mutations until the network returns.
- The "AI insights" panel is a local pattern-analysis layer, so it works without needing an external AI API key.
