# DOM Breaker — Full Application Description

## Overview

DOM Breaker is a French-language browser arcade game created for the Nuit de l'Info “Casse-site” challenge. It reimagines brick breaker as a playful demolition of a fictional website: the bricks are labeled `NAV`, `CARD`, `IMG`, `API`, `CSS`, and `404`, while the paddle, ball, score, and levels use familiar arcade conventions.

The site being “broken” is only part of the game. It does not inspect, modify, or damage the page a player is visiting. The visual theme combines a light paper-like background, a subtle grid, Capgemini branding, blue construction-site accents, and orange/yellow arcade details.

## Goals and audience

- Make a classic arcade game immediately understandable to first-time players.
- Give the “Casse-site” challenge a web-development theme without requiring programming knowledge.
- Make short play sessions possible for event visitors and judges.
- Offer optional accounts and a shared ranking when the Neon backend is configured.
- Keep the game playable without an account or backend connection.

## Main screen

The single-page interface contains:

1. **Brand and account controls** — DOM Breaker branding, the Capgemini logo, account status, sign-in/sign-up, and sign-out controls.
2. **Introduction** — a short explanation of the fragile fictional website and its 20-level campaign.
3. **Game panel** — the Canvas play area, start/pause controls, sound toggle, and live score, level, combo, and remaining lives.
4. **Score entry** — shown after a win or loss. Guests can enter a nickname; authenticated players submit under their account name.
5. **Leaderboard** — the local top scores when offline, or the public global ranking when Neon is configured.
6. **Account dialog** — sign-in, registration, password recovery, and authenticated password change.
7. **Error notifications** — accessible, dismissible messages for validation, account, storage, and network errors.

The layout adapts to narrow screens and includes touch controls. Visible focus styles and screen-reader status messages support keyboard and assistive-technology use.

## Gameplay

- The game runs in a 960 × 600 Canvas.
- The player controls a horizontal paddle to bounce a ball into the bricks.
- Each game starts with three lives. A life is lost when the ball falls below the playfield; the ball and paddle reset while lives remain.
- Each level uses a different brick layout. Later levels become denser and include more reinforced bricks; the small number on a reinforced brick shows its remaining hits.
- The ball gets faster and the paddle gets narrower as the campaign progresses.
- Clearing a level awards a bonus and advances to the next layout. Clearing all 20 levels completes the campaign; finishing with lives remaining grants an additional bonus.
- The game ends when all lives are lost. The player can submit the result and start another campaign.
- Consecutive brick hits build a combo. Particle bursts and optional synthesized arcade tones provide feedback.

### Controls

- **Move the paddle:** left/right arrow keys, `A`/`D`, mouse movement over the playfield, or the on-screen touch buttons.
- **Start or resume:** the on-screen button or Space.
- **Pause/resume:** `P` or the pause button.
- **Sound:** toggled from the toolbar; off by default. Tones are generated with the Web Audio API rather than loaded from a music file.

### Scoring

The game awards points for brick hits, with larger rewards for destroying a brick and additional points for a combo. Point values scale with the current level. Completing a level awards a level-scaled bonus; completing the campaign also rewards remaining lives. The score and current level are shown throughout play.

## Player and account journeys

### Guest play

Players can start immediately without signing in. At the end of a game, they enter a nickname and save their result in browser storage. The local leaderboard retains up to ten scores on that browser. Guest scores are not automatically shared across devices.

### Account registration and sign-in

When configured, Neon Managed Better Auth provides email/password registration and sign-in. Registration asks for a display name and password confirmation. Passwords must meet the form’s minimum length, and display names are validated before submission. The SDK keeps the session; a local copy of the user identity is stored for account-scoped local scores.

Neon can send password-recovery links. The recovery link returns to the application, where the player can choose a new password. Signed-in players can also change their password from the account dialog (current password required).

### Score submission and ranking

An authenticated player’s finished score is saved locally first, then submitted through the Neon Data API. The user ID is taken from the authenticated session (`auth.uid()`), not from an arbitrary client-supplied identity. The global ranking shows up to ten players, with only each account’s best score displayed. The signed-in player can also see their own personal best, including when it is not in the top ten.

If the backend is unavailable, the application reports the issue and retains a local copy of the score where possible.

## Data and security

The Neon schema in [`neon-schema.sql`](neon-schema.sql) defines `public.leaderboard_scores` with a user ID, display name, score, level reached, and creation time.

- Row-level security lets authenticated players read and insert only their own rows.
- The insert policy checks that the submitted user ID matches the authenticated user and validates the name, score, and level ranges.
- `get_global_leaderboard()` returns only the best result for each user.
- `get_my_best_score()` reads the authenticated user’s personal best through the row-level security policy.
- Local score storage uses a separate key for each signed-in user; guest scores use a guest key.

The browser uses only the public HTTPS Neon URL (`VITE_NEON_URL`). A Postgres password or `postgres://` connection string must never be embedded in the site. Authentication and row ownership are checked by Neon Auth and RLS, but the game itself does not send a server-verifiable play record. A technically capable player could manipulate client-side scores, so this leaderboard is suitable for a fun event rather than a high-stakes competition.

## Technical architecture

- **React 19 and Vite 7** build and serve the single-page interface.
- **`src/App.jsx`** defines the page structure and accessible HTML controls.
- **`src/main.jsx`** mounts the React application.
- **`game.js`** implements Canvas rendering, collision and level progression, input, audio feedback, local scores, Neon Auth requests, and leaderboard requests.
- **`src/styles.css`** contains the visual design, responsive layout, and component states.
- **`config.js`** exposes the build-time `VITE_NEON_URL` database URL to the client; the SDK derives the Auth and Data API URLs.
- **`neon-schema.sql`** defines the database table, row-level security policies, and leaderboard RPC functions.
- **`.github/workflows/deploy-pages.yml`** builds the site and deploys `dist/` to GitHub Pages when changes are pushed to `main`.

The app does not use a game engine or physics package; the paddle, ball, bricks, particles, and collision handling are implemented directly in Canvas and JavaScript.

## Running and configuration

Run locally with:

```powershell
npm install
npm run dev
```

Create a production build with `npm run build`.

To enable accounts and global scores, create a Neon project, enable Managed Better Auth and the Data API, execute [`neon-schema.sql`](neon-schema.sql), add the application URL to Neon Auth’s trusted domains, and provide the HTTPS database URL (without credentials) as `VITE_NEON_URL`. For GitHub Pages, configure it as a repository Actions secret; it is read during the build.

## Current deployment status

The application is hosted at <https://hajjaji-collab.github.io/casse-sik/>. The game and local leaderboard work without Neon. Until a Neon project is connected and `VITE_NEON_URL` is configured for the build, production registration, sign-in, password recovery, score submission, and the global leaderboard are unavailable. See [`HANDOFF.md`](HANDOFF.md) for the setup handoff and [`README.md`](README.md) for the setup walkthrough.
