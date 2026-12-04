# DOM Breaker handoff

## Current state

The app is deployed on GitHub Pages at <https://hajjaji-collab.github.io/casse-sik/>. Accounts and the global leaderboard use Neon Managed Better Auth and the Neon Data API. Until `VITE_NEON_URL` is set for the build, the hosted app stays in local-only mode.

## Verification completed

- `npm run build` should be run after connecting a Neon project.
- Gameplay in `game.js` is unchanged except authentication and leaderboard integration.
- Real Neon registration, email recovery, and live leaderboard writes still need a configured test project.

## Enable Neon

1. Sign in to Neon and create a project.
2. Enable Data API with Managed Better Auth. Enable email/password sign-in.
3. Run [`neon-schema.sql`](neon-schema.sql) in the Neon SQL Editor.
4. Add trusted Auth domains:
   - Site URL: `https://hajjaji-collab.github.io/casse-sik/`
   - Also allow `http://localhost:5173`
5. Add this repository Actions secret in GitHub:
   - `VITE_NEON_URL`: HTTPS Neon database URL with no credentials (example shape: `https://ep-xxx.c-2.eu-central-1.aws.neon.tech/neondb`). The SDK derives the Auth and Data API URLs from it.
6. Push to `main` or run the **Deploy to GitHub Pages** workflow manually. Then create a test account, log in, and verify personal scores and the global ranking.

Never put a Postgres password, `postgres://` connection string, or other secret in browser configuration, source control, or chat. Only the public HTTPS Neon URL belongs in the Vite build.

## Useful files

- [`README.md`](README.md): local setup and Neon configuration details.
- [`neon-schema.sql`](neon-schema.sql): table, RLS policies, and ranking functions.
- [GitHub Pages workflow](.github/workflows/deploy-pages.yml): builds and deploys on pushes to `main`.
