# Deployment And GitHub Publish

This project is ready for deployment, but the current local machine needs fresh account auth for both GitHub and Vercel.

## Current Local State

- Local Git repo initialized
- Branch: `main`
- Initial commit created:
  - `c849244` `Build Pulse Ledger expense tracker`
- Vite production build verified with `npm run build`
- Vercel config added in [`vercel.json`](./vercel.json)

## GitHub Upload

The GitHub CLI is installed, but `gh auth status` reported an invalid token for `github.com`.

Run:

```bash
gh auth login -h github.com
```

Then from this repo:

```bash
gh repo create pulse-ledger --public --source . --remote origin --push
```

If you prefer using Git manually after creating the repo in the browser:

```bash
git remote add origin https://github.com/<your-username>/pulse-ledger.git
git push -u origin main
```

## Vercel Deployment

The Vercel CLI is installed, but `vercel whoami` reported an invalid token.

Run:

```bash
vercel login
```

Then deploy from this repo:

```bash
vercel
```

For a production deployment:

```bash
vercel --prod
```

## Required Environment Variables

Add these in Vercel project settings if you want hosted Supabase auth and sync:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## Supabase Setup

Before enabling cloud auth in production:

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](./supabase/schema.sql).
3. Add your production domain and local dev URL to Supabase Auth redirect URLs.
4. Copy `.env.example` to `.env` locally for development.
