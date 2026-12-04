# DOM Breaker handoff

## Current state

The app is deployed on GitHub Pages at <https://hajjaji-collab.github.io/casse-sik/>. The latest code adds dismissible error notifications, account-scoped local scores, a personal-best display, and Supabase RPCs for private personal scores and the public best-score leaderboard.

The Supabase schema and deployment workflow are prepared, but no Supabase project is connected yet. The hosted app therefore remains in local-only mode and account registration/login are disabled until the project URL and public key are configured.

## Verification completed

- `npm run build` passes.
- `git diff --check` passes.
- Browser tests with mocked Supabase responses passed for registration, password mismatch and invalid-login notifications, logout/account switching, separate personal bests for two users, and two-player global ranking.
- The schema’s row-level security and ranking RPCs passed local PostgreSQL checks.
- Real Supabase registration, email confirmation, and login have not been verified.

## Enable Supabase

1. Sign in to Supabase and create a project.
2. Enable email/password sign-in under **Authentication → Providers → Email**.
3. Run [`supabase-schema.sql`](supabase-schema.sql) in the Supabase SQL Editor.
4. Configure **Authentication → URL Configuration**:
   - Site URL: `https://hajjaji-collab.github.io/casse-sik/`
   - Add the production URL and `http://localhost:5173/` to the redirect allowlist.
5. Add these repository Actions secrets in GitHub:
   - `VITE_SUPABASE_URL`: the project URL.
   - `VITE_SUPABASE_ANON_KEY`: the public anon/publishable key.
6. Push to `main` or run the **Deploy to GitHub Pages** workflow manually. Then create a test account, verify its email if confirmation is enabled, log in, and verify personal scores and the global ranking.

Never put a Supabase `service_role`/secret key or the database password in browser configuration, source control, or chat. Only the public anon/publishable key belongs in the Vite build.

## Useful files

- [`APP_DESCRIPTION.md`](APP_DESCRIPTION.md): full product and technical overview.
- [`README.md`](README.md): local setup and Supabase configuration details.
- [`supabase-schema.sql`](supabase-schema.sql): table, RLS policies, and ranking functions.
- [GitHub Pages workflow](.github/workflows/deploy-pages.yml): builds and deploys on pushes to `main`.
