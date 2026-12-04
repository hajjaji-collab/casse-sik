# DOM BREAKER — STRICT SUPABASE TO NEON MIGRATION

## 1. YOUR ROLE

Act as a senior full-stack engineer specializing in React, Vite, TypeScript/JavaScript, Node.js, authentication, and PostgreSQL.

You are working on my existing project, **DOM Breaker**, a browser arcade game created for the Nuit de l'Info "Casse-site" challenge.

Your mission is STRICTLY LIMITED to migrating the existing Supabase authentication and database functionality to Neon.

**This is a backend migration, NOT a game development task.**

The existing game is working. Preserving it is your highest priority.

## 2. PROJECT ARCHITECTURE

The current application uses:

- React 19

- Vite 7

- JavaScript

- HTML5 Canvas

- Custom JavaScript game engine `game.js`)

- Supabase Auth

- Supabase PostgreSQL

- GitHub Pages deployment

The application includes:

- Guest gameplay without registration.

- Account registration and login.

- Logout.

- Password recovery.

- Password changes.

- Local score storage.

- Global leaderboard.

- Personal best scores.

- Responsive interface and touch controls.

## 3. ABSOLUTE RESTRICTIONS — DO NOT TOUCH THE GAME

These restrictions are mandatory.

DO NOT:

- Modify the game engine or gameplay mechanics.

- Change the Canvas rendering system.

- Change collision detection or physics.

- Modify the paddle, ball, bricks, levels, or scoring calculations.

- Change keyboard, mouse, or touch controls.

- Change animations, sounds, particles, or visual effects.

- Redesign the interface.

- Modify existing CSS or visual styling.

- Change game difficulty or progression.

- Refactor unrelated components.

- Rename existing game functions or variables.

- Replace JavaScript with TypeScript unnecessarily.

- Introduce unnecessary dependencies.

- Rebuild the application from scratch.

Treat `game.js` and all gameplay-related code as protected.

You may inspect these files to understand existing authentication and score integration, but do not modify gameplay logic.

If a change to a protected file appears necessary, STOP and explain exactly why before making that change.

Only modify the smallest number of files necessary to complete the migration.

## 4. MIGRATION OBJECTIVE

Replace Supabase with Neon.

Preferred architecture:

- Neon PostgreSQL as the database.

- Neon Auth (Managed Better Auth) for authentication.

- A secure server-side integration for database operations.

- React frontend communicating with the authentication/database backend.

Evaluate whether Neon's Supabase Auth compatibility adapter can preserve existing frontend authentication calls.

Do not assume that Neon provides a direct replacement for every Supabase API.

Before implementing anything, inspect the current project and verify the actual available Neon Auth capabilities and SDK requirements.

If a separate backend is required, implement only the minimum necessary API endpoints.

Do not expose database credentials, authentication secrets, or private environment variables in frontend code.

## 5. AUTHENTICATION FEATURES TO PRESERVE

Implement and verify:

1. User registration.

2. User login.

3. User logout.

4. Session persistence after refreshing the browser.

5. Password recovery through email.

6. Password change for authenticated users.

7. Correct authentication state in the interface.

8. Secure handling of authentication errors.

9. Protection of authenticated operations.

10. Correct user identity associated with submitted scores.

Preserve the existing account dialog and interface wherever possible.

Do not redesign the authentication UI.

## 6. DATABASE MIGRATION

Replace Supabase database operations with Neon PostgreSQL.

Preserve the existing leaderboard functionality.

The database must support:

- User identity.

- Display names.

- Scores.

- Levels reached.

- Creation timestamps.

- User-specific score ownership.

Preserve the existing logical behavior:

- Guests can save scores locally.

- Authenticated users can submit scores.

- Each authenticated user can see their personal best.

- The global leaderboard displays the best score for each user.

- The leaderboard displays up to ten players.

- Backend failures should not destroy locally saved scores.

Implement appropriate database constraints and access controls.

Never trust a user ID or score supplied by the browser without validating the authenticated session and input.

Do not expose a Neon connection string in VITE_ environment variables.

## 7. DEPLOYMENT COMPATIBILITY

The frontend currently deploys to GitHub Pages.

Inspect the existing deployment configuration.

If Neon Auth or the database requires a backend, deploy it separately using an appropriate hosting solution.

Keep the existing GitHub Pages frontend deployment working.

Do not change the deployment workflow unnecessarily.

Document all required environment variables and where each one belongs.

Never commit secrets to GitHub.

## 8. REQUIRED WORKFLOW

Work in the following phases.

### PHASE 1 — PROJECT AUDIT

Before changing any code:

1. Inspect the project structure.

2. Identify all Supabase references.

3. Identify authentication-related files.

4. Identify leaderboard/database-related files.

5. Identify all dependencies and environment variables.

6. Identify which files contain protected gameplay logic.

7. Determine the smallest possible migration plan.

Produce a concise report showing:

- Files that need modification.

- Files that must remain untouched.

- Existing Supabase functionality.

- Proposed Neon architecture.

- Any migration risks.

Do not start implementation until this audit is complete.

### PHASE 2 — IMPLEMENTATION

Implement the migration with minimal changes.

Rules:

- Preserve existing function interfaces whenever possible.

- Reuse existing React components.

- Preserve existing CSS and HTML structure.

- Avoid unnecessary refactoring.

- Avoid replacing working code without a technical reason.

- Do not generate unrelated files.

- Keep the existing guest gameplay functional.

If a protected game file must be modified, stop and request my approval first.

### PHASE 3 — AUTHENTICATION TESTING

You must actually test the implementation.

Do not claim something works just because the code looks correct.

Test:

1. Registration with valid information.

2. Registration with invalid information.

3. Login with valid credentials.

4. Login with incorrect credentials.

5. Browser refresh while authenticated.

6. Logout.

7. Password recovery.

8. Password change.

9. Access to authenticated operations without a valid session.

10. Correct user identity during score submission.

Use a real test account and a configured test environment where possible.

Never use production credentials or destructive production database operations for testing.

### PHASE 4 — LEADERBOARD TESTING

Test:

1. Guest score storage.

2. Authenticated score submission.

3. Database persistence.

4. Global leaderboard retrieval.

5. Personal best retrieval.

6. Best-score-per-user behavior.

7. Top-ten ranking.

8. Backend failure and local fallback.

Verify that scores are associated with the authenticated user, not an arbitrary client-supplied ID.

### PHASE 5 — GAME REGRESSION TESTING

Verify that the original game remains unchanged.

Test:

- Starting a game.

- Paddle movement.

- Ball collision.

- Brick destruction.

- Score calculation.

- Combo system.

- Losing lives.

- Level progression.

- Game completion.

- Guest gameplay.

- Responsive layout.

Do not modify gameplay to fix unrelated pre-existing bugs.

## 9. TOKEN AND RESOURCE EFFICIENCY

Work efficiently. I do not want unnecessary token consumption.

Mandatory rules:

- Do not repeatedly read files that you have already inspected.

- Do not print entire source files in your responses.

- Do not explain every line of code.

- Do not generate lengthy reports after every action.

- Do not explore unrelated parts of the repository.

- Do not perform unnecessary refactoring.

- Do not install packages without a clear technical reason.

- Do not repeatedly run the same tests if nothing has changed.

- Make related changes together.

- Prefer concise progress reports.

- Avoid unnecessary reasoning summaries.

Prioritize actual implementation and verification over lengthy explanations.

## 10. FINAL REPORT

At completion, provide a concise report containing:

1. What was migrated.

2. Authentication features implemented.

3. Database changes.

4. Files modified.

5. Files intentionally left untouched.

6. Tests performed and their actual results.

7. Any tests that could not be completed and why.

8. Required environment variables.

9. Deployment instructions.

10. Any remaining issues.

Include a clear statement confirming whether `game.js` and the original gameplay logic were left unchanged.

**FINAL RULE: If a task is unrelated to authentication, Neon database integration, leaderboard persistence, or necessary deployment configuration, DO NOT TOUCH IT.**

Your priority is to migrate the backend while preserving the existing DOM Breaker game exactly as it is.