# Deployment And GitHub Publish

## Current Status

- GitHub repo: [https://github.com/Tamanash-009/pulse-ledger](https://github.com/Tamanash-009/pulse-ledger)
- Production app: [https://pulse-ledger.vercel.app](https://pulse-ledger.vercel.app)
- Local branch: `main`
- Production build verified with `npm run build`
- Vercel project: `pulse-ledger`

## Publish Commands Used

GitHub:

```bash
gh repo create pulse-ledger --public --source . --remote origin --push
```

Vercel:

```bash
vercel project add pulse-ledger
vercel link --yes --project pulse-ledger
vercel deploy --prod --yes
```

## Current Production Behavior

- The deployed app is live and responding with HTTP 200.
- Without Supabase environment variables, production runs in browser-only local-first mode.
- Auth, realtime sync, and cloud persistence can be enabled later without changing the UI.

## Required Environment Variables For Cloud Sync

Add these in Vercel project settings if you want hosted Supabase auth and sync:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Supabase Setup

Before enabling cloud auth in production:

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](./supabase/schema.sql).
3. Add `http://localhost:5173` and `https://pulse-ledger.vercel.app` to Supabase Auth redirect URLs.
4. Copy `.env.example` to `.env` locally for development.

## Future Updates

When you change the app later:

```bash
git push origin main
vercel deploy --prod --yes
```
